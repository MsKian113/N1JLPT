import pymupdf, re, json

doc = pymupdf.open("Ngu_phap_N1_Minh_Dokkai.pdf")

GROUPS = {
    1: "Thời điểm – Liên tiếp – Bối cảnh",
    2: "Không chỉ... mà còn – Song song – Kết hợp",
    3: "Nêu ví dụ cực đoan – Nhấn mạnh – Liệt kê",
    4: "Giới hạn – Đặc trưng – Tư cách – Chủ đề",
    5: "Căn cứ – Tiêu chuẩn – Phạm vi – Liên quan",
    6: "Nguyên nhân – Lý do – Mục đích",
    7: "Điều kiện – Giả định",
    8: "Nghịch tiếp – Nhượng bộ",
    9: "Bất chấp – Gác lại – Đối lập",
    10: "Dáng vẻ – Trạng thái – Khuynh hướng",
    11: "Cảm xúc mạnh – Mức độ cực điểm – Tất yếu",
    12: "Đánh giá – Phán đoán – Không cần thiết",
    13: "Cấm đoán – Kết cục – Biểu hiện văn viết đặc biệt"
}

def read_pages(s, e):
    out = []
    for p in range(s, e):
        for b in doc[p].get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(sp["text"] for sp in l["spans"] if sp["size"] >= 7.5).strip()
                if t and "Ngữ pháp N1" not in t and t != "Minh Dokkai" and not t.isdigit():
                    out.append(t)
    return "\n".join(out)

p1 = read_pages(4, 145)
pats = list(re.finditer(r'(?m)^(\d{3})\s+([^\n]+)$', p1))
pats = [m for m in pats if 1 <= int(m.group(1)) <= 130]
grammar = []

for i, m in enumerate(pats):
    cid = int(m.group(1))
    nxt = pats[i+1].start() if i+1 < len(pats) else len(p1)
    qm = re.search(r'BÀI KIỂM TRA SỐ \d+', p1[m.end():nxt])
    end = m.end() + qm.start() if qm else nxt
    blk = p1[m.end():end].strip()

    def get_sec(k, stops):
        st = "|".join(re.escape(x) for x in stops)
        r = re.search(rf'{re.escape(k)}\s*(.*?)(?=(?:{st})|$)', blk, re.DOTALL)
        return r.group(1).strip() if r else ""

    lbs = ["Nghĩa:", "CỐT LÕI", "■ Cấu trúc", "■ Giải thích", "■ Ví dụ", "■ Đối chiếu", "■ Lưu ý"]
    exs = []
    for part in re.split(r'(?=[①②③④⑤])', get_sec("■ Ví dụ", lbs[5:])):
        ls = [x.strip() for x in part.strip().split('\n') if x.strip()]
        if ls:
            exs.append({"jp": ls[0], "vi": " ".join(ls[1:]).lstrip("→ ")})

    gid = (cid - 1) // 10 + 1
    grammar.append({
        "id": cid, "group_id": gid, "group_name": GROUPS[gid],
        "pattern": m.group(2).strip(), "meaning": get_sec("Nghĩa:", lbs[1:]),
        "core": get_sec("CỐT LÕI", lbs[2:]), "structure": get_sec("■ Cấu trúc", lbs[3:]),
        "explanation": get_sec("■ Giải thích", lbs[4:]), "examples": exs,
        "comparison": get_sec("■ Đối chiếu với ngữ pháp đã học", lbs[6:]),
        "notes": get_sec("■ Lưu ý khi sử dụng", [])
    })

with open("grammar_n1.json", "w", encoding="utf-8") as f:
    json.dump(grammar, f, ensure_ascii=False, indent=2)

qblks = list(re.finditer(r'(?m)^BÀI KIỂM TRA SỐ (\d+)$', p1))
quizzes = []
for i, qb in enumerate(qblks):
    gid = int(qb.group(1))
    chk = p1[qb.end(): qblks[i+1].start() if i+1 < len(qblks) else len(p1)]
    asp = re.search(r'ĐÁP ÁN & GIẢI THÍCH\s*[–-]\s*BÀI KIỂM TRA SỐ \d+', chk)
    if not asp:
        continue
    qp, ap = chk[:asp.start()], chk[asp.end():]
    adict = {}
    ams = list(re.finditer(r'(?m)^Câu (\d+)\.\s*Đáp án (\d+):', ap))
    for j, am in enumerate(ams):
        qn, co = int(am.group(1)), int(am.group(2))
        det = ap[am.end(): ams[j+1].start() if j+1 < len(ams) else len(ap)].strip()
        esp = re.search(r'Giải thích:\s*(.*)', det, re.DOTALL)
        be = [x.strip() for x in (det[:esp.start()] if esp else det).split('\n') if x.strip()]
        adict[qn] = {
            "c": co, "s": be[0] if be else "",
            "t": " ".join(be[1:]).lstrip("→ "),
            "e": esp.group(1).strip() if esp else ""
        }
    qc = re.sub(r'^.*?一つ選びなさい。\s*|Điểm của bạn:.*', '', qp, flags=re.DOTALL).strip()
    # Tách theo đúng 10 câu hỏi dựa vào giải thích câu hoàn chỉnh trong adict
    lines = [x.strip() for x in qc.split('\n') if x.strip()]
    joined = " ".join(lines)
    # Tách từng câu theo số thứ tự 1 -> 10 xuất hiện tuần tự
    pos = 0
    raw_qs = {}
    for qn in range(1, 11):
        pat_cur = rf'(?:^|\s){qn}\s+(?![・\d])'
        m_cur = re.search(pat_cur, joined[pos:])
        if not m_cur:
            continue
        s_idx = pos + m_cur.end()
        if qn < 10:
            m_nxt = re.search(rf'\s{qn+1}\s+(?![・\d])', joined[s_idx:])
            e_idx = s_idx + m_nxt.start() if m_nxt else len(joined)
        else:
            e_idx = len(joined)
        raw_qs[qn] = joined[s_idx:e_idx].strip()
        pos = e_idx

    for qn in range(1, 11):
        flat = raw_qs.get(qn, "")
        om = re.search(r'1\s+(.+?)\s+2\s+(.+?)\s+3\s+(.+?)\s+4\s+(.+)$', flat)
        opts = [om.group(x).strip() for x in range(1, 5)] if om else []
        qt = flat[:om.start()].strip() if om else flat
        inf = adict.get(qn, {})
        quizzes.append({
            "id": (gid-1)*10 + qn, "group_id": gid, "question_number": qn,
            "question": qt, "options": opts, "correct_option": inf.get("c", 1),
            "completed_sentence": inf.get("s", ""), "translation": inf.get("t", ""),
            "explanation": inf.get("e", "")
        })

with open("grammar_n1_quiz.json", "w", encoding="utf-8") as f:
    json.dump(quizzes, f, ensure_ascii=False, indent=2)

p2 = read_pages(146, len(doc))
rblks = list(re.finditer(r'(?m)^BÀI ĐỌC (\d+)$', p2))
readings = []
for i, rb in enumerate(rblks):
    rid = int(rb.group(1))
    chk = p2[rb.end(): rblks[i+1].start() if i+1 < len(rblks) else len(p2)]
    am = re.search(r'ĐÁP ÁN & GIẢI THÍCH\s*[–-]\s*BÀI ĐỌC \d+', chk)
    if not am:
        continue
    qs, asec = chk[:am.start()], chk[am.end():]
    tm = re.search(r'Tiêu đề:\s*(.+)', asec)
    body = re.sub(r'^.*?一つ選びなさい。\s*', '', qs, flags=re.DOTALL).strip()
    os_m = re.search(r'(?m)^1\s+\S+', body)
    pas = body[:os_m.start()].strip() if os_m else body
    ql = body[os_m.start():].strip() if os_m else ""
    qm = re.search(r'Đáp án nhanh:\s*(.+)', asec)
    qa = dict(re.findall(r'(\d)\s*[–-]\s*(\d)', qm.group(1))) if qm else {}
    exm = re.search(r'■ Giải thích từng chỗ trống\s*(.*)', asec, re.DOTALL)
    ex_it = re.split(r'(?m)^(\d)\s+Đáp án \d+:\s*(.+)$', exm.group(1) if exm else "")
    emap = {int(ex_it[x]): (ex_it[x+1].strip(), ex_it[x+2].strip()) for x in range(1, len(ex_it), 3)}
    oms = list(re.finditer(r'(?m)^1\s+(.+?)\s+2\s+(.+?)(?:\n|\s+)3\s+(.+?)\s+4\s+(.+)$', ql))
    q_arr = []
    for s in range(1, 6):
        opts = [oms[s-1].group(x).strip() for x in range(1, 5)] if s-1 < len(oms) else []
        q_arr.append({
            "slot": s, "options": opts, "correct_option": int(qa.get(str(s), 1)),
            "answer_text": emap.get(s, ("", ""))[0], "explanation": emap.get(s, ("", ""))[1]
        })
    sm = re.search(r'■ Dịch nghĩa từng câu.*?\n(.*?)■ Giải thích từng chỗ trống', asec, re.DOTALL)
    sents = []
    if sm:
        for sp in re.split(r'(?=\(\d+\))', sm.group(1)):
            sl = [x.strip() for x in sp.strip().split('\n') if x.strip()]
            if sl:
                sents.append({"jp": sl[0], "vi": " ".join(sl[1:]).lstrip("→ ")})
    readings.append({
        "id": rid, "title": tm.group(1).strip() if tm else f"Bài đọc {rid}",
        "passage": pas, "questions": q_arr, "sentences": sents
    })

with open("grammar_n1_reading.json", "w", encoding="utf-8") as f:
    json.dump(readings, f, ensure_ascii=False, indent=2)

print(f"CHUAN: {len(grammar)} ngu phap, {len(quizzes)} cau trac nghiem, {len(readings)} bai doc")