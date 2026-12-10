import json, re, time
from deep_translator import GoogleTranslator

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

translator = GoogleTranslator(source="ja", target="vi")
targets = [r for r in records if r["mondai"] in (1, 3)]
print(f"Bat dau dich nhanh {len(targets)} cau Mondai 1 & 3...")

CHUNK = 20
for i in range(0, len(targets), CHUNK):
    batch = targets[i:i+CHUNK]
    # Gom 20 câu thành 1 chuỗi duy nhất có đánh dấu số thứ tự để chỉ tốn 1 request
    lines_ja = []
    for idx, r in enumerate(batch):
        clean_q = r["question"].replace("【", "").replace("】", "").strip()
        lines_ja.append(f"[{idx+1}] {clean_q}")
    payload = "\n".join(lines_ja)

    translated_block = ""
    for attempt in range(3):
        try:
            translated_block = translator.translate(payload)
            break
        except Exception as e:
            print(f"  Tam nghi 3 giay do gioi han toc do...")
            time.sleep(3)

    # Tách ngược lại từng câu [1], [2]...
    vi_map = {}
    for line in translated_block.splitlines():
        m = re.match(r'^\[(\d+)\]\s*(.+)$', line.strip())
        if m:
            vi_map[int(m.group(1))] = m.group(2).strip()

    for idx, r in enumerate(batch):
        sent_vi = vi_map.get(idx + 1, "")
        word_meaning = (r.get("translation") or "").strip()
        if "\n(Nghĩa từ gạch chân:" in word_meaning:
            word_meaning = word_meaning.split("\n(Nghĩa từ gạch chân:")[0].strip()
        if word_meaning and sent_vi and word_meaning not in sent_vi:
            r["translation"] = f"{sent_vi}\n(Nghĩa từ gạch chân: {word_meaning})"
        elif sent_vi:
            r["translation"] = sent_vi

    print(f"  Da xong {min(i+CHUNK, len(targets))}/{len(targets)} cau...")
    time.sleep(1.2)

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

def esc(v):
    return "'" + str(v).replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET translation={esc(r['translation'])} WHERE id={r['id']};"
    for r in targets
]
with open("update_trans.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("HOAN TAT! Da copy SQL cap nhat ban dich vao Clipboard.")