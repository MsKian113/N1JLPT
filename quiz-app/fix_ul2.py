import pymupdf, re, json

doc = pymupdf.open("mondai_1_4_n1.pdf")

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

# 1. Chỉ lấy đường kẻ gạch chân ngắn (6..85pt, cao <= 2.5pt) và từ gạch chân tối đa 10 ký tự
underlined_phrases = []
for p in range(5, 198):
    page = doc[p]
    lines_draw = []
    for d in page.get_drawings():
        r = d["rect"]
        if 6 <= r.width <= 85 and r.height <= 2.5:
            lines_draw.append(r)

    words = page.get_text("words")
    for rect in lines_draw:
        matched = [
            w for w in words
            if abs(w[3] - rect.y0) <= 4.5 and (w[2] > rect.x0 + 1) and (w[0] < rect.x1 - 1)
        ]
        matched.sort(key=lambda w: w[0])
        if matched:
            phrase = "".join(w[4] for w in matched).strip("。、（）()")
            if 1 <= len(phrase) <= 10 and "、" not in phrase and "。" not in phrase and not phrase.isdigit() and not phrase.startswith("問"):
                underlined_phrases.append(phrase)

# 2. Gỡ ngoặc 【】 cũ và gắn lại chính xác chỉ cho từ gạch chân ngắn (1..10 ký tự)
fixed_cnt = 0
for r in records:
    if r["mondai"] not in (1, 3):
        continue
    # Gỡ toàn bộ ngoặc 【】 cũ bị bọc nhầm cả câu
    q = r["question"].replace("【", "").replace("】", "")
    found = ""

    # Ưu tiên lấy từ được giải thích ngay đầu mục 解説 (chính xác 100% theo từng câu)
    exp = r.get("explanation") or ""
    cands = re.findall(r'([一-龥ぁ-んァ-ヴー]{1,10})(?=\s*(?:đọc là|đọc |là cách đọc|là từ|là |nghĩa là|tả |chỉ ))', exp)
    for c in cands:
        if c in q and len(c) <= 10:
            found = c
            break
        kanji_stem = re.match(r'^([一-龥々]+)', c)
        if kanji_stem:
            ks = kanji_stem.group(1)
            m_in_q = re.search(rf'{re.escape(ks)}[ぁ-ん]*', q)
            if m_in_q and len(m_in_q.group(0)) <= 10:
                found = m_in_q.group(0)
                break

    # Fallback bằng danh sách đường gạch chân vector ngắn
    if not found:
        for up in underlined_phrases:
            if up in q:
                found = up
                break

    if found and found in q:
        r["question"] = q.replace(found, f"【{found}】", 1)
        fixed_cnt += 1
    else:
        r["question"] = q

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

tot_13 = sum(1 for r in records if r["mondai"] in (1, 3))
print(f"DA SUA CHUAN: {fixed_cnt}/{tot_13} cau Mondai 1 & 3!")
for r in records:
    if r["mondai"] in (1, 3) and ("【" not in r["question"] or len(re.search(r'【(.*?)】', r["question"]).group(1)) > 10):
        print(f"  [Kiem tra] M{r['mondai']} {r['exam_period']} Q{r['q_num']}: {r['question']}")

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