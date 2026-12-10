import json, re

with open("vocab_n1_quiz.json", "r", encoding="utf-8") as f:
    records = json.load(f)

# Kho mẫu ngữ pháp N1 - N2 - N3 mở rộng (nhận diện cả Kanji lẫn Hiragana)
PATTERNS = [
    (r'を余儀なくされ|をよぎなくされ', '「～を余儀なくされる」(N1): Bị buộc phải làm gì do hoàn cảnh bất khả kháng.'),
    (r'を禁じ得ない|をきんじえない', '「～を禁じ得ない」(N1): Không thể kìm nén được cảm xúc (ngạc nhiên, phẫn nộ, đồng cảm...).'),
    (r'に耐えない|にたえない', '「～に耐えない」(N1): Vô cùng... (cảm kích/tiếc nuối) hoặc không đáng để (nghe/xem).'),
    (r'に足る|にたる|に足りる', '「～に足る / ～に足りる」(N1): Đủ giá trị, xứng đáng để...'),
    (r'に至っては|にいたっては', '「～に至っては」(N1): Đến mức... (nêu ví dụ cực đoan nhất).'),
    (r'に至るまで|にいたるまで', '「～に至るまで」(N1): Cho đến tận... (phạm vi rộng từ chi tiết nhỏ nhất).'),
    (r'をもって', '「～をもって」(N1): Bằng phương tiện/cách thức... hoặc lấy mốc thời gian... kết thúc.'),
    (r'を問わず|をとわず', '「～を問わず」(N2): Bất kể, không phân biệt (tuổi tác, giới tính, kinh nghiệm...).'),
    (r'にかかわらず|に拘わらず', '「～にかかわらず」(N2): Bất chấp, không liên quan đến...'),
    (r'にもかかわらず', '「～にもかかわらず」(N2): Mặc dù..., bất chấp sự thật là...'),
    (r'ざるを得ない|ざるをえない', '「～ざるを得ない」(N2): Đành phải..., không thể không làm.'),
    (r'に違いない|にちがいない', '「～に違いない」(N3): Chắc chắn là..., nhất định là...'),
    (r'にすぎない|に過ぎない', '「～にすぎない」(N2): Chỉ là..., không hơn gì...'),
    (r'にほかならない', '「～にほかならない」(N1): Chính là..., không gì khác ngoài...'),
    (r'に相違ない|にそういない', '「～に相違ない」(N1): Chắc chắn là... (văn phong trang trọng của に違いない).'),
    (r'かねない', '「Vます + かねない」(N2): Có nguy cơ..., rất có thể sẽ dẫn đến điều xấu.'),
    (r'かねる', '「Vます + かねる」(N2): Khó lòng mà..., xin phép từ chối khéo.'),
    (r'がたい|難い', '「Vます + がたい」(N2): Khó mà... (về mặt tâm lý hoặc khả năng).'),
    (r'得る|うる|える|得ない|えない', '「Vます + 得る / 得ない」(N2): Có thể / Không thể xảy ra.'),
    (r'つつある', '「Vます + つつある」(N2): Đang dần dần biến đổi theo chiều hướng...'),
    (r'つつも|つつ、', '「Vます + つつ（も）」(N1): Tuy biết là... nhưng vẫn... / Vừa... vừa...'),
    (r'に先立[ちっ]|にさきだ[ちっ]', '「～に先立ち / ～に先立って」(N1): Trước khi tiến hành việc gì quan trọng.'),
    (r'を機[にへ]|をき[にへ]', '「～を機に」(N1): Nhân dịp..., lấy mốc này để tạo bước ngoặt thay đổi.'),
    (r'を契機に|をけいきに', '「～を契機に」(N1): Lấy... làm cơ hội/bước ngoặt.'),
    (r'を皮切りに|をかわきりに', '「～を皮切りに」(N1): Bắt đầu từ... rồi lan rộng liên tiếp.'),
    (r'を問わず|をとわず', '「～を問わず」(N2): Bất kể, không phân biệt...'),
    (r'をめぐって|をめぐる', '「～をめぐって」(N2): Xoay quanh vấn đề... (tranh luận, đối lập).'),
    (r'に際し|にさいし|にあたって|に当たり', '「～に際して / ～にあたって」(N2): Nhân dịp, trước khi bắt đầu sự kiện đặc biệt.'),
    (r'に伴[いうっ]|にともな[いうっ]', '「～に伴い / ～に伴って」(N2): Cùng với sự biến đổi của A thì B cũng thay đổi theo.'),
    (r'につれて', '「～につれて」(N2): Càng... càng... (biến đổi tỷ lệ thuận).'),
    (r'に従って|にしたがって', '「～に従って」(N2): Tuân theo... / Cùng với sự thay đổi của...'),
    (r'に応じ[てた]|におうじ', '「～に応じて」(N2): Tùy theo, đáp ứng phù hợp với từng mức độ.'),
    (r'に基づき|に基づいて|にもとづ', '「～に基づいて」(N2): Căn cứ theo, dựa trên nền tảng...'),
    (r'をもとに', '「～をもとに」(N2): Dựa trên tư liệu/nguyên mẫu...'),
    (r'を通じて|をつうじて|を通して|をとおして', '「～を通じて / ～を通して」(N2): Thông qua (trung gian) hoặc suốt khoảng thời gian...'),
    (r'において|における', '「～において / ～における」(N2): Tại (địa điểm/lĩnh vực/thời điểm trang trọng).'),
    (r'にとって', '「～にとって」(N3): Đối với... (đánh giá từ lập trường/quan điểm).'),
    (r'に対して|にたいして', '「～に対して」(N3): Đối với... / Trái ngược với...'),
    (r'に関して|にかんして|に関する', '「～に関して」(N3): Liên quan đến vấn đề...'),
    (r'によって|による|により', '「～によって / ～により」(N3): Nhờ vào, bằng cách, do nguyên nhân hoặc tùy thuộc vào.'),
    (r'に比べ[てると]|にくらべ', '「～に比べて」(N3): So với...'),
    (r'だけでなく|のみならず|ばかりか', '「～だけでなく / ～のみならず」(N2): Không chỉ... mà còn...'),
    (r'どころか', '「～どころか」(N2): Đừng nói là A, ngay cả B cũng... / Trái ngược hoàn toàn.'),
    (r'はおろか', '「～はおろか」(N1): Đừng nói đến A (điều cơ bản), ngay cả B cũng...'),
    (r'さえ|すら', '「～さえ / ～すら」(N2): Ngay cả... cũng... (nhấn mạnh ví dụ cực đoan).'),
    (r'こそ', '「～こそ」(N2): Chính là... (nhấn mạnh chủ thể/lý do).'),
    (r'ばかりだ', '「Vる + ばかりだ」(N2): Càng ngày càng... (thường theo chiều hướng xấu).'),
    (r'一方だ|いっぽうだ', '「Vる + 一方だ」(N2): Cứ tiếp tục tiến triển theo một chiều hướng.'),
    (r'末に|すえに', '「～末に」(N2): Sau cùng thì... (kết quả sau quá trình dài vất vả).'),
    (r'あまり', '「～あまり」(N2): Vì quá... nên dẫn tới hành động/kết quả tiêu cực.'),
    (r'おかげで', '「～おかげで」(N3): Nhờ có... (kết quả tốt đẹp).'),
    (r'せいで', '「～せいで」(N3): Tại vì, do lỗi của... (kết quả xấu).'),
    (r'わりに', '「～わりに」(N3): Tuy... nhưng..., so với tiêu chuẩn thì...'),
    (r'ものの', '「～ものの」(N2): Tuy..., mặc dù... (nhưng thực tế khác kỳ vọng).'),
    (r'とはいえ', '「～とはいえ」(N1): Tuy nói là... nhưng thực tế thì...'),
    (r'ながら[も]?', '「～ながら（も）」(N2): Tuy... nhưng vẫn... / Vừa... vừa...'),
    (r'からといって', '「～からといって」(N2): Không phải cứ nói là... thì có nghĩa là...'),
    (r'というより', '「～というより」(N2): Nói là A thì đúng hơn là B.'),
    (r'にしろ|にせよ|にしても', '「～にしろ / ～にせよ」(N2): Cho dù là... đi nữa thì...'),
    (r'たところで', '「Vた + ところで」(N1): Cho dù có làm... đi nữa thì cũng vô ích/không thay đổi.'),
    (r'てたまらない|てならない|てしかたがない', '「～てたまらない / ～てならない」(N2): Vô cùng..., không chịu nổi...'),
    (r'きりだ|っきり', '「Vた + きり」(N2): Kể từ sau khi... thì giữ nguyên trạng thái đó.'),
    (r'っぱなし', '「Vます + っぱなし」(N2): Cứ để nguyên trạng thái đó mà không xử lý.'),
    (r'に限り|にかぎり|に限って', '「～に限り / ～に限って」(N2): Chỉ giới hạn trong... / Đúng vào lúc...'),
    (r'ものだ', '「～ものだ」(N2): Vốn dĩ là... / Hồi xưa thường... / Cảm thán.'),
    (r'ことだ', '「～ことだ」(N2): Nên..., điều cần thiết là... (lời khuyên).'),
    (r'ことになる|ことになった', '「～ことになる」(N3): Được quyết định là..., dẫn đến kết quả là...'),
    (r'ことにする|ことにした', '「～ことにする」(N3): Quyết định làm gì (chủ ý cá nhân).'),
    (r'ようになる|ようになった', '「～ようになる」(N3): Trở nên..., bắt đầu có khả năng/thói quen...'),
    (r'ようにする|よう心がける', '「～ようにする」(N3): Cố gắng duy trì/thực hiện...'),
    (r'ために|ため、', '「～ために」(N3): Để (mục đích) hoặc Vì (nguyên nhân khách quan).'),
    (r'ように', '「～ように」(N3): Để cho... (mục đích đi với động từ khả năng/phủ định).'),
    (r'てしまう|ちゃった|じゃった', '「～てしまう」(N3): Lỡ làm mất rồi / Hoàn tất trọn vẹn hành động.'),
    (r'ておく|といて', '「～ておく」(N3): Làm sẵn trước để chuẩn bị.'),
    (r'てくる|てきた|てきます', '「～てくる」(N3): Bắt đầu xuất hiện / Biến đổi dần từ trước đến nay.'),
    (r'ていく|ていった|ていきます', '「～ていく」(N3): Tiếp tục diễn tiến từ hiện tại về tương lai.'),
    (r'てみる|てみた', '「～てみる」(N4): Thử làm xem sao.'),
    (r'そうだ|そうに|そうな', '「～そうだ」(N3): Có vẻ như..., trông như sắp... (phỏng đoán qua vẻ ngoài).'),
    (r'ようだ|ように|ような|みたいだ', '「～ようだ / ～みたいだ」(N3): Hình như là..., giống như là...'),
    (r'らしい', '「～らしい」(N3): Nghe nói là... / Đúng chất...'),
    (r'はずだ|はずがない', '「～はずだ / ～はずがない」(N3): Chắc chắn là theo logic / Không thể nào có chuyện...'),
    (r'べきだ|べきではない|べき', '「～べきだ」(N3): Nên..., đáng lẽ phải... (nghĩa vụ/đạo lý).')
]

def build_specific_analysis(jp_sent, keyword=""):
    bullets = []

    # 1. Quét tất cả mẫu ngữ pháp N1-N3 khớp trong câu
    for pat, desc in PATTERNS:
        if re.search(pat, jp_sent):
            bullets.append("• " + desc)

    # 2. Phân tích cấu trúc mệnh đề & liên từ cụ thể của chính câu đó
    if "、" in jp_sent:
        parts = [p.strip() for p in jp_sent.split("、") if p.strip()]
        if len(parts) >= 2:
            c1 = parts[0]
            if re.search(r'(たら|れば|えば|けば|せば|てば|ねば|べば|めば|なら|と)$', c1):
                bullets.append(f"• Mệnh đề điều kiện 「{c1}、…」: Nêu giả định/điều kiện dẫn tới vế sau.")
            elif re.search(r'(が|けれど|けれども|のに|ても|でも)$', c1):
                bullets.append(f"• Mệnh đề tương phản 「{c1}、…」: Diễn tả sự đối lập hoặc kết quả trái dự đoán.")
            elif re.search(r'(ので|から|ため|につき)$', c1):
                bullets.append(f"• Mệnh đề nguyên nhân 「{c1}、…」: Giải thích lý do trực tiếp cho hành động/trạng thái vế sau.")
            elif re.search(r'(て|で|し|ながら)$', c1):
                bullets.append(f"• Mệnh đề nối tiếp/liệt kê 「{c1}、…」: Liên kết trình tự hành động hoặc nguyên nhân – kết quả.")

    # 3. Phân tích thể chia động từ / vị ngữ xuất hiện trong câu
    if re.search(r'(させられ|され|られ)', jp_sent):
        if "させられ" in jp_sent:
            bullets.append("• Thể sai khiến bị động (使役受身形): Bị bắt buộc/thúc đẩy phải làm gì.")
        else:
            bullets.append("• Thể bị động / khả năng (受身・可能形): Diễn tả trạng thái bị tác động hoặc khách quan.")
    elif re.search(r'(させて|させた|させる)', jp_sent):
        bullets.append("• Thể sai khiến (使役形): Cho phép hoặc tác động khiến đối tượng khác thực hiện hành động.")

    if re.search(r'(ている|ていた|ています|ていない|ていなかった)$', jp_sent.rstrip("。！？")):
        bullets.append("• Vị ngữ 「～ている / ～ていた」: Diễn tả trạng thái đang duy trì hoặc kết quả của hành động đã xảy ra.")
    elif re.search(r'(ない|なかった|ず|ぬ)$', jp_sent.rstrip("。！？")):
        bullets.append("• Vị ngữ thể phủ định: Nhấn mạnh sự không tồn tại hoặc không thực hiện hành động/trạng thái.")

    # 4. Phân tích cụm cố định (Collocation) gắn trực tiếp với từ khóa của câu
    if keyword:
        m_col = re.search(rf'([一-龥ぁ-んァ-ヴー]{{1,6}}[をがにでへとからまでより]?{re.escape(keyword)}[をがにでへとするしたしてな的な]?)', jp_sent)
        if m_col:
            col = m_col.group(1)
            if len(col) > len(keyword):
                bullets.append(f"• Cụm kết hợp (Collocation) trong câu: 「{col}」 — lưu ý trợ từ và từ loại đi liền với 「{keyword}」.")

    # Deduplicate và giữ tối đa 4 ý súc tích, đúng trọng tâm câu đó
    seen = set()
    uniq = []
    for b in bullets:
        if b not in seen:
            seen.add(b)
            uniq.append(b)
    if not uniq:
        uniq.append(f"• Cấu trúc câu đơn trực tiếp tập trung vào cách dùng từ 「{keyword or 'trọng tâm'}」 trong ngữ cảnh thực tế.")
    return "\n".join(uniq[:4])

for r in records:
    kw = r.get("target_word") or ""
    if not kw and "【" in r["question"] and "】" in r["question"]:
        m_kw = re.search(r'【(.*?)】', r["question"])
        if m_kw:
            kw = m_kw.group(1)

    if r["mondai"] == 4:
        ans_idx = (r.get("correct_option") or 1) - 1
        opts = r.get("options") or []
        sent = opts[ans_idx] if 0 <= ans_idx < len(opts) else ""
    elif r["mondai"] == 2:
        ans_idx = (r.get("correct_option") or 1) - 1
        opts = r.get("options") or []
        kw = opts[ans_idx] if 0 <= ans_idx < len(opts) else ""
        sent = re.sub(r'[（(]\s*[）)]', kw, r["question"])
    else:
        sent = r["question"].replace("【", "").replace("】", "")

    r["grammar_analysis"] = build_specific_analysis(sent, kw)

with open("vocab_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(records, f, ensure_ascii=False, indent=2)

# In thử 5 câu đầu tiên để kiểm tra độ chi tiết
for sample in records[:5]:
    print(f"[ID {sample['id']}] {sample['question']}")
    print(sample["grammar_analysis"])
    print("-" * 50)

def esc(v):
    return "'" + str(v or "").replace("'", "''") + "'"

sql = [
    f"UPDATE vocab_n1_quiz SET grammar_analysis={esc(r['grammar_analysis'])} WHERE id={r['id']};"
    for r in records
]
with open("update_grammar_only.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql))
print("DA COPY SQL PHAN TICH NGU PHAP MOI VAO CLIPBOARD!")