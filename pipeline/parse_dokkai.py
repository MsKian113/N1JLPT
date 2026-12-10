#!/usr/bin/env python3
"""
Parse 3 Reading Comprehension (読解) PDFs into unified, compact DokkaiPassage JSON files:
1. docs/source_pdfs/N2/Giải mã trọn bộ N2 shinkanzen ( Đào Duy Lập ).pdf -> data/dokkai_n2.json
   - Unwraps narrow PDF table columns in KHỐI 4 into clean horizontal option breakdowns
   - Extracts KHỐI 3 (structure) & KHỐI 5 (strategy) cleanly
   - Extracts KHỐI 6 (vocab/grammar table) into interactive highlights (red=vocab, blue=grammar)
   - Extracts KHỐI 7 (30-second tip)
2. docs/source_pdfs/N1/ĐỌC HIỂU N1 TETTEI (ĐÀO DUY LẬP).pdf -> data/dokkai_n1_tettei.json
3. docs/source_pdfs/N1/tong-hop-doc-hieu-N1( Đáp án+gảii thích ).pdf -> data/dokkai_n1_tonghop.json
   - Auto-highlights key JLPT discourse/grammar signals (blue underline) & teacher-noted phrases
"""

import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent

# Core JLPT N1/N2 discourse & grammar markers for interactive blue underline
DISCOURSE_SIGNALS = [
    ("それだけではない", "không chỉ có thế", "Hạ cấp ý trước xuống ý phụ — ý chính nằm ngay phía sau"),
    ("それに対して", "trái lại / đối lập với đó", "Mốc xoay đối lập (対比) giữa hai vế A và B"),
    ("それに対し", "trái lại / đối lập với đó", "Mốc xoay đối lập (対比) giữa hai vế A và B"),
    ("にもかかわらず", "mặc dù / bất chấp", "Ngữ pháp nghịch tiếp mạnh — trọng tâm nằm ở vế sau"),
    ("にほかならない", "không gì khác chính là", "Ngữ pháp khẳng định mạnh (chủ trương của tác giả)"),
    ("ざるを得ない", "đành phải / không thể không", "Ngữ pháp N2/N1: bắt buộc phải làm dù không muốn"),
    ("とは限らない", "chưa chắc đã / không hẳn là", "Ngữ pháp phủ định từng phần — hay dùng để bác bỏ định kiến"),
    ("わけではない", "không hẳn là / không có nghĩa là", "Ngữ pháp phủ định nhẹ — bẫy hay gặp ở câu hỏi ý tác giả"),
    ("わけにはいかない", "không thể (vì lý do xã hội/đạo đức)", "Ngữ pháp N2/N1 chỉ sự không thể làm"),
    ("にすぎない", "chỉ là ~ mà thôi", "Ngữ pháp hạ thấp mức độ — chỉ ra ý phụ / giới hạn"),
    ("に違いない", "chắc chắn là", "Ngữ pháp suy đoán chắc chắn của tác giả"),
    ("だからこそ", "chính vì vậy mà", "Nhấn mạnh nguyên nhân cốt lõi dẫn đến kết luận"),
    ("どころか", "chẳng những không ~ mà còn", "Nhấn mạnh mức độ trái ngược hoàn toàn"),
    ("したがって", "do đó / vì vậy", "Từ nối dẫn tới kết luận logic"),
    ("その結果", "kết quả là", "Từ nối dẫn tới kết quả / kết luận quan trọng"),
    ("すなわち", "tức là / nói cách khác", "Từ nối giải thích lại — vế sau diễn giải rõ vế trước"),
    ("要するに", "tóm lại là", "Dấu hiệu câu chốt ý chính toàn bài"),
    ("つまり", "tức là / nói tóm lại", "Dấu hiệu câu tóm tắt ý chính của tác giả"),
    ("なぜなら", "bởi vì", "Báo hiệu câu giải thích lý do cho luận điểm ngay trước đó"),
    ("ところが", "thế nhưng / tuy nhiên", "Bẻ hướng bất ngờ — chú ý nội dung phía sau"),
    ("もっとも", "tuy nhiên / dẫu vậy (bổ sung ngoại lệ)", "Nêu điều kiện ngoại lệ sau khi khẳng định"),
    ("とはいえ", "tuy nói vậy nhưng", "Nhượng bộ vế trước, nhấn mạnh vế sau"),
    ("ただし", "tuy nhiên (điều kiện kèm theo)", "Lưu ý điều kiện hạn chế / ngoại lệ"),
    ("むしろ", "đúng hơn là / thà ~ còn hơn", "Thể hiện sự lựa chọn/đánh giá nghiêng về vế sau"),
    ("かえって", "ngược lại / trái lại còn", "Kết quả đi ngược lại với kỳ vọng ban đầu"),
    ("しかし", "tuy nhiên / nhưng", "Mốc bẻ hướng cực quan trọng — ý tác giả thường nằm sau しかし"),
    ("だが", "nhưng / tuy vậy", "Mốc bẻ hướng sang phe đối lập / ý chính"),
    ("一方", "mặt khác / trong khi đó", "Mốc so sánh 2 mặt đối lập (cực A vs cực B)"),
    ("いわゆる", "cái gọi là", "Báo hiệu sắp giải thích/định nghĩa thuật ngữ"),
    ("をめぐって", "xoay quanh vấn đề", "Ngữ pháp N2/N1 chỉ chủ đề tranh luận"),
    ("にとって", "đối với (lập trường)", "Xác định góc nhìn/chủ thể được đề cập"),
    ("に対して", "đối với / trái với", "Chỉ đối tượng hoặc sự đối lập"),
]


def clean_text(s: str) -> str:
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def unwrap_lines(s: str) -> str:
    """Join hard-wrapped PDF lines into clean horizontal prose while preserving intentional paragraphs."""
    lines = [ln.strip() for ln in s.splitlines()]
    out = []
    buf = []
    for ln in lines:
        if not ln:
            if buf:
                out.append(" ".join(buf))
                buf = []
            continue
        # Start new line on explicit markers/bullets/section labels
        if re.match(r"^(?:【|✅|❌|※|●|•|・|Cách làm:|Căn cứ:|Giải thích:|Đáp án|CT-\d+|◦|Mục\b|B[1-6]\b)", ln):
            if buf:
                out.append(" ".join(buf))
                buf = []
            buf.append(ln)
        else:
            if buf and re.search(r"[\u3040-\u30ff\u4e00-\u9fff]$", buf[-1]) and re.match(r"^[\u3040-\u30ff\u4e00-\u9fff「」『』、。]", ln):
                buf[-1] = buf[-1] + ln
            else:
                buf.append(ln)
    if buf:
        out.append(" ".join(buf))
    return "\n".join(out).strip()


def strip_shinkanzen_headers(txt: str) -> str:
    lines = []
    for ln in txt.splitlines():
        s = ln.strip()
        if s.startswith("匠 Thợ Dạy Tiếng Nhật — GIẢI MÃ N2") or re.match(r"^Thợ Dạy Tiếng Nhật\s*●\s*Trang\s*\d+", s):
            continue
        lines.append(ln)
    return "\n".join(lines)


def classify_category(title: str, passage: str, q_count: int) -> str:
    t = title.lower()
    if any(k in t for k in ["thông tin", "tìm kiếm", "情報", "tờ rơi", "thông báo", "bảng"]):
        return "info"
    if any(k in t for k in ["so sánh", "tổng hợp", "統合", "a và b", "hai bài", "【a】"]) or "【A】" in passage:
        return "comparison"
    if any(k in t for k in ["trường văn", "長文", "đọc dài", "chủ trương", "tiểu thuyết"]):
        return "long"
    if any(k in t for k in ["trung văn", "中文", "đọc vừa"]):
        return "medium"
    if len(passage) > 950 or q_count >= 3:
        return "long"
    if len(passage) > 450 or q_count == 2:
        return "medium"
    return "short"


def format_shinkanzen_k4(k4_text: str) -> str:
    """
    Convert narrow 5-column PDF table text in Shinkanzen KHỐI 4 into 4 crisp horizontal lines:
    1 ✅ ĐÚNG — ...
    2 ❌ SAI [B1 ĐẢO CỰC] — ...
    plus any trailing teacher commentary.
    """
    # Remove table header
    body = re.sub(r"^#\s*\nPhán quyết.*?別冊 nói gì\s*\n", "", k4_text.strip(), flags=re.S)
    # Split on option rows: a standalone digit 1..4 followed by ✅ ĐÚNG or ❌ SAI
    parts = re.split(r"(?=(?:^|\n)\s*[1-4]\s*\n\s*(?:✅\s*ĐÚNG|❌\s*SAI))", body)
    formatted_rows = []
    trailing_note = ""

    for part in parts:
        p = part.strip()
        if not p:
            continue
        m = re.match(r"^([1-4])\s*\n\s*(✅\s*ĐÚNG|❌\s*SAI)\s*\n?(.*)$", p, re.S)
        if not m:
            # Might be leading text
            txt = unwrap_lines(p)
            if txt and len(txt) > 5:
                formatted_rows.append(txt)
            continue

        opt_num = m.group(1)
        verdict = re.sub(r"\s+", " ", m.group(2))
        rest = m.group(3).strip()

        # Check if there is a trailing teacher paragraph after the last 「...」 quote of option 4
        if opt_num == "4":
            m_tail = re.search(r"(」\s*\n)(Đáp án|Lưu ý|Bẫy|Chú ý|Điểm|Tóm lại|Mẹo|Nhận xét|★)(.*)$", rest, re.S)
            if m_tail:
                trailing_note = unwrap_lines(m_tail.group(2) + m_tail.group(3))
                rest = rest[:m_tail.start() + 1].strip()

        # Separate 別冊 quote 「...」 at end if present
        bessatsu = ""
        m_bes = re.search(r"(「[^」]+」)\s*$", rest)
        if m_bes:
            bessatsu = re.sub(r"\s+", "", m_bes.group(1))
            rest = rest[:m_bes.start()].strip()

        # Detect trap code B1..B6
        trap = ""
        m_trap = re.search(r"(B[1-6](?:\s*\+\s*B[1-6])?(?:\s+[A-ZÀ-ỸĐ][A-ZÀ-ỸĐ\s/]+)?)", rest)
        if m_trap:
            trap = re.sub(r"\s+", " ", m_trap.group(1)).strip()
            rest = (rest[:m_trap.start()] + " " + rest[m_trap.end():]).strip()

        reason = unwrap_lines(rest)
        reason = re.sub(r"\s*—\s*$", "", reason).strip()

        trap_badge = f" [{trap}]" if trap else ""
        line = f"({opt_num}) {verdict}{trap_badge}: {reason}"
        if bessatsu and bessatsu not in line and "正解" not in bessatsu:
            line += f" (Sách: {bessatsu})"
        formatted_rows.append(line)

    if trailing_note:
        formatted_rows.append(f"💡 Lưu ý thầy cô: {trailing_note}")

    return "\n".join(formatted_rows)


def parse_shinkanzen_k6_highlights(k6_text: str, passage_text: str) -> list[dict]:
    """Extract KHỐI 6 vocabulary & grammar table rows into interactive highlight items."""
    # Remove repeated table headers
    cleaned = re.sub(r"Tiếng Nhật\s*\nĐọc\s*\nNghĩa\s*\nVai trò trong bài\s*\n?", "", k6_text)
    lines = [ln.strip() for ln in cleaned.splitlines() if ln.strip()]
    if not lines:
        return []

    # Group rows: each row starts with a Japanese term (contains kana/kanji/〜 and NOT Vietnamese diacritics)
    is_jp_term = lambda s: (
        bool(re.search(r"[\u3040-\u30ff\u4e00-\u9fff〜]", s))
        and not bool(re.search(r"[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]", s))
        and len(s) <= 28
    )
    is_reading = lambda s: s == "—" or bool(re.match(r"^[\u3040-\u309f\u30a0-\u30ff・\s／/()（）〜ー]+$", s))

    highlights = []
    seen_terms = set()
    i = 0
    while i < len(lines):
        ln = lines[i]
        if is_jp_term(ln):
            term_raw = ln
            # Next line should be reading (kana or —)
            reading = ""
            j = i + 1
            if j < len(lines) and is_reading(lines[j]):
                reading = "" if lines[j] == "—" else lines[j]
                j += 1
            # Collect meaning/role lines until next JP term
            desc_lines = []
            while j < len(lines):
                if is_jp_term(lines[j]) and (j + 1 < len(lines) and is_reading(lines[j + 1])):
                    break
                desc_lines.append(lines[j])
                j += 1

            meaning_full = " — ".join(
                p for p in [d for d in desc_lines if d != "—"]
            )
            # Strip leading 〜 for matching in passage
            match_term = term_raw.lstrip("〜～~").strip()
            is_grammar = (
                term_raw.startswith(("〜", "～", "~"))
                or any(k in meaning_full.lower() for k in ["trục xoay", "kết luận", "hạ cấp", "báo hiệu", "bẻ hướng", "ngữ pháp", "đối lập", "đối chiếu"])
                or match_term in [s[0] for s in DISCOURSE_SIGNALS]
            )

            # Only keep terms that actually appear in the passage (or match via base form)
            if match_term and len(match_term) >= 2 and match_term in passage_text and match_term not in seen_terms:
                seen_terms.add(match_term)
                highlights.append({
                    "term": match_term,
                    "reading": reading,
                    "meaning": meaning_full or term_raw,
                    "kind": "grammar" if is_grammar else "vocab",
                })
            i = j
        else:
            i += 1
    return highlights


def extract_auto_highlights(passage_text: str, explanations: list[str]) -> list[dict]:
    """
    For passages without a KHỐI 6 table (Tettei N1, Tong Hop N1), auto-extract:
    1. Core JLPT discourse & grammar signals present in the passage (blue underline)
    2. Teacher-noted target phrases quoted in 「...」 in explanations (red/note underline)
    """
    highlights = []
    seen = set()

    # 1. Discourse/grammar signals
    for term, meaning, note in DISCOURSE_SIGNALS:
        if term in passage_text and term not in seen:
            seen.add(term)
            highlights.append({
                "term": term,
                "reading": "",
                "meaning": f"{meaning} · {note}",
                "kind": "grammar",
            })

    # 2. Teacher-highlighted phrases from Cách làm / Gợi ý giải
    joined_expl = "\n".join(explanations)
    for m in re.finditer(r"「([^」]{2,18})」\s*(?:[\(（]([^\)）]{2,45})[\)）])?", joined_expl):
        phrase = m.group(1).strip()
        gloss = (m.group(2) or "").strip()
        if phrase in passage_text and phrase not in seen:
            # Skip single-kanji or pure punctuation
            if len(phrase) >= 2 and re.search(r"[\u3040-\u30ff\u4e00-\u9fff]", phrase):
                seen.add(phrase)
                highlights.append({
                    "term": phrase,
                    "reading": "",
                    "meaning": gloss if gloss else "Cụm từ khóa / căn cứ thầy cô chú ý trong hướng dẫn giải",
                    "kind": "note",
                })
        if len(highlights) >= 14:
            break

    return highlights


def parse_shinkanzen_n2():
    """Parse Giải mã trọn bộ N2 shinkanzen ( Đào Duy Lập ).pdf"""
    pdf_files = list((ROOT / "docs/source_pdfs/N2").glob("*shinkanzen*.pdf"))
    doc = pymupdf.open(pdf_files[0])

    full_text = "\n".join(strip_shinkanzen_headers(p.get_text("text")) for p in doc)

    unit_pattern = re.compile(r"(?=^│\s*\d+\.\s+)", re.M)
    chunks = unit_pattern.split(full_text)

    passages = []
    pid = 0

    for chunk in chunks:
        if "KHỐI 1" not in chunk or "KHỐI 4" not in chunk:
            continue

        first_line = chunk.splitlines()[0].strip()
        title = re.sub(r"^│\s*\d+\.\s*", "", first_line).strip()
        if any(skip in title.upper() for skip in ["NGUYÊN LÝ", "TỔNG KẾT", "PHỤ LỤC"]):
            continue

        m_k1 = re.search(r"KHỐI 1[^\n]*\n(.*?)(?=印\s*KHỐI 2|KHỐI 2\s*—)", chunk, re.S)
        if not m_k1:
            continue
        k1 = m_k1.group(1).strip()

        # KHỐI 2a (Translation)
        translation = ""
        m_k2 = re.search(r"2a\.\s*Dịch sát cấu trúc\s*\n(.*?)(?=2b\.|印\s*KHỐI 3|KHỐI 3\s*—)", chunk, re.S)
        if m_k2:
            translation = unwrap_lines(m_k2.group(1))
        else:
            m_k2_alt = re.search(r"KHỐI 2[^\n]*\n(.*?)(?=印\s*KHỐI 3|KHỐI 3\s*—)", chunk, re.S)
            if m_k2_alt:
                translation = unwrap_lines(m_k2_alt.group(1))

        # KHỐI 3 (Structure / discourse analysis) & KHỐI 5 (Strategy) — unwrapped cleanly!
        analysis_parts = []
        m_k3 = re.search(r"KHỐI 3[^\n]*\n(.*?)(?=印\s*KHỐI 4|KHỐI 4\s*—)", chunk, re.S)
        if m_k3:
            k3_clean = unwrap_lines(m_k3.group(1))
            if k3_clean:
                analysis_parts.append("【PHÂN TÍCH CẤU TRÚC & MỐC LIÊN KẾT】\n" + k3_clean)
        m_k5 = re.search(r"KHỐI 5[^\n]*\n(.*?)(?=印\s*KHỐI 6|KHỐI 6\s*—|印\s*KHỐI 7|KHỐI 7\s*—|$)", chunk, re.S)
        if m_k5:
            k5_clean = unwrap_lines(m_k5.group(1))
            if k5_clean:
                analysis_parts.append("【CHIẾN THUẬT & CÔNG THỨC GIẢI】\n" + k5_clean)
        analysis = "\n\n".join(analysis_parts)

        # KHỐI 4 (Answers & Explanations — formatted horizontally!)
        k4_blocks = re.findall(r"KHỐI 4[^\n]*\n(.*?)(?=印\s*KHỐI [567]|KHỐI [567]\s*—|印\s*KHỐI 4|$)", chunk, re.S)

        # KHỐI 6 (Vocab & Grammar table)
        m_k6 = re.search(r"KHỐI 6[^\n]*\n(.*?)(?=印\s*KHỐI 7|KHỐI 7\s*—|│\s*\d+\.|$)", chunk, re.S)
        k6_raw = m_k6.group(1) if m_k6 else ""

        # KHỐI 7 (30-second tip)
        tip = ""
        m_k7 = re.search(r"KHỐI 7[^\n]*\n(.*?)(?=│\s*\d+\.|$)", chunk, re.S)
        if m_k7:
            tip = unwrap_lines(m_k7.group(1))

        q_split = re.split(r"(?=(?:^|\n)\s*(?:問い|問\s*[1-9１-９]|【問))", k1)
        if len(q_split) < 2:
            continue

        passage_text = clean_text(q_split[0])
        if len(passage_text) < 40:
            continue

        questions = []
        for qi, q_raw in enumerate(q_split[1:]):
            q_raw = q_raw.strip()
            q_lines = [l.strip() for l in q_raw.splitlines() if l.strip()]
            q_prompt_lines = []
            opts = {}
            cur_o = None
            for ln in q_lines:
                m_o1 = re.match(r"^([1-4])[.．、]?$", ln)
                m_o2 = re.match(r"^([1-4])[.．、\s]\s*(.+)$", ln)
                if m_o1 and (cur_o is None and m_o1.group(1) == "1" or cur_o is not None and int(m_o1.group(1)) == cur_o + 1):
                    cur_o = int(m_o1.group(1))
                    opts[cur_o] = []
                elif m_o2 and (cur_o is None and m_o2.group(1) == "1" or cur_o is not None and int(m_o2.group(1)) == cur_o + 1):
                    cur_o = int(m_o2.group(1))
                    opts[cur_o] = [m_o2.group(2).strip()]
                elif cur_o is not None:
                    opts[cur_o].append(ln)
                else:
                    q_prompt_lines.append(ln)

            if len(opts) != 4:
                continue

            q_prompt = clean_text(" ".join(q_prompt_lines))
            q_options = [clean_text("".join(opts[i])) for i in range(1, 5)]

            k4_text = k4_blocks[qi] if qi < len(k4_blocks) else (k4_blocks[0] if k4_blocks else "")
            correct_opt = None
            m_ans = re.search(r"(?:^|\n)\s*([1-4])\s*\n\s*✅\s*ĐÚNG", k4_text)
            if not m_ans:
                m_ans = re.search(r"「\s*([1-4])\s*[：:]\s*正解", k4_text)
            if not m_ans:
                m_ans = re.search(r"([1-4])\s+✅\s*ĐÚNG", k4_text)
            if m_ans:
                correct_opt = int(m_ans.group(1))

            if correct_opt is None:
                continue

            expl_clean = format_shinkanzen_k4(k4_text)

            questions.append({
                "q_num": qi + 1,
                "question": q_prompt,
                "options": q_options,
                "correct_option": correct_opt,
                "explanation": expl_clean,
            })

        if not questions:
            continue

        # Combine KHỐI 6 highlights + discourse signals
        highlights = parse_shinkanzen_k6_highlights(k6_raw, passage_text)
        seen_t = {h["term"] for h in highlights}
        for h in extract_auto_highlights(passage_text, []):
            if h["term"] not in seen_t:
                seen_t.add(h["term"])
                highlights.append(h)

        pid += 1
        passages.append({
            "id": 2000 + pid,
            "level": "N2",
            "category": classify_category(title, passage_text, len(questions)),
            "source": "Shinkanzen N2 読解",
            "title": title,
            "passage": passage_text,
            "translation": translation,
            "analysis": analysis,
            "tip": tip,
            "highlights": highlights,
            "questions": questions,
        })

    print(f"Shinkanzen N2 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} qs, avg highlights={sum(len(p['highlights']) for p in passages)/max(1,len(passages)):.1f}")
    (ROOT / "data/dokkai_n2.json").write_text(json.dumps(passages, ensure_ascii=False, indent=2), encoding="utf-8")
    return passages


def parse_tettei_n1():
    """Parse ĐỌC HIỂU N1 TETTEI (ĐÀO DUY LẬP).pdf"""
    pdf_files = list((ROOT / "docs/source_pdfs/N1").glob("*TETTEI*.pdf"))
    doc = pymupdf.open(pdf_files[0])

    clean_pages = []
    for p in doc:
        lines = []
        for ln in p.get_text("text").splitlines():
            s = ln.strip()
            if s.startswith("徹底トレーニング N1 読解") or re.match(r"^Trang\s+\d+$", s):
                continue
            lines.append(ln)
        clean_pages.append("\n".join(lines))
    full_text = "\n".join(clean_pages)

    header_re = re.compile(r"(?=^\s*(?:練習問題|復習問題|例題|実戦問題|問題)\s*\d+[^\n]*$)", re.M)
    chunks = header_re.split(full_text)

    passages = []
    pid = 0

    for chunk in chunks:
        if "✔ Đáp án:" not in chunk and "Đáp án:" not in chunk:
            continue
        lines = [l.strip() for l in chunk.splitlines() if l.strip()]
        if not lines:
            continue
        title = lines[0]
        if len(title) > 120 or "..." in title:
            continue

        body = "\n".join(lines[1:])
        if "bị mất/nhòe trong bản scan" in body:
            continue

        q_split = re.split(r"(?=(?:^|\n)(?:問\s*[1-9１-９]?\s|【問))", body)
        if len(q_split) < 2:
            continue

        pre_text = q_split[0].strip()
        if "\nDịch:" in pre_text or pre_text.startswith("Dịch:"):
            parts = re.split(r"(?:^|\n)Dịch:\s*", pre_text, maxsplit=1)
            jp_passage = clean_text(parts[0])
            vi_trans = unwrap_lines(parts[1]) if len(parts) > 1 else ""
        else:
            jp_passage = clean_text(pre_text)
            vi_trans = ""

        if len(jp_passage) < 40:
            continue

        questions = []
        for qi, q_raw in enumerate(q_split[1:]):
            m_ans = re.search(r"✔\s*Đáp án:\s*([1-4])", q_raw)
            if not m_ans:
                continue
            correct_opt = int(m_ans.group(1))

            after_ans = q_raw[m_ans.end():].strip()
            m_expl = re.search(r"(?:Gợi ý giải|Giải thích|Phân tích)[:：]\s*(.*)", after_ans, re.S)
            expl = unwrap_lines(m_expl.group(1)) if m_expl else unwrap_lines(after_ans)

            before_ans = q_raw[:m_ans.start()].strip()
            q_lines = [l.strip() for l in before_ans.splitlines() if l.strip()]

            q_prompt_lines = []
            opts = {}
            cur_o = None
            for ln in q_lines:
                m_o = re.match(r"^([1-4])\s+(.+)$", ln)
                if m_o and (cur_o is None and m_o.group(1) == "1" or cur_o is not None and int(m_o.group(1)) == cur_o + 1):
                    cur_o = int(m_o.group(1))
                    opts[cur_o] = [m_o.group(2).strip()]
                elif cur_o is not None:
                    if re.search(r"[\u3040-\u30ff\u4e00-\u9fff]", ln):
                        opts[cur_o].append(ln)
                else:
                    if not ln.startswith("Câu hỏi:"):
                        q_prompt_lines.append(ln)

            if len(opts) != 4:
                continue

            questions.append({
                "q_num": qi + 1,
                "question": clean_text(" ".join(q_prompt_lines)),
                "options": [clean_text(" ".join(opts[i])) for i in range(1, 5)],
                "correct_option": correct_opt,
                "explanation": expl,
            })

        if not questions:
            continue

        highlights = extract_auto_highlights(jp_passage, [q["explanation"] for q in questions])

        pid += 1
        passages.append({
            "id": 1000 + pid,
            "level": "N1",
            "category": classify_category(title, jp_passage, len(questions)),
            "source": "Tettei Training N1 読解",
            "title": title,
            "passage": jp_passage,
            "translation": vi_trans,
            "highlights": highlights,
            "questions": questions,
        })

    print(f"Tettei N1 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} qs, avg highlights={sum(len(p['highlights']) for p in passages)/max(1,len(passages)):.1f}")
    (ROOT / "data/dokkai_n1_tettei.json").write_text(json.dumps(passages, ensure_ascii=False, indent=2), encoding="utf-8")
    return passages


def parse_tonghop_n1():
    """Parse tong-hop-doc-hieu-N1( Đáp án+gảii thích ).pdf"""
    pdf_files = list((ROOT / "docs/source_pdfs/N1").glob("*tong-hop-doc-hieu*.pdf"))
    doc = pymupdf.open(pdf_files[0])

    ans_start_page = None
    for i in range(5, len(doc)):
        if "DỊCH BÀI ĐỌC" in doc[i].get_text("text"):
            ans_start_page = i
            break

    def strip_th_footer(txt: str, page_num: int) -> str:
        lines = []
        for ln in txt.splitlines():
            s = ln.strip()
            if s in ("ĐÀO DUY LẬP", "T H Ợ D ẠY T I ẾN G N H ẬT", "読解 · N1") or s.startswith("THỢ DẠY TIẾNG NHẬT — TỔNG HỢP"):
                continue
            if re.match(r"^PHẦN \d+ · (?:CHƯƠNG|ĐỀ) \d+$", s):
                continue
            lines.append(ln)
        while lines and lines[-1].strip() in ("", str(page_num)):
            lines.pop()
        return "\n".join(lines)

    q_text = "\n".join(strip_th_footer(doc[p].get_text("text"), p + 1) for p in range(3, ans_start_page or 180))
    a_text = "\n".join(strip_th_footer(doc[p].get_text("text"), p + 1) for p in range((ans_start_page or 180) - 2, len(doc)))

    def make_key(s: str) -> str:
        s = s.lower()
        s = re.sub(r"[·•\-—–:：]", " ", s)
        s = re.sub(r"\s+", " ", s).strip()
        return s

    dich_map = {}
    for m in re.finditer(r"([^\n]+)\nDỊCH BÀI ĐỌC\n(.*?)(?=\n(?:Câu \d+ —|Chương \d+ ·|Đề mô phỏng|第\d+回|Bảng đáp án)|\Z)", a_text, re.S):
        title_k = make_key(m.group(1))
        dich_map[title_k] = unwrap_lines(m.group(2))

    q_ans_by_title: dict[str, list[tuple[int, str]]] = {}
    ans_blocks = re.split(r"(?=^Câu \d+\s*[—–-]\s*)", a_text, flags=re.M)
    for blk in ans_blocks:
        m_hdr = re.match(r"^Câu \d+\s*[—–-]\s*([^\n]+)", blk)
        if not m_hdr:
            continue
        hdr_rest = m_hdr.group(1).strip()
        title_part = re.sub(r"\s*·\s*問[^\n]*$", "", hdr_rest).strip()
        m_ans = re.search(r"正解\s*([1-4])\s*([^\n]*)\n(.*?)(?=\n(?:Chương \d+ ·|Đề mô phỏng|第\d+回|Bảng đáp án)|\Z)", blk, re.S)
        if not m_ans:
            continue
        ans_num = int(m_ans.group(1))
        expl = unwrap_lines(m_ans.group(3))
        tk = make_key(title_part)
        q_ans_by_title.setdefault(tk, []).append((ans_num, expl))

    p_chunks = re.split(r"(?=^P H ẦN \d+ · .+$)", q_text, flags=re.M)
    passages = []
    pid = 0

    for pc in p_chunks:
        if "【問" not in pc:
            continue
        pc_lines = [l.strip() for l in pc.splitlines() if l.strip()]
        if len(pc_lines) < 5:
            continue
        sec_hdr = pc_lines[0]
        sub_hdr = pc_lines[1]
        title = sub_hdr
        body = "\n".join(pc_lines[2:])

        q_split = re.split(r"(?=(?:^|\n)【問[^\n]*】)", body)
        if len(q_split) < 2:
            continue

        jp_passage = clean_text(q_split[0])
        jp_passage = re.sub(r"※\s*\[LỖI IN\][^\n]*", "", jp_passage).strip()
        if len(jp_passage) < 40:
            continue

        m_ch = re.search(r"C H Ư Ơ N G\s*(\d+)", sec_hdr)
        ch_num = m_ch.group(1) if m_ch else ""
        m_tiet = re.search(r"Tiết\s*(\d+)", sub_hdr)
        tiet_num = m_tiet.group(1) if m_tiet else ""
        m_bai = re.search(r"(Bài\s+[^·\n]+)$", sub_hdr)
        bai_str = make_key(m_bai.group(1)) if m_bai else make_key(sub_hdr)

        matched_q_ans = None
        matched_dich = ""

        for k, v in q_ans_by_title.items():
            if ch_num and f"chương {ch_num}" in k:
                if (not tiet_num or f"tiết {tiet_num}" in k) and bai_str in k:
                    matched_q_ans = v
                    matched_dich = dich_map.get(k, "")
                    break

        if not matched_q_ans:
            continue

        questions = []
        for qi, q_raw in enumerate(q_split[1:]):
            q_lines = [l.strip() for l in q_raw.splitlines() if l.strip()]
            q_prompt_lines = []
            opts = {}
            cur_o = None
            for ln in q_lines:
                if ln.startswith("※"):
                    continue
                if re.match(r"^[1-4]$", ln) and (cur_o is None and ln == "1" or cur_o is not None and int(ln) == cur_o + 1):
                    cur_o = int(ln)
                    opts[cur_o] = []
                else:
                    m_o = re.match(r"^([1-4])\s+(.+)$", ln)
                    if m_o and (cur_o is None and m_o.group(1) == "1" or cur_o is not None and int(m_o.group(1)) == cur_o + 1):
                        cur_o = int(m_o.group(1))
                        opts[cur_o] = [m_o.group(2).strip()]
                    elif cur_o is not None:
                        opts[cur_o].append(ln)
                    else:
                        q_prompt_lines.append(ln)

            if len(opts) != 4 or qi >= len(matched_q_ans):
                continue

            ans_num, expl = matched_q_ans[qi]
            questions.append({
                "q_num": qi + 1,
                "question": clean_text(" ".join(q_prompt_lines)),
                "options": [clean_text("".join(opts[i])) for i in range(1, 5)],
                "correct_option": ans_num,
                "explanation": expl,
            })

        if not questions:
            continue

        highlights = extract_auto_highlights(jp_passage, [q["explanation"] for q in questions])

        pid += 1
        passages.append({
            "id": 1500 + pid,
            "level": "N1",
            "category": classify_category(title, jp_passage, len(questions)),
            "source": "Tổng hợp Đọc hiểu N1",
            "title": title,
            "passage": jp_passage,
            "translation": matched_dich,
            "highlights": highlights,
            "questions": questions,
        })

    print(f"Tong Hop N1 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} qs, avg highlights={sum(len(p['highlights']) for p in passages)/max(1,len(passages)):.1f}")
    (ROOT / "data/dokkai_n1_tonghop.json").write_text(json.dumps(passages, ensure_ascii=False, indent=2), encoding="utf-8")
    return passages


if __name__ == "__main__":
    parse_shinkanzen_n2()
    parse_tettei_n1()
    parse_tonghop_n1()
