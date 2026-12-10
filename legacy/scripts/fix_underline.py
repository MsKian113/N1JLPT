import pymupdf, re, json

doc = pymupdf.open("mondai_1_4_n1.pdf")

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

# 1. Quét toàn bộ từ có đường gạch chân (vector drawing nằm ngay dưới ký tự) trên từng trang PDF
underlined_phrases = []
for p in range(5, 198):
    page = doc[p]
    # Lấy các đoạn kẻ ngang ngắn (gạch chân từ vựng)
    lines_draw = []
    for d in page.get_drawings():
        r = d["rect"]
        w, h = r.width, r.height
        if 8 <= w <= 160 and h <= 3.5:
            lines_draw.append(r)

    if not lines_draw:
        continue

    words = page.get_text("words") # (x0, y0, x1, y1, word, block_no, line_no, word_no)
    for rect in lines_draw:
        # Tìm các từ nằm ngay phía trên đường gạch chân (y1 của chữ gần y0 của gạch chân, trùng trục X)
        matched = [
            w for w in words
            if abs(w[3] - rect.y0) <= 5.5 and (w[2] > rect.x0 + 2) and (w[0] < rect.x1 - 2)
        ]
        matched.sort(key=lambda w: w[0])
        if matched:
            phrase = "".join(w[4] for w in matched).strip("。、（）()")
            if phrase and not phrase.isdigit() and not phrase.startswith("問"):
                underlined_phrases.append(phrase)

# 2. Áp dụng đánh dấu 【...】 cho toàn bộ Mondai 1 & Mondai 3
fixed_cnt = 0
for r in records:
    if r["mondai"] not in (1, 3):
        continue
    q = r["question"]
    # Nếu đã có ngoặc 【...】 chuẩn thì giữ nguyên
    if "【" in q and "】" in q:
        fixed_cnt += 1
        continue

    found = ""
    # Cách A: Khớp từ danh sách từ gạch chân quét được từ vector PDF
    for up in underlined_phrases:
        if up in q:
            found = up
            break

    # Cách B: Lấy từ được nhắc đến trong 解説 (kể cả dạng nguyên thể -> khớp phần gốc Kanji/Kana)
    if not found and r.get("explanation"):
        exp = r["explanation"]
        # Tìm các cụm chữ Nhật đứng trước "đọc là", "là cách đọc", "là từ", "nghĩa là", "tả"
        cands = re.findall(r'([一-龥ぁ-んァ-ヴー]{2,10})(?=\s*(?:đọc là|là cách đọc|là |nghĩa là|tả |chỉ ))', exp)
        for c in cands:
            if c in q:
                found = c
                break
            # Nếu c là động từ/tính từ nguyên thể (vd: 鈍る, 覆す, 値する) -> lấy phần thân chữ Hán (vd: 鈍, 覆, 値)
            kanji_stem = re.match(r'^([一-龥々]+)', c)
            if kanji_stem:
                ks = kanji_stem.group(1)
                # Khớp trọn từ chứa Kanji đó kèm okurigana trong câu hỏi
                m_in_q = re.search(rf'{re.escape(ks)}[ぁ-ん]*', q)
                if m_in_q:
                    found = m_in_q.group(0)
                    break

    if found and found in q:
        r["question"] = q.replace(found, f"【{found}】", 1)
        fixed_cnt += 1

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

tot_13 = sum(1 for r in records if r["mondai"] in (1, 3))
print(f"DA DANH DAU TU GACH CHAN: {fixed_cnt}/{tot_13} cau (Mondai 1 & 3)!")
for r in records:
    if r["mondai"] in (1, 3) and "【" not in r["question"]:
        print(f"  [Chua co ngoac] M{r['mondai']} {r['exam_period']} Q{r['q_num']}: {r['question']}")

def esc(v):
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET question={esc(r['question'])} WHERE id={r['id']};"
    for r in records if r["mondai"] in (1, 3)
]
with open("fix_underline.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("DA COPY SQL VAO CLIPBOARD!")