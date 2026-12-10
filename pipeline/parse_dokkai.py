#!/usr/bin/env python3
"""
Parse 3 Reading Comprehension (読解) PDFs into unified DokkaiPassage JSON files:
1. docs/source_pdfs/N2/Giải mã trọn bộ N2 shinkanzen ( Đào Duy Lập ).pdf -> data/dokkai_n2.json
2. docs/source_pdfs/N1/ĐỌC HIỂU N1 TETTEI (ĐÀO DUY LẬP).pdf -> data/dokkai_n1_tettei.json
3. docs/source_pdfs/N1/tong-hop-doc-hieu-N1( Đáp án+gảii thích ).pdf -> data/dokkai_n1_tonghop.json
"""

import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent


def clean_text(s: str) -> str:
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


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


def parse_shinkanzen_n2():
    """Parse Giải mã trọn bộ N2 shinkanzen ( Đào Duy Lập ).pdf"""
    # Find file via glob to avoid NFD/NFC unicode filename issues
    pdf_files = list((ROOT / "docs/source_pdfs/N2").glob("*shinkanzen*.pdf"))
    doc = pymupdf.open(pdf_files[0])

    full_text = "\n".join(strip_shinkanzen_headers(p.get_text("text")) for p in doc)

    # Split into unit chunks starting with "│ <num>. "
    unit_pattern = re.compile(r"(?=^│\s*\d+\.\s+)", re.M)
    chunks = unit_pattern.split(full_text)

    passages = []
    pid = 0

    for chunk in chunks:
        if "KHỐI 1" not in chunk or "KHỐI 4" not in chunk:
            continue

        # Extract title from first line
        first_line = chunk.splitlines()[0].strip()
        title = re.sub(r"^│\s*\d+\.\s*", "", first_line).strip()
        if any(skip in title.upper() for skip in ["NGUYÊN LÝ", "TỔNG KẾT", "PHỤ LỤC"]):
            continue

        # Extract KHỐI 1 (Original JP + questions)
        m_k1 = re.search(r"KHỐI 1[^\n]*\n(.*?)(?=印\s*KHỐI 2|KHỐI 2\s*—)", chunk, re.S)
        if not m_k1:
            continue
        k1 = m_k1.group(1).strip()

        # Extract KHỐI 2a (Translation)
        translation = ""
        m_k2 = re.search(r"2a\.\s*Dịch sát cấu trúc\s*\n(.*?)(?=2b\.|印\s*KHỐI 3|KHỐI 3\s*—)", chunk, re.S)
        if m_k2:
            translation = clean_text(m_k2.group(1))
        else:
            m_k2_alt = re.search(r"KHỐI 2[^\n]*\n(.*?)(?=印\s*KHỐI 3|KHỐI 3\s*—)", chunk, re.S)
            if m_k2_alt:
                translation = clean_text(m_k2_alt.group(1))[:1500]

        # Extract KHỐI 4 (Answers & Explanations — can have multiple KHỐI 4 for multi-question passages)
        k4_blocks = re.findall(r"KHỐI 4[^\n]*\n(.*?)(?=印\s*KHỐI [567]|KHỐI [567]\s*—|印\s*KHỐI 4|$)", chunk, re.S)

        # Extract KHỐI 7 (30-second tip)
        tip = ""
        m_k7 = re.search(r"KHỐI 7[^\n]*\n(.*?)(?=│\s*\d+\.|$)", chunk, re.S)
        if m_k7:
            tip = clean_text(m_k7.group(1))[:500]

        # Split KHỐI 1 into passage and questions
        # Questions start with 問い or 問1 / 問１ / 【問
        q_split = re.split(r"(?=(?:^|\n)\s*(?:問い|問\s*[1-9１-９]|【問))", k1)
        if len(q_split) < 2:
            continue

        passage_text = clean_text(q_split[0])
        if len(passage_text) < 40:
            continue

        questions = []
        for qi, q_raw in enumerate(q_split[1:]):
            q_raw = q_raw.strip()
            # Split options 1. 2. 3. 4. or 1 2 3 4
            opt_matches = list(re.finditer(r"(?:^|\n)\s*([1-4])\s*[.．、]?\s*\n?(.*?)(?=(?:\n\s*[1-4]\s*[.．、]?\s*)|\Z)", q_raw, re.S))
            # More reliable line-based option extraction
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

            # Find correct_option & explanation from matching KHỐI 4 block
            k4_text = k4_blocks[qi] if qi < len(k4_blocks) else (k4_blocks[0] if k4_blocks else "")
            correct_opt = None
            # Look for pattern "<num>\n✅ ĐÚNG" or "「<num>：正解」" or "正解：<num>"
            m_ans = re.search(r"(?:^|\n)\s*([1-4])\s*\n\s*✅\s*ĐÚNG", k4_text)
            if not m_ans:
                m_ans = re.search(r"「\s*([1-4])\s*[：:]\s*正解", k4_text)
            if not m_ans:
                m_ans = re.search(r"([1-4])\s+✅\s*ĐÚNG", k4_text)
            if m_ans:
                correct_opt = int(m_ans.group(1))

            if correct_opt is None:
                continue

            # Build concise explanation from KHỐI 4
            expl_clean = clean_text(re.sub(r"^#\s*\nPhán quyết.*?別冊 nói gì\s*\n", "", k4_text, flags=re.S))
            if len(expl_clean) > 1200:
                expl_clean = expl_clean[:1200] + "..."

            questions.append({
                "q_num": qi + 1,
                "question": q_prompt,
                "options": q_options,
                "correct_option": correct_opt,
                "explanation": expl_clean,
            })

        if not questions:
            continue

        pid += 1
        passages.append({
            "id": 2000 + pid,
            "level": "N2",
            "category": classify_category(title, passage_text, len(questions)),
            "source": "Shinkanzen N2 読解",
            "title": title,
            "passage": passage_text,
            "translation": translation,
            "tip": tip,
            "questions": questions,
        })

    print(f"Shinkanzen N2 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} questions")
    (ROOT / "data/dokkai_n2.json").write_text(json.dumps(passages, ensure_ascii=False, indent=2), encoding="utf-8")
    return passages


def parse_tettei_n1():
    """Parse ĐỌC HIỂU N1 TETTEI (ĐÀO DUY LẬP).pdf"""
    pdf_files = list((ROOT / "docs/source_pdfs/N1").glob("*TETTEI*.pdf"))
    doc = pymupdf.open(pdf_files[0])

    # Strip headers/footers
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

    # Split by exercise headers: 練習問題\d+, 復習問題\d+, 例題\d+, 実戦問題\d+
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
        if len(title) > 120 or "..." in title:  # skip TOC lines
            continue

        body = "\n".join(lines[1:])
        # Skip passages noted as missing/blurry scan
        if "bị mất/nhòe trong bản scan" in body:
            continue

        # Split passage before first question (問 / 問1 / 【問)
        q_split = re.split(r"(?=(?:^|\n)(?:問\s*[1-9１-９]?\s|【問))", body)
        if len(q_split) < 2:
            continue

        pre_text = q_split[0].strip()
        # Separate Japanese passage from Vietnamese "Dịch:"
        if "\nDịch:" in pre_text or pre_text.startswith("Dịch:"):
            parts = re.split(r"(?:^|\n)Dịch:\s*", pre_text, maxsplit=1)
            jp_passage = clean_text(parts[0])
            vi_trans = clean_text(parts[1]) if len(parts) > 1 else ""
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

            # Explanation after Đáp án
            after_ans = q_raw[m_ans.end():].strip()
            m_expl = re.search(r"(?:Gợi ý giải|Giải thích|Phân tích)[:：]\s*(.*)", after_ans, re.S)
            expl = clean_text(m_expl.group(1)) if m_expl else clean_text(after_ans)
            if len(expl) > 900:
                expl = expl[:900] + "..."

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
                    # Tettei puts Vietnamese translation of option on the line right below the Japanese option!
                    # Keep Japanese option cleanly (only append if Japanese chars)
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

        pid += 1
        passages.append({
            "id": 1000 + pid,
            "level": "N1",
            "category": classify_category(title, jp_passage, len(questions)),
            "source": "Tettei Training N1 読解",
            "title": title,
            "passage": jp_passage,
            "translation": vi_trans,
            "questions": questions,
        })

    print(f"Tettei N1 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} questions")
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

    # 1. Extract all DỊCH BÀI ĐỌC blocks keyed by preceding title line
    dich_map = {}
    for m in re.finditer(r"([^\n]+)\nDỊCH BÀI ĐỌC\n(.*?)(?=\n(?:Câu \d+ —|Chương \d+ ·|Đề mô phỏng|第\d+回|Bảng đáp án)|\Z)", a_text, re.S):
        title_k = make_key(m.group(1))
        dich_map[title_k] = clean_text(m.group(2))

    # 2. Extract all "Câu N — <title> · <qlabel>" answer blocks
    # Group by <title>
    q_ans_by_title: dict[str, list[tuple[int, str]]] = {}
    ans_blocks = re.split(r"(?=^Câu \d+\s*[—–-]\s*)", a_text, flags=re.M)
    for blk in ans_blocks:
        m_hdr = re.match(r"^Câu \d+\s*[—–-]\s*([^\n]+)", blk)
        if not m_hdr:
            continue
        hdr_rest = m_hdr.group(1).strip()
        # Strip trailing "· 問い" / "· 問1" / "· 問題..."
        title_part = re.sub(r"\s*·\s*問[^\n]*$", "", hdr_rest).strip()
        m_ans = re.search(r"正解\s*([1-4])\s*([^\n]*)\n(.*?)(?=\n(?:Chương \d+ ·|Đề mô phỏng|第\d+回|Bảng đáp án)|\Z)", blk, re.S)
        if not m_ans:
            continue
        ans_num = int(m_ans.group(1))
        expl = clean_text(m_ans.group(3))
        if len(expl) > 900:
            expl = expl[:900] + "..."
        tk = make_key(title_part)
        q_ans_by_title.setdefault(tk, []).append((ans_num, expl))

    # 3. Parse question passages from q_text
    p_chunks = re.split(r"(?=^P H ẦN \d+ · .+$)", q_text, flags=re.M)
    passages = []
    pid = 0

    for pc in p_chunks:
        if "【問" not in pc:
            continue
        pc_lines = [l.strip() for l in pc.splitlines() if l.strip()]
        if len(pc_lines) < 5:
            continue
        sec_hdr = pc_lines[0]  # e.g. "P H ẦN 1 · C H Ư Ơ N G 1"
        sub_hdr = pc_lines[1]  # e.g. "Đại từ chỉ định · Tiết 1: Nhóm こ · Bài luyện tập (1)"
        title = sub_hdr
        body = "\n".join(pc_lines[2:])

        q_split = re.split(r"(?=(?:^|\n)【問[^\n]*】)", body)
        if len(q_split) < 2:
            continue

        jp_passage = clean_text(q_split[0])
        jp_passage = re.sub(r"※\s*\[LỖI IN\][^\n]*", "", jp_passage).strip()
        if len(jp_passage) < 40:
            continue

        # Match key in q_ans_by_title and dich_map
        m_ch = re.search(r"C H Ư Ơ N G\s*(\d+)", sec_hdr)
        ch_num = m_ch.group(1) if m_ch else ""
        m_tiet = re.search(r"Tiết\s*(\d+)", sub_hdr)
        tiet_num = m_tiet.group(1) if m_tiet else ""
        m_bai = re.search(r"(Bài\s+[^·\n]+)$", sub_hdr)
        bai_str = make_key(m_bai.group(1)) if m_bai else make_key(sub_hdr)

        matched_q_ans = None
        matched_dich = ""

        # Try exact chapter + tiet + bai match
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

        pid += 1
        passages.append({
            "id": 1500 + pid,
            "level": "N1",
            "category": classify_category(title, jp_passage, len(questions)),
            "source": "Tổng hợp Đọc hiểu N1",
            "title": title,
            "passage": jp_passage,
            "translation": matched_dich,
            "questions": questions,
        })

    print(f"Tong Hop N1 Dokkai: {len(passages)} passages, {sum(len(p['questions']) for p in passages)} questions (ans_titles={len(q_ans_by_title)}, dich={len(dich_map)})")
    (ROOT / "data/dokkai_n1_tonghop.json").write_text(json.dumps(passages, ensure_ascii=False, indent=2), encoding="utf-8")
    return passages


if __name__ == "__main__":
    parse_shinkanzen_n2()
    parse_tettei_n1()
    parse_tonghop_n1()
