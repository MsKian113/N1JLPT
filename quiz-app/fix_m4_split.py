import re, json

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

for r in records:
    if r["mondai"] == 4 and len(r["options"]) < 4 and r["options"]:
        raw = r["options"][0].strip()
        # Tách tại vị trí số 2, 3, 4 đứng sau dấu chấm hoặc khoảng trắng, HOẶC ngay sau dấu 。 + khoảng trắng
        parts = re.split(r'(?:(?<=[。！？])\s*(?:[2-4]\s+)?|\s+[2-4]\s+)', raw)
        parts = [p.strip() for p in parts if p.strip()]
        if len(parts) >= 4:
            r["options"] = parts[:4]

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

ok_all = sum(1 for r in records if r["question"] and len(r["options"]) == 4)
print(f"TONG CONG: {len(records)} cau (Du 4 dap an: {ok_all}/{len(records)})")
for m_id in [1, 2, 3, 4]:
    cnt = sum(1 for r in records if r["mondai"] == m_id)
    ok_m = sum(1 for r in records if r["mondai"] == m_id and len(r["options"]) == 4)
    print(f"  - Mondai {m_id}: {cnt} cau (du 4 dap an: {ok_m}/{cnt})")

for r in records:
    if len(r["options"]) != 4:
        print(f"  [Con thieu] M{r['mondai']} {r['exam_period']} Q{r['q_num']}: {r['options']}")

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