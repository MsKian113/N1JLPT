import pymupdf, re, json

doc = pymupdf.open("Ngu_phap_N1_Minh_Dokkai.pdf")

out = []
for p in range(4, 145):
    for b in doc[p].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(sp["text"] for sp in l["spans"] if sp["size"] >= 7.5).strip()
            if t and "Ngữ pháp N1" not in t and t != "Minh Dokkai" and not t.isdigit():
                out.append(t)
p1 = "\n".join(out)

qblks = list(re.finditer(r'(?m)^BÀI KIỂM TRA SỐ (\d+)$', p1))
quizzes = []

for i, qb in enumerate(qblks):
    gid = int(qb.group(1))
    chk = p1[qb.end(): qblks[i+1].start() if i+1 < len(qblks) else len(p1)]
    asp = re.search(r'ĐÁP ÁN & GIẢI THÍCH\s*[–-]\s*BÀI KIỂM TRA SỐ \d+', chk)
    if not asp:
        continue
    qp, ap = chk[:asp.start()], chk[asp.end():]

    grp_cut = re.search(r'(?m)^NHÓM \d+\b', ap)
    if grp_cut:
        ap = ap[:grp_cut.start()]

    adict = {}
    ams = list(re.finditer(r'(?m)^Câu (\d+)\.\s*Đáp án (\d+):\s*(.+)$', ap))
    for j, am in enumerate(ams):
        qn, co = int(am.group(1)), int(am.group(2))
        det = ap[am.end(): ams[j+1].start() if j+1 < len(ams) else len(ap)].strip()
        esp = re.search(r'Giải thích:\s*(.*)', det, re.DOTALL)
        exp_txt = esp.group(1).strip() if esp else ""
        before = (det[:esp.start()] if esp else det).strip()
        lines_b = [x.strip() for x in before.split('\n') if x.strip()]

        comp = ""
        trans = ""
        for idx_l, ln in enumerate(lines_b):
            if "→" in ln:
                comp = " ".join(lines_b[:idx_l]).strip()
                trans = " ".join(lines_b[idx_l:]).lstrip("→ ").strip()
                break
        if not comp and lines_b:
            comp = lines_b[0]
            trans = " ".join(lines_b[1:]).lstrip("→ ").strip()

        adict[qn] = {"c": co, "s": comp, "t": trans, "e": exp_txt}

    qc = re.sub(r'^.*?一つ選びなさい。\s*', '', qp, flags=re.DOTALL)
    qc = re.sub(r'Điểm của bạn:.*', '', qc, flags=re.DOTALL).strip()

    tokens = re.split(r'(?m)^(\d{1,2})\s+', qc)
    q_texts = []
    opt_items = []
    for k in range(1, len(tokens), 2):
        val = " ".join(x.strip() for x in tokens[k+1].split('\n') if x.strip())
        if ("（" in val and "）" in val) or ("。" in val) or ("？" in val):
            q_texts.append(val)
        else:
            sub = re.split(r'(?:^|\s+)[1-4]\s+', " " + val)
            sub = [s.strip() for s in sub if s.strip()]
            opt_items.extend(sub)

    for qn in range(1, 11):
        qt = q_texts[qn - 1] if qn - 1 < len(q_texts) else ""
        opts = opt_items[(qn - 1) * 4 : qn * 4]
        inf = adict.get(qn, {})
        quizzes.append({
            "id": (gid - 1) * 10 + qn,
            "group_id": gid,
            "question_number": qn,
            "question": qt,
            "options": opts,
            "correct_option": inf.get("c", 1),
            "completed_sentence": inf.get("s", ""),
            "translation": inf.get("t", ""),
            "explanation": inf.get("e", "")
        })

with open("grammar_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(quizzes, f, ensure_ascii=False, indent=2)

ok_cnt = sum(1 for q in quizzes if q["question"] and len(q["options"]) == 4)
print(f"DA BOC CHUAN: {ok_cnt}/130 cau du de bai & 4 dap an!")
print("Mau cau 1:", quizzes[0]["question"], "|", quizzes[0]["options"])

def esc(v):
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"

sql_lines = []
for r in quizzes:
    sql_lines.append(
        f"UPDATE grammar_n1_quiz SET question={esc(r['question'])}, options={esc(r['options'])}, "
        f"correct_option={esc(r['correct_option'])}, completed_sentence={esc(r['completed_sentence'])}, "
        f"translation={esc(r['translation'])}, explanation={esc(r['explanation'])} WHERE id={r['id']};"
    )

with open("fix_quiz.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines))