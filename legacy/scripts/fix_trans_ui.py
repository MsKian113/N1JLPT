import json, re, time
from deep_translator import GoogleTranslator

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

translator = GoogleTranslator(source="ja", target="vi")

def translate_batch_safe(texts):
    if not texts:
        return []
    res = [""] * len(texts)
    CHUNK = 15
    for i in range(0, len(texts), CHUNK):
        sub = texts[i:i+CHUNK]
        payload = "\n".join(f"[{k+1}] {t}" for k, t in enumerate(sub))
        out = ""
        for _ in range(4):
            try:
                out = translator.translate(payload)
                if out and "[1]" in out:
                    break
            except Exception:
                time.sleep(3)
        mp = {}
        for ln in (out or "").splitlines():
            m = re.match(r'^\[(\d+)\]\s*(.+)$', ln.strip())
            if m:
                mp[int(m.group(1))] = m.group(2).strip()
        for k in range(len(sub)):
            res[i+k] = mp.get(k+1, "")
        print(f"  Dang dich: {min(i+CHUNK, len(texts))}/{len(texts)}...")
        time.sleep(1.3)
    return res

# Kiểm tra các câu Mondai 1 & 3 chưa có dịch nguyên câu (chỉ có nghĩa từ ngắn hoặc rỗng)
need_m13 = []
for r in records:
    if r["mondai"] in (1, 3):
        t = (r.get("translation") or "").strip()
        # Nếu chưa có dấu chấm câu hoặc chưa ghép "(Nghĩa từ gạch chân:" thì cần dịch lại nguyên câu
        if not t or ("\n(Nghĩa từ gạch chân:" not in t and len(t) < 28):
            need_m13.append(r)

if need_m13:
    print(f"Phat hien {len(need_m13)} cau Mondai 1 & 3 chua co dich nguyen cau. Dang dich bo sung...")
    ja_list = [r["question"].replace("【", "").replace("】", "").strip() for r in need_m13]
    vi_list = translate_batch_safe(ja_list)
    for r, svi in zip(need_m13, vi_list):
        old_t = (r.get("translation") or "").strip()
        if svi:
            r["translation"] = f"{svi}\n(Nghĩa từ gạch chân: {old_t})" if old_t and old_t not in svi else svi

# Kiểm tra các câu Mondai 4 chưa có dịch 4 câu ví dụ
need_m4 = [r for r in records if r["mondai"] == 4 and "\n1." not in (r.get("translation") or "")]
if need_m4:
    print(f"Phat hien {len(need_m4)} cau Mondai 4 chua co dich 4 lua chon. Dang dich bo sung...")
    flat_ja = [opt.strip() for r in need_m4 for opt in (r.get("options") or [])]
    flat_vi = translate_batch_safe(flat_ja)
    ptr = 0
    for r in need_m4:
        opts = r.get("options") or []
        vis = flat_vi[ptr:ptr+len(opts)]
        ptr += len(opts)
        wm = (r.get("translation") or "").split("\n")[0].strip()
        lines_v = [f"Nghĩa từ 「{r.get('target_word','')}」: {wm}"] if wm else []
        for k, vo in enumerate(vis):
            if vo:
                lines_v.append(f"{k+1}. {vo}")
        r["translation"] = "\n".join(lines_v)

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

# In thử 3 câu mẫu để kiểm tra tận mắt
print("\n--- MAU KIEM TRA SAU KHI DICH ---")
for sample in [records[0], records[150], records[-1]]:
    print(f"[M{sample['mondai']} - ID {sample['id']}] {sample['question']}")
    print(f"  => Dich: {sample['translation']}")
    print(f"  => Ngu phap: {sample.get('grammar_analysis','')}\n")

def esc(v):
    return "'" + str(v or "").replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET translation={esc(r['translation'])}, grammar_analysis={esc(r.get('grammar_analysis',''))} WHERE id={r['id']};"
    for r in records
]
with open("enrich_vocab.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("DA COPY SQL VAO CLIPBOARD!")