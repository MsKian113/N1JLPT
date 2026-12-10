import pymupdf, re, json

doc = pymupdf.open("Ngu_phap_N1_Minh_Dokkai.pdf")

# Đọc từng dòng kèm tọa độ x0, y0 từ trang 5..145
rows = []
for p in range(4, 145):
    for b in doc[p].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            txt = "".join(sp["text"] for sp in l["spans"] if sp["size"] >= 7.5).strip()
            if txt and "Ngữ pháp N1" not in txt and txt != "Minh Dokkai" and not txt.isdigit():
                rows.append((p, round(l["bbox"][1], 1), round(l["bbox"][0], 1), txt))

p1 = "\n".join(r[3] for r in rows)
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

    # 2. Cắt phần đề thi & tách riêng dòng Câu hỏi (chứa dấu ngoặc trống) với dòng Lựa chọn
    qc = re.sub(r'^.*?一つ選びなさい。\s*', '', qp, flags=re.DOTALL)
    qc = re.sub(r'Điểm của bạn:.*', '', qc, flags=re.DOTALL).strip()

    # Tách theo câu 1..10 dựa trên dấu ngoặc trống （ ） hoặc ( )
    raw_lines = [x.strip() for x in qc.split('\n') if x.strip()]
    q_lines = []
    opt_tokens = []

    for ln in raw_lines:
        # Câu hỏi luôn có dấu ngoặc trống （ ） hoặc ( )
        if re.search(r'[（(]\s*[）)]', ln):
            q_lines.append(re.sub(r'^(10|[1-9])\s+', '', ln))
        else:
            # Nếu là dòng nối tiếp của câu hỏi vừa gặp (kết thúc bằng 。 hoặc ？）
            if q_lines and not re.search(r'[。？]$', q_lines[-1]) and not re.match(r'^[1-4]\s+', ln):
                q_lines[-1] += ln
            else:
                # Toàn bộ phần còn lại chính là các phương án 1..4
                parts = re.split(r'(?:^|\s+)[1-4]\s+', " " + ln)
                for p_opt in parts:
                    if p_opt.strip():
                        opt_tokens.append(p_opt.strip())

    for qn in range(1, 11):
        inf = adict.get(qn, {})
        qt = q_lines[qn - 1] if qn - 1 < len(q_lines) else ""
        if not qt and inf.get("s") and inf.get("w"):
            qt = inf["s"].replace(inf["w"], "（  ）", 1)
        opts = opt_tokens[(qn - 1) * 4 : qn * 4]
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
print(f"KET QUA: {ok_cnt}/130 cau du de bai & 4 dap an!")
for q in quizzes:
    if len(q["options"]) != 4 or not q["question"]:
        print(f"  [Canh bao] Bai {q['group_id']} Cau {q['question_number']}: q='{q['question']}' opts={q['options']}")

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