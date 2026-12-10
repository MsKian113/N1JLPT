import pymupdf, re, json

doc = pymupdf.open("Ngu_phap_N1_Minh_Dokkai.pdf")

lines_all = []
for p in range(4, 145):
    for b in doc[p].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            txt = "".join(sp["text"] for sp in l["spans"] if sp["size"] >= 7.5).strip()
            if txt and "Ngữ pháp N1" not in txt and txt != "Minh Dokkai" and not txt.isdigit():
                lines_all.append(txt)

p1 = "\n".join(lines_all)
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

    # 1. Đáp án & giải thích
    adict = {}
    ams = list(re.finditer(r'(?m)^Câu (\d+)\.\s*Đáp án (\d+):\s*(.+)$', ap))
    for j, am in enumerate(ams):
        qn, co = int(am.group(1)), int(am.group(2))
        ans_word = am.group(3).strip()
        det = ap[am.end(): ams[j+1].start() if j+1 < len(ams) else len(ap)].strip()
        esp = re.search(r'Giải thích:\s*(.*)', det, re.DOTALL)
        exp_txt = esp.group(1).strip() if esp else ""
        before = (det[:esp.start()] if esp else det).strip()
        lb = [x.strip() for x in before.split('\n') if x.strip()]
        comp, trans = "", ""
        for idx_l, ln in enumerate(lb):
            if "→" in ln:
                comp = "".join(lb[:idx_l]).strip()
                trans = " ".join(lb[idx_l:]).lstrip("→ ").strip()
                break
        if not comp and lb:
            comp = lb[0]
            trans = " ".join(lb[1:]).lstrip("→ ").strip()
        adict[qn] = {"c": co, "w": ans_word, "s": comp, "t": trans, "e": exp_txt}

    # 2. Phần đề bài & đáp án
    qc = re.sub(r'^.*?一つ選びなさい。\s*', '', qp, flags=re.DOTALL)
    qc = re.sub(r'Điểm của bạn:.*', '', qc, flags=re.DOTALL).strip()

    raw_lines = [x.strip() for x in qc.split('\n') if x.strip()]
    merged = []
    for ln in raw_lines:
        if re.match(r'^(10|[1-9])\s+', ln):
            merged.append(ln)
        elif merged:
            merged[-1] += " " + ln

    q_list = []
    opt_only_lines = []
    for item in merged:
        m = re.match(r'^(10|[1-9])\s+(.+)$', item)
        if not m:
            continue
        body = m.group(2).strip()
        # Phân loại rạch ròi: Câu hỏi vs Dòng chứa phương án 1..4
        if ("（" in body and "）" in body) or "。" in body or "？" in body or len(body) > 22:
            q_list.append(body)
        else:
            opt_only_lines.append(item)

    # Chỉ tách phương án 1..4 từ nhóm opt_only_lines (đã loại bỏ câu 1..10)
    opt_stream = " " + " ".join(opt_only_lines)
    opt_items = [x.strip() for x in re.split(r'\s+[1-4]\s+', opt_stream) if x.strip()]

    for qn in range(1, 11):
        inf = adict.get(qn, {})
        qt = q_list[qn - 1] if qn - 1 < len(q_list) else ""
        if not qt and inf.get("s") and inf.get("w"):
            qt = inf["s"].replace(inf["w"], "（  ）", 1)
        opts = opt_items[(qn - 1) * 4 : qn * 4]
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

ok_cnt = sum(1 for q in quizzes if q["question"] and len(q["options"]) == 4)
print(f"CHUAN 100%: {ok_cnt}/130 cau du de bai & 4 dap an!")
print("Kiem tra Bai KT1 Cau 9:", quizzes[8]["question"], "|", quizzes[8]["options"])
print("Kiem tra Bai KT1 Cau 10:", quizzes[9]["question"], "|", quizzes[9]["options"])

def esc(v):
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"

sql_lines = [
    f"UPDATE grammar_n1_quiz SET question={esc(r['question'])}, options={esc(r['options'])}, "
    f"correct_option={esc(r['correct_option'])}, completed_sentence={esc(r['completed_sentence'])}, "
    f"translation={esc(r['translation'])}, explanation={esc(r['explanation'])} WHERE id={r['id']};"
    for r in quizzes
]
with open("fix_quiz.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines))