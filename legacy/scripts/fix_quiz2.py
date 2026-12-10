import pymupdf, re, json

doc = pymupdf.open("Ngu_phap_N1_Minh_Dokkai.pdf")

# Đọc toàn bộ dòng kèm tọa độ x0, y0 từ trang 5 đến 145
items = []
for p in range(4, 145):
    for b in doc[p].get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            txt = "".join(sp["text"] for sp in l["spans"] if sp["size"] >= 7.5).strip()
            if not txt or "Ngữ pháp N1" in txt or txt == "Minh Dokkai" or txt.isdigit():
                continue
            items.append((p, round(l["bbox"][1], 1), round(l["bbox"][0], 1), txt))

# Sắp xếp đúng thứ tự đọc tự nhiên: trang -> từ trên xuống (y) -> từ trái qua (x)
items.sort(key=lambda r: (r[0], r[1], r[2]))
full_text = "\n".join(r[3] for r in items)

qblks = list(re.finditer(r'(?m)^BÀI KIỂM TRA SỐ (\d+)$', full_text))
quizzes = []

for i, qb in enumerate(qblks):
    gid = int(qb.group(1))
    chk = full_text[qb.end(): qblks[i+1].start() if i+1 < len(qblks) else len(full_text)]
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
        det = ap[am.end(): ams[j+1].start() if j+1 < len(ams) else len(ap)].strip()
        esp = re.search(r'Giải thích:\s*(.*)', det, re.DOTALL)
        exp_txt = esp.group(1).strip() if esp else ""
        before = (det[:esp.start()] if esp else det).strip()
        lines_b = [x.strip() for x in before.split('\n') if x.strip()]
        comp, trans = "", ""
        for idx_l, ln in enumerate(lines_b):
            if "→" in ln:
                comp = " ".join(lines_b[:idx_l]).strip()
                trans = " ".join(lines_b[idx_l:]).lstrip("→ ").strip()
                break
        if not comp and lines_b:
            comp = lines_b[0]
            trans = " ".join(lines_b[1:]).lstrip("→ ").strip()
        adict[qn] = {"c": co, "s": comp, "t": trans, "e": exp_txt}

    # 2. Phần đề bài: cắt bỏ tiêu đề 問題 và Điểm của bạn
    qc = re.sub(r'^.*?一つ選びなさい。\s*', '', qp, flags=re.DOTALL)
    qc = re.sub(r'Điểm của bạn:.*', '', qc, flags=re.DOTALL).strip()

    # Tách theo số câu hỏi 1..10 ở đầu dòng
    lines = [x.strip() for x in qc.split('\n') if x.strip()]
    cur_q = 0
    q_buckets = {n: [] for n in range(1, 11)}
    for ln in lines:
        m_q = re.match(r'^(\d{1,2})\s+(.+)$', ln)
        if m_q:
            num = int(m_q.group(1))
            rest = m_q.group(2).strip()
            # Nếu là số tiếp theo (cur_q + 1) và không phải dòng lựa chọn "1 xxx 2 yyy"
            if num == cur_q + 1 and num <= 10 and not re.search(r'\s+2\s+', rest):
                cur_q = num
                q_buckets[cur_q].append(rest)
                continue
        if 1 <= cur_q <= 10:
            q_buckets[cur_q].append(ln)

    for qn in range(1, 11):
        blines = q_buckets[qn]
        q_parts, opt_parts = [], []
        for bl in blines:
            if re.match(r'^[1-4]\s+', bl):
                opt_parts.append(bl)
            else:
                q_parts.append(bl)
        q_text = " ".join(q_parts).strip()
        opt_flat = " " + " ".join(opt_parts)
        opts = [m.strip() for m in re.split(r'\s+[1-4]\s+', opt_flat) if m.strip()][:4]

        inf = adict.get(qn, {})
        quizzes.append({
            "id": (gid - 1) * 10 + qn,
            "group_id": gid,
            "question_number": qn,
            "question": q_text,
            "options": opts,
            "correct_option": inf.get("c", 1),
            "completed_sentence": inf.get("s", ""),
            "translation": inf.get("t", ""),
            "explanation": inf.get("e", "")
        })

ok_cnt = sum(1 for q in quizzes if q["question"] and len(q["options"]) == 4)
print(f"KET QUA MOI: {ok_cnt}/130 cau du de bai & 4 dap an!")
print("Cau 1:", quizzes[0]["question"], "|", quizzes[0]["options"])
print("Cau 2:", quizzes[1]["question"], "|", quizzes[1]["options"])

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