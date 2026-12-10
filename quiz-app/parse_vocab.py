import pymupdf, re, json

doc = pymupdf.open("mondai_1_4_n1.pdf")

# 1. Đọc bảng đáp án tổng hợp ở cuối sách (trang 200..212)
ans_key_map = {}
ans_txt = "\n".join(doc[p].get_text("text") for p in range(199, len(doc)))
m_ans_secs = list(re.finditer(r'(?m)^問題\s*([1-4])\s+解答一覧', ans_txt))
for idx, ma in enumerate(m_ans_secs):
    m_num = int(ma.group(1))
    sub = ans_txt[ma.end(): m_ans_secs[idx+1].start() if idx+1 < len(m_ans_secs) else len(ans_txt)]
    ex_matches = list(re.finditer(r'(\d{2}/\d{4}|KỲ KHÔNG RÕ[^\n]*)\s+問', sub))
    for j, em in enumerate(ex_matches):
        ex_raw = em.group(1).strip()
        m_g = re.search(r'\d{2}/\d{4}', ex_raw)
        ex_norm = m_g.group(0) if m_g else ex_raw
        chunk = sub[em.end(): ex_matches[j+1].start() if j+1 < len(ex_matches) else len(sub)]
        if '答' in chunk:
            q_part, a_part = chunk.split('答', 1)
            qs = re.findall(r'\d+', q_part)
            anss = re.findall(r'[1-4]', a_part)
            for q_s, a_s in zip(qs, anss):
                ans_key_map[(m_num, ex_norm, int(q_s))] = int(a_s)

# 2. Đọc nội dung câu hỏi từ trang 6 (index 5) đến trang 198 (index 197)
pages_txt = []
for p in range(5, 198):
    t = doc[p].get_text("text")
    t = re.sub(r'(?m)^THỢ DẠY TIẾNG NHẬT.*$', '', t)
    t = re.sub(r'(?m)^ĐÀO DUY LẬP\s*$', '', t)
    t = re.sub(r'(?m)^\d{1,3}\s*$', '', t)
    pages_txt.append(t)

full = "\n".join(pages_txt)

p2 = re.search(r'(?m)^問題\s*2\b', full)
p3 = re.search(r'(?m)^問題\s*3\b', full)
p4 = re.search(r'(?m)^問題\s*4\b', full)

sections = [
    (1, full[:p2.start()]),
    (2, full[p2.start():p3.start()]),
    (3, full[p3.start():p4.start()]),
    (4, full[p4.start():])
]

records = []
uid = 0

for mondai, sec_txt in sections:
    # Bắt mọi kỳ thi (MM/YYYY hoặc KỲ KHÔNG RÕ...) kể cả khi nằm chung dòng với tiêu đề/số câu
    exam_splits = list(re.finditer(r'(?m)^.*?(\d{2}/\d{4}|KỲ KHÔNG RÕ[^\n]*?)(?:\s+\d+\s*câu)?\s*$', sec_txt))
    # Lọc chỉ giữ các mốc thực sự là tiêu đề kỳ thi (không phải dòng nội dung câu hỏi)
    filtered_exams = []
    for es in exam_splits:
        line_str = es.group(0).strip()
        if len(line_str) <= 65 and not line_str.startswith("問") and not line_str.startswith("解説") and not line_str.startswith("※"):
            filtered_exams.append(es)
    exam_splits = filtered_exams

    for idx_e, es in enumerate(exam_splits):
        raw_ex = es.group(1).strip()
        m_guess = re.search(r'\d{2}/\d{4}', raw_ex)
        ex_norm = m_guess.group(0) if m_guess else raw_ex
        exam_label = f"Kỳ {ex_norm} (?)" if raw_ex.startswith("KỲ KHÔNG RÕ") and m_guess else raw_ex

        e_end = exam_splits[idx_e + 1].start() if idx_e + 1 < len(exam_splits) else len(sec_txt)
        e_txt = sec_txt[es.end():e_end]

        # Lưu ý: dùng [ \t]* thay vì \s* sau 正解 để không nuốt dòng tiếp theo khi đáp án rớt xuống dòng
        q_splits = list(re.finditer(r'(?m)^問(\d{1,2})[ \t]+正解[ \t]*(.*)$', e_txt))
        for idx_q, qs in enumerate(q_splits):
            q_num = int(qs.group(1))
            ans_raw = qs.group(2).strip()
            q_end = q_splits[idx_q + 1].start() if idx_q + 1 < len(q_splits) else len(e_txt)
            blk = e_txt[qs.end():q_end].strip()

            # Nếu đáp án của 正解 rớt xuống dòng đầu tiên của blk (gặp nhiều ở Mondai 4)
            if not ans_raw:
                first_nl = blk.find('\n')
                if first_nl != -1:
                    ans_raw = blk[:first_nl].strip()
                    blk = blk[first_nl+1:].strip()

            # Tìm mốc 訳 / 解説 / ※ kể cả khi 訳 nằm cùng dòng với lựa chọn 4
            m_yaku = re.search(r'(?:^|\s)訳\s+(.+?)(?=\s解説\s|\n解説|\n※|$)', blk, re.DOTALL)
            m_kaisetsu = re.search(r'(?:^|\n)解説\s*(.+?)(?=\n※|$)', blk, re.DOTALL)
            m_note = re.search(r'(?:^|\n)※\s*(.+)$', blk, re.DOTALL)

            yaku = " ".join(m_yaku.group(1).split()) if m_yaku else ""
            kaisetsu = " ".join(m_kaisetsu.group(1).split()) if m_kaisetsu else ""
            note = " ".join(m_note.group(1).split()) if m_note else ""

            cut_pos = len(blk)
            for m_obj in (m_yaku, m_kaisetsu, m_note):
                if m_obj and m_obj.start() < cut_pos:
                    cut_pos = m_obj.start()
            top_part = blk[:cut_pos].strip()

            lines = [x.strip() for x in top_part.split('\n') if x.strip()]
            lines = [x for x in lines if not re.match(r'^\d+\s*câu$', x) and not x.startswith("Thiếu câu ")]

            target_word = ""
            q_text = ""
            opts = []

            if mondai == 4:
                # Làm sạch dấu | và ghép toàn bộ phần đề + 4 câu ví dụ
                clean_lines = [ln.replace("|", " ").strip() for ln in lines]
                # Tìm từ mục tiêu ở dòng đầu tiên (trước số 1)
                first_ln = clean_lines[0] if clean_lines else ""
                m_tw = re.match(r'^([^\d\s]+?)(?:\s*1(?:\s+|$)(.*))?$', first_ln)
                if m_tw and m_tw.group(2) is not None:
                    target_word = m_tw.group(1).strip()
                    rest_text = "1 " + m_tw.group(2).strip() + " " + " ".join(clean_lines[1:])
                else:
                    target_word = first_ln
                    rest_text = " ".join(clean_lines[1:])

                # Tách 4 câu ví dụ theo mốc số 1, 2, 3, 4 (đứng đầu chuỗi, sau dấu câu Nhật, hoặc sau khoảng trắng)
                # Tránh tách nhầm số như "2年間", "3年後", "10年" bằng cách yêu cầu sau số 1..4 phải có khoảng trắng hoặc ký tự mở đầu câu (không phải chữ số/年/月/日/人/名/時/分)
                raw_opts = re.split(r'(?:^|(?<=[。！？\s]))[1-4](?:\s+|(?=[「『（(【あ-んア-ン一-龥]))', rest_text.strip())
                opts = [o.strip() for o in raw_opts if o.strip()][:4]
                q_text = f"Chọn câu dùng từ 「{target_word}」 đúng nhất:"
            else:
                q_lines = [lines[0]] if lines else []
                opt_start_idx = 1
                if len(lines) > 2 and not re.search(r'[。？]$', lines[0]) and not re.match(r'^[1-4]\b', lines[1]):
                    if re.search(r'[。？)）]', lines[1]) and len(lines[1]) > 2:
                        q_lines.append(lines[1])
                        opt_start_idx = 2

                q_text = "".join(q_lines).strip()

                if mondai in (1, 3) and kaisetsu:
                    m_kw = re.match(r'^([^\s、。：:はがをに（(]+)', kaisetsu)
                    if m_kw:
                        kw = m_kw.group(1)
                        if kw in q_text and f"【{kw}】" not in q_text:
                            q_text = q_text.replace(kw, f"【{kw}】", 1)

                opt_raw_lines = [ln.replace("|", " ").strip() for ln in lines[opt_start_idx:]]
                flat = " " + " ".join(opt_raw_lines)
                parts = re.split(r'\s+[1-4]\s+', flat)
                parts = [p.strip() for p in parts if p.strip()]

                if len(parts) == 4:
                    opts = parts
                else:
                    expanded = []
                    for p in parts:
                        if " " in p:
                            expanded.extend(p.split())
                        else:
                            expanded.append(p)
                    opts = expanded[:4]

            co = ans_key_map.get((mondai, ex_norm, q_num), 0)
            if not co:
                m_num = re.match(r'^([1-4])\b', ans_raw)
                if m_num:
                    co = int(m_num.group(1))
                else:
                    ans_clean = re.sub(r'^[1-4]\s*', '', ans_raw).strip()
                    for idx_o, o_txt in enumerate(opts):
                        if ans_clean and (ans_clean in o_txt or o_txt in ans_clean):
                            co = idx_o + 1
                            break
            if not co:
                co = 1

            uid += 1
            records.append({
                "id": uid,
                "mondai": mondai,
                "exam_period": exam_label,
                "q_num": q_num,
                "target_word": target_word,
                "question": q_text,
                "options": opts,
                "correct_option": co,
                "translation": yaku,
                "explanation": kaisetsu,
                "note": note
            })

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

ok = sum(1 for r in records if r["question"] and len(r["options"]) == 4)
print(f"TONG CONG: {len(records)} cau (Du 4 dap an: {ok}/{len(records)})")
for m_id in [1, 2, 3, 4]:
    cnt = sum(1 for r in records if r["mondai"] == m_id)
    ok_m = sum(1 for r in records if r["mondai"] == m_id and len(r["options"]) == 4)
    print(f"  - Mondai {m_id}: {cnt} cau (du 4 dap an: {ok_m}/{cnt})")

# In mẫu câu lỗi nếu còn
bad = [r for r in records if len(r["options"]) != 4]
for b in bad[:5]:
    print(f"  [Loi] M{b['mondai']} {b['exam_period']} Q{b['q_num']}: opts={b['options']}")

def esc(v):
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"

sql = ["TRUNCATE TABLE vocab_n1_quiz;"]
for r in records:
    sql.append(
        f"INSERT INTO vocab_n1_quiz (id, mondai, exam_period, q_num, target_word, question, options, correct_option, translation, explanation, note) VALUES ("
        f"{r['id']}, {r['mondai']}, {esc(r['exam_period'])}, {r['q_num']}, {esc(r['target_word'])}, {esc(r['question'])}, "
        f"{esc(r['options'])}, {r['correct_option']}, {esc(r['translation'])}, {esc(r['explanation'])}, {esc(r['note'])});"
    )
with open("import_vocab.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("DA COPY SQL VAO CLIPBOARD!")