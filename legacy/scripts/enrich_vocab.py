import json, re, time
from deep_translator import GoogleTranslator

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

translator = GoogleTranslator(source="ja", target="vi")

# Từ điển nhận diện nhanh các mẫu ngữ pháp N1-N2-N3 thường xuất hiện trong đề từ vựng
GRAMMAR_PATTERNS = [
    (r'につれて', '～につれて (N2): Càng... càng... / Cùng với sự thay đổi của A thì B cũng thay đổi theo.'),
    (r'に伴[いうっ]|にともな[いうっ]', '～に伴い / ～に伴って (N2): Cùng với..., đi kèm với... (biến đổi quy mô lớn).'),
    (r'に先立[ちっ]|にさきだ[ちっ]', '～に先立ち / ～に先立って (N1): Trước khi... (làm việc gì quan trọng).'),
    (r'を機[にへ]|をき[にへ]', '～を機に (N1): Nhân dịp..., lấy mốc... để bắt đầu thay đổi.'),
    (r'を問わず|をとわず', '～を問わず (N2): Bất kể..., không phân biệt...'),
    (r'にかかわらず|に拘わらず', '～にかかわらず (N2): Bất chấp..., không liên quan đến...'),
    (r'にもかかわらず', '～にもかかわらず (N2): Mặc dù..., bất chấp sự thật là...'),
    (r'ざるをえない|ざるを得ない', '～ざるを得ない (N2): Đành phải..., không thể không...'),
    (r'に違いない|にちがいない', '～に違いない (N3): Chắc chắn là..., nhất định là...'),
    (r'にすぎない', '～にすぎない (N2): Chỉ là..., không hơn gì...'),
    (r'ばかりだ', '～ばかりだ (N2): Càng ngày càng... (thường theo chiều hướng xấu).'),
    (r'一方だ|いっぽうだ', '～一方だ (N2): Cứ tiếp tục... theo một chiều hướng.'),
    (r'末に|すえに', '～末に (N2): Sau cùng thì..., trải qua quá trình dài vất vả thì...'),
    (r'あまり', '～あまり (N2): Vì quá... nên dẫn đến kết quả không mong muốn.'),
    (r'おかげで', '～おかげで (N3): Nhờ có... (kết quả tích cực).'),
    (r'せいで', '～せいで (N3): Tại vì..., do... (kết quả tiêu cực).'),
    (r'わりに', '～わりに (N3): Tuy... nhưng..., so với... thì...'),
    (r'にとって', '～にとって (N3): Đối với... (xét trên lập trường/quan điểm).'),
    (r'に対して|にたいして', '～に対して (N3): Đối với..., trái ngược với...'),
    (r'によって|による|により', '～によって / ～により (N3): Nhờ vào..., bằng cách..., tùy thuộc vào...'),
    (r'において|における', '～において / ～における (N2): Tại..., trong lĩnh vực/hoàn cảnh...'),
    (r'を通じて|をつうじて|を通して|をとおして', '～を通じて / ～を通して (N2): Thông qua..., suốt khoảng thời gian...'),
    (r'をめぐって|をめぐる', '～をめぐって (N2): Xoay quanh vấn đề... (tranh cãi, bàn luận).'),
    (r'をもとに', '～をもとに (N2): Dựa trên cơ sở/tài liệu...'),
    (r'に基づき|に基づいて|にもとづ', '～に基づいて (N2): Căn cứ theo..., dựa trên...'),
    (r'に応じ[てた]|におうじ', '～に応じて (N2): Tùy theo..., đáp ứng theo...'),
    (r'に比べ[てると]|にくらべ', '～に比べて (N3): So với...'),
    (r'だけでなく|のみならず', '～だけでなく / ～のみならず (N2): Không chỉ... mà còn...'),
    (r'というより', '～というより (N2): Nói là... thì đúng hơn là...'),
    (r'とはいえ', '～とはいえ (N1): Tuy nói là... nhưng thực tế thì...'),
    (r'ものの', '～ものの (N2): Tuy..., mặc dù... (nhưng thực tế khác kỳ vọng).'),
    (r'つつある', '～つつある (N2): Đang dần dần... (biến đổi).'),
    (r'つつも', '～つつも (N1): Tuy biết là... nhưng vẫn...'),
    (r'がたい|難い', 'Vます + がたい (N2): Khó mà... (về mặt tâm lý/khả năng).'),
    (r'かねない', 'Vます + かねない (N2): Có nguy cơ..., rất có thể sẽ... (điều xấu).'),
    (r'かねる', 'Vます + かねる (N2): Khó lòng mà..., xin phép từ chối khéo.'),
    (r'きりだ|っきり', '～きり (N2): Kể từ sau khi... thì vẫn giữ nguyên trạng thái đó.'),
    (r'っぱなし', 'Vます + っぱなし (N2): Cứ để nguyên như vậy mà không dọn/tắt.'),
    (r'に限り|にかぎり|に限って', '～に限り / ～に限って (N2): Chỉ giới hạn trong..., đúng vào lúc...'),
    (r'からといって', '～からといって (N2): Không phải cứ nói là... thì...'),
    (r'どころか', '～どころか (N2): Đừng nói là A, ngay cả B cũng... / Trái ngược hẳn.'),
    (r'さえ|すら', '～さえ / ～すら (N2): Ngay cả... cũng...'),
    (r'こそ', '～こそ (N2): Chính là... (nhấn mạnh).'),
    (r'ものだ', '～ものだ (N2): Vốn dĩ là..., hồi xưa thường... / Cảm thán.'),
    (r'ことだ', '～ことだ (N2): Nên..., điều quan trọng là... (lời khuyên).'),
    (r'ようにする|よう努める', '～ようにする / ～よう努める (N3): Cố gắng làm sao để...'),
    (r'てしまう|ちゃった|じゃった', '～てしまう (N3): Lỡ làm mất rồi / Hoàn tất trọn vẹn.'),
    (r'ておく|といて', '～ておく (N3): Làm sẵn trước để chuẩn bị.'),
    (r'てくる|てきた', '～てくる (N3): Bắt đầu xuất hiện / Thay đổi dần từ trước tới nay.'),
    (r'ていく|ていく', '～ていく (N3): Tiếp tục diễn tiến từ nay về sau.'),
    (r'られる|される|れた|れて', 'Thể bị động (受身形): Diễn tả hành động bị tác động hoặc trạng thái khách quan.'),
    (r'させる|させて|させた', 'Thể sai khiến (使役形): Cho phép / bắt buộc ai đó làm gì.')
]

def analyze_grammar(jp_sent):
    found = []
    for pat, desc in GRAMMAR_PATTERNS:
        if re.search(pat, jp_sent):
            found.append("• " + desc)
    if not found:
        # Phân tích cấu trúc cơ bản nếu không rơi vào mẫu cố định trên
        notes = []
        if "ために" in jp_sent or "ため、" in jp_sent:
            notes.append("• ～ために: Để / Vì mục đích hoặc nguyên nhân.")
        if "ので" in jp_sent or "ため" in jp_sent:
            notes.append("• Mệnh đề nguyên nhân – kết quả (～ので / ～ため).")
        if "が、" in jp_sent or "けれど" in jp_sent or "のに" in jp_sent:
            notes.append("• Mệnh đề tương phản / nhượng bộ (～が / ～のに).")
        if "と、" in jp_sent or "たら" in jp_sent or "ば、" in jp_sent or "なら" in jp_sent:
            notes.append("• Câu điều kiện / giả định (～と / ～たら / ～ば / ～なら).")
        found = notes if notes else ["• Câu trần thuật chuẩn JLPT N1 — chú ý cụm cố định (collocation) và trợ từ đi kèm từ khóa."]
    return "\n".join(found[:4])

def translate_batch_safe(texts):
    if not texts:
        return []
    res = [""] * len(texts)
    CHUNK = 18
    for i in range(0, len(texts), CHUNK):
        sub = texts[i:i+CHUNK]
        payload = "\n".join(f"[{k+1}] {t}" for k, t in enumerate(sub))
        out = ""
        for _ in range(3):
            try:
                out = translator.translate(payload)
                break
            except Exception:
                time.sleep(3)
        mp = {}
        for ln in out.splitlines():
            m = re.match(r'^\[(\d+)\]\s*(.+)$', ln.strip())
            if m:
                mp[int(m.group(1))] = m.group(2).strip()
        for k in range(len(sub)):
            res[i+k] = mp.get(k+1, "")
        print(f"    Dich xong {min(i+CHUNK, len(texts))}/{len(texts)}...")
        time.sleep(1.1)
    return res

# 1. Dịch trọn câu đề bài cho Mondai 1 & 3
m13 = [r for r in records if r["mondai"] in (1, 3)]
print(f"[1/2] Dang dich tron cau cho {len(m13)} cau Mondai 1 & 3...")
m13_ja = [r["question"].replace("【", "").replace("】", "").strip() for r in m13]
m13_vi = translate_batch_safe(m13_ja)
for r, svi in zip(m13, m13_vi):
    old_t = (r.get("translation") or "").strip()
    if "\n(Nghĩa từ gạch chân:" in old_t:
        old_t = old_t.split("\n(Nghĩa từ gạch chân:")[0].strip()
    if svi:
        r["translation"] = f"{svi}\n(Nghĩa từ gạch chân: {old_t})" if old_t and old_t not in svi else svi

# 2. Dịch cả 4 câu lựa chọn cho Mondai 4 (143 câu x 4 = 572 câu ngắn)
m4 = [r for r in records if r["mondai"] == 4]
print(f"[2/2] Dang dich 4 cau lua chon cho {len(m4)} cau Mondai 4...")
m4_flat_ja = []
for r in m4:
    for opt in (r.get("options") or []):
        m4_flat_ja.append(opt.strip())
m4_flat_vi = translate_batch_safe(m4_flat_ja)

idx_ptr = 0
for r in m4:
    opts = r.get("options") or []
    vis = m4_flat_vi[idx_ptr : idx_ptr + len(opts)]
    idx_ptr += len(opts)
    word_meaning = (r.get("translation") or "").split("\n")[0].strip()
    lines_vi = [f"Nghĩa từ 「{r.get('target_word','')}」: {word_meaning}"] if word_meaning else []
    for k, v_opt in enumerate(vis):
        if v_opt:
            lines_vi.append(f"{k+1}. {v_opt}")
    r["translation"] = "\n".join(lines_vi)

# 3. Phân tích ngữ pháp cho toàn bộ 590 câu
for r in records:
    if r["mondai"] == 4:
        ans_idx = (r.get("correct_option") or 1) - 1
        opts = r.get("options") or []
        target_sent = opts[ans_idx] if 0 <= ans_idx < len(opts) else " ".join(opts)
    elif r["mondai"] == 2:
        ans_idx = (r.get("correct_option") or 1) - 1
        opts = r.get("options") or []
        ans_w = opts[ans_idx] if 0 <= ans_idx < len(opts) else ""
        target_sent = re.sub(r'[（(]\s*[）)]', ans_w, r["question"])
    else:
        target_sent = r["question"].replace("【", "").replace("】", "")
    r["grammar_analysis"] = analyze_grammar(target_sent)

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

def esc(v):
    return "'" + str(v or "").replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET translation={esc(r['translation'])}, grammar_analysis={esc(r['grammar_analysis'])} WHERE id={r['id']};"
    for r in records
]
with open("enrich_vocab.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("HOAN TAT 590 CAU! Da copy enrich_vocab.sql vao Clipboard.")