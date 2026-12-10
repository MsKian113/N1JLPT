import pymupdf, re, json

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

doc = pymupdf.open("mondai_1_4_n1.pdf")
pages_txt = []
for p in range(5, 198):
    t = doc[p].get_text("text")
    t = re.sub(r'(?m)^THỢ DẠY TIẾNG NHẬT.*$', '', t)
    t = re.sub(r'(?m)^ĐÀO DUY LẬP\s*$', '', t)
    t = re.sub(r'(?m)^\d{1,3}\s*$', '', t)
    pages_txt.append(t)

full = "\n".join(pages_txt)
p4 = re.search(r'(?m)^問題\s*4\b', full)
sec4 = full[p4.start():]

# Lấy toàn bộ 143 block câu hỏi trong 問題4 theo đúng thứ tự xuất hiện
q_blocks = list(re.finditer(r'(?m)^問(\d{1,2})\s+正解\s*(.+)$', sec4))
m4_records = [r for r in records if r["mondai"] == 4]

for idx, r in enumerate(m4_records):
    if idx >= len(q_blocks):
        break
    qb = q_blocks[idx]
    end_pos = q_blocks[idx+1].start() if idx+1 < len(q_blocks) else len(sec4)
    blk = sec4[qb.end():end_pos]
    cut = re.search(r'(?m)^(訳|解説|※)\b', blk)
    top = blk[:cut.start()].strip() if cut else blk.strip()
    lines = [x.strip() for x in top.split('\n') if x.strip() and not re.match(r'^\d+\s*câu$', x)]

    # Dòng 0 bắt đầu bằng từ mục tiêu (vd: "密集" hoặc "密集1 この地区は...")
    tw = ""
    rest_lines = []
    if lines:
        m_first = re.match(r'^([^\d\s]+)\s*(1\s+.+)$', lines[0])
        if m_first:
            tw = m_first.group(1)
            rest_lines = [m_first.group(2)] + lines[1:]
        else:
            tw = lines[0]
            rest_lines = lines[1:]

    # Gom các câu ví dụ 1, 2, 3, 4
    blob = " " + " ".join(rest_lines)
    # Tách tại vị trí số 1, 2, 3, 4 đứng đầu dòng hoặc ngay sau dấu câu Nhật (。！？)
    parts = re.split(r'(?:^|(?<=[。！？\s]))[1-4]\s+', blob)
    opts = [p.strip() for p in parts if p.strip()][:4]

    if tw:
        r["target_word"] = tw
        r["question"] = f"Chọn câu dùng từ 「{tw}」 đúng nhất:"
    if len(opts) == 4:
        r["options"] = opts

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

ok4 = sum(1 for r in m4_records if len(r["options"]) == 4)
print(f"DA VA MONDAI 4: {ok4}/{len(m4_records)} cau du 4 dap an!")
if m4_records:
    print("Mau M4 cau 1:", m4_records[0]["target_word"], "->", m4_records[0]["options"])

def esc(v):
    if isinstance(v, (dict, list)):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET target_word={esc(r['target_word'])}, question={esc(r['question'])}, options={esc(r['options'])} WHERE id={r['id']};"
    for r in m4_records
]
with open("fix_m4.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))