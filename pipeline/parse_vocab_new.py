#!/usr/bin/env python3
"""
Parse 6 newly uploaded Vocab / Kanji PDFs into clean JSON datasets:
1. N2 Mondai 5 (87-cau-dung-nghia-N2-Dao-Duy-Lap.pdf)
2. N2 Mondai 6 (162-cau-dung-phap-N2-mondai6.pdf)
   -> combined into data/vocab_n2_quiz.json
3. N3 Kanji Mondai 1 & 2 (450-cau-kanji-N3.pdf)
   -> data/vocab_n3_kanji.json
4. N1 Kanji 400 (400-cau-trac-nghiem-kanji-N1.pdf)
5. N1 Synonyms 122 (122-cau-tu-gan-dong-nghia-N1.pdf)
6. N1 Synonyms 150 (150-cau-tu-gan-dong-nghia-N1.pdf)
   -> combined into data/vocab_n1_extra.json (deduplicated against vocab_n1_quiz.json)
"""

import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent


def clean_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def norm_key(s: str) -> str:
    return re.sub(r"[\s　。、！？「」『』（）\(\)＿＿_・]", "", s)


def parse_n2_87():
    """Parse 87-cau-dung-nghia-N2-Dao-Duy-Lap.pdf -> N2 Mondai 5 (87 items)."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N2/87-cau-dung-nghia-N2-Dao-Duy-Lap.pdf")
    items = []
    qid = 0

    for pno in range(1, len(doc)):
        txt = doc[pno].get_text("text")
        if "Bảng đáp án" in txt or "ĐỀ 0" not in txt and "ĐỀ " not in txt:
            if "Câu 1" not in txt:
                continue

        m_de = re.search(r"ĐỀ\s*(\d+)", txt)
        exam_period = f"Đề {m_de.group(1)}" if m_de else f"Trang {pno+1}"

        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        # Strip footer
        while lines and (
            lines[-1].startswith("ĐÀO DUY")
            or lines[-1].startswith("Thợ Dạy")
            or re.match(r"^\d+\s*/\s*\d+$", lines[-1])
        ):
            lines.pop()

        c_starts = [i for i, ln in enumerate(lines) if re.match(r"^Câu\s+\d+$", ln)]
        for k, s_idx in enumerate(c_starts):
            e_idx = c_starts[k + 1] if k + 1 < len(c_starts) else len(lines)
            chunk = lines[s_idx + 1:e_idx]
            try:
                nghia_idx = chunk.index("Nghĩa")
            except ValueError:
                print(f"[N2-87 WARN] p={pno+1} chunk={chunk[:3]}")
                continue

            question = "".join(chunk[:nghia_idx]).strip()
            # Find options 1..4 after Nghĩa
            opt_start = None
            for ci in range(nghia_idx + 1, len(chunk)):
                if chunk[ci] == "1":
                    opt_start = ci
                    break
            if opt_start is None:
                print(f"[N2-87 WARN] p={pno+1} no opt 1")
                continue

            nghia = clean_ws(" ".join(chunk[nghia_idx + 1:opt_start]))
            opt_block = chunk[opt_start:]
            options = []
            correct_option = 1
            cur_num = None
            cur_txt = []
            for ln in opt_block:
                if re.match(r"^[1-4]$", ln):
                    if cur_num is not None:
                        val = clean_ws(" ".join(cur_txt))
                        if "✓" in val:
                            correct_option = cur_num
                            val = val.replace("✓", "").strip()
                        options.append(val)
                    cur_num = int(ln)
                    cur_txt = []
                else:
                    cur_txt.append(ln)
            if cur_num is not None:
                val = clean_ws(" ".join(cur_txt))
                if "✓" in val:
                    correct_option = cur_num
                    val = val.replace("✓", "").strip()
                options.append(val)

            if len(options) != 4:
                print(f"[N2-87 WARN] p={pno+1} opts={options}")
                continue

            qid += 1
            items.append({
                "id": 1000 + qid,
                "level": "N2",
                "mondai": 5,
                "exam_period": f"87 Đồng nghĩa N2 · {exam_period}",
                "q_num": qid,
                "question": question,
                "options": options,
                "correct_option": correct_option,
                "translation": nghia,
                "explanation": f"Nghĩa từ gốc: {nghia} → đồng nghĩa với 「{options[correct_option - 1]}」.",
            })

    print(f"N2 87 synonyms parsed: {len(items)}/87")
    return items


def parse_n2_162():
    """Parse 162-cau-dung-phap-N2-mondai6.pdf -> N2 Mondai 6 (162 items)."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N2/162-cau-dung-phap-N2-mondai6.pdf")
    items = []
    seen = set()

    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if "問 083" in txt or "問 001" in txt and "解答・解説" not in txt:
            break

        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        # Strip header & footer
        clean_lines = []
        for ln in lines:
            if ln in ("問題6", "用法") or ln.startswith("次の言葉の使い方") or ln.startswith("Chọn một trong 4"):
                continue
            if re.match(r"^ĐÀ\s*O\s+D\s*U\s*Y\s+L\s*ẬP$", ln):
                continue
            clean_lines.append(ln)
        if clean_lines and clean_lines[-1] == str(pno + 1):
            clean_lines.pop()

        # Find question headers: "<num> <word>" followed by "1"
        q_starts = []
        for i in range(len(clean_lines) - 1):
            m = re.match(r"^(\d{1,3})\s+(.+)$", clean_lines[i])
            if m and clean_lines[i + 1] == "1":
                qn = int(m.group(1))
                if 1 <= qn <= 162 and qn not in seen:
                    q_starts.append((i, qn, m.group(2).strip()))

        for k, (s_idx, qn, word) in enumerate(q_starts):
            e_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(clean_lines)
            chunk = clean_lines[s_idx + 1:e_idx]

            # Find 解答・解説
            ans_idx = None
            for ci, ln in enumerate(chunk):
                if ln.startswith("解答・解説"):
                    ans_idx = ci
                    break
            if ans_idx is None:
                print(f"[N2-162 WARN] q={qn} p={pno+1}: no 解答・解説")
                continue

            opt_block = chunk[:ans_idx]
            options = []
            cur_num = None
            cur_txt = []
            for ln in opt_block:
                if re.match(r"^[1-4]$", ln) and (cur_num is None or int(ln) == cur_num + 1):
                    if cur_num is not None:
                        options.append("".join(cur_txt).strip())
                    cur_num = int(ln)
                    cur_txt = []
                else:
                    cur_txt.append(ln)
            if cur_num is not None:
                options.append("".join(cur_txt).strip())

            if len(options) != 4:
                print(f"[N2-162 WARN] q={qn} p={pno+1}: opts={len(options)}")
                continue

            # Parse 解答・解説 block
            expl_block = chunk[ans_idx:]
            header_word = expl_block[0].replace("解答・解説", "").strip()
            correct_option = None
            sections = {}
            cur_sec = "header"
            sections[cur_sec] = []
            for ln in expl_block[1:]:
                m_seikai = re.match(r"^正解\s*([1-4])\s*(.*)$", ln)
                if m_seikai:
                    correct_option = int(m_seikai.group(1))
                    cur_sec = "正解"
                    sections[cur_sec] = [m_seikai.group(2)]
                elif ln in ("意味", "訳", "本質", "誤り"):
                    cur_sec = ln
                    sections[cur_sec] = []
                else:
                    sections.setdefault(cur_sec, []).append(ln)

            if correct_option is None:
                print(f"[N2-162 WARN] q={qn} p={pno+1}: no 正解")
                continue

            han_viet = clean_ws(" ".join(sections.get("header", [])))
            meaning = clean_ws(" ".join(sections.get("意味", [])))
            yaku = clean_ws(" ".join(sections.get("訳", [])))
            honshitsu = clean_ws(" ".join(sections.get("本質", [])))
            ayamari = clean_ws(" ".join(sections.get("誤り", [])))

            expl_parts = []
            if header_word:
                hv = f" [{han_viet}]" if han_viet else ""
                expl_parts.append(f"{header_word}{hv}: {meaning}")
            if honshitsu:
                expl_parts.append(honshitsu)
            if ayamari:
                expl_parts.append(f"Câu sai: {ayamari}")

            seen.add(qn)
            items.append({
                "id": 1100 + qn,
                "level": "N2",
                "mondai": 6,
                "exam_period": "162 Dùng pháp N2 (Mondai 6)",
                "q_num": qn,
                "target_word": word,
                "question": f"Cách dùng đúng của từ 「{word}」:",
                "options": options,
                "correct_option": correct_option,
                "translation": yaku or meaning,
                "explanation": " | ".join(expl_parts),
            })

    items.sort(key=lambda x: x["id"])
    print(f"N2 162 usage parsed: {len(items)}/162")
    return items


def parse_n3_450_kanji():
    """Parse 450-cau-kanji-N3.pdf -> N3 Mondai 1 & 2 (450 items)."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N3/450-cau-kanji-N3.pdf")

    # 1. Parse answer key from pages 94-96 (indices 93-95)
    ans_map = {}  # (set_num, q_in_set) -> (mondai, correct_option)
    ans_text = "\n".join(doc[p].get_text("text") for p in range(93, 96))
    ans_lines = [ln.strip() for ln in ans_text.splitlines() if ln.strip()]
    i = 0
    while i < len(ans_lines):
        m_set = re.match(r"^Set\s+(\d+)$", ans_lines[i])
        if m_set and i + 1 < len(ans_lines) and ans_lines[i + 1].startswith("問題"):
            snum = int(m_set.group(1))
            mondai = 1 if "1" in ans_lines[i + 1] else 2
            i += 2
            vals = []
            while i < len(ans_lines) and len(vals) < 10:
                ln = ans_lines[i]
                if re.match(r"^Set\s+\d+$", ln):
                    break
                # Could be "1 ※ 4" or "1"
                digits = re.findall(r"[1-4]", ln)
                for d in digits:
                    if len(vals) < 10:
                        vals.append(int(d))
                i += 1
            for qi, val in enumerate(vals, 1):
                ans_map[(snum, qi)] = (mondai, val)
        else:
            i += 1

    print(f"N3 450 answer key entries: {len(ans_map)}/450")

    # 2. Parse question pages (pages 3..92 -> indices 2..91, 2 pages per set, 5 questions per page)
    items = []
    cur_set = 0
    cur_mondai = 1

    for pno in range(2, 92):
        page = doc[pno]
        raw_txt = page.get_text("text")
        m_set = re.search(r"Set\s+(\d+)", raw_txt)
        if m_set:
            cur_set = int(m_set.group(1))
        if "問題1" in raw_txt:
            cur_mondai = 1
        elif "問題2" in raw_txt:
            cur_mondai = 2

        # Extract text filtering out furigana (size < 8.0) and headers/footers
        # Also detect yellow highlight boxes to mark target word!
        yellow_rects = []
        for d in page.get_drawings():
            fill = d.get("fill")
            if fill and len(fill) == 3:
                r, g, b = fill
                # Yellow highlight in PDF: high R, high G, lower B
                if r > 0.85 and g > 0.75 and b < 0.65:
                    rect = d.get("rect")
                    if rect and rect.height < 30 and rect.width > 8:
                        yellow_rects.append(rect)

        # Group spans by question card using y-coordinates of white question number badges (sz=12.0, clr=ffffff)
        q_headers = []
        content_spans = []
        for b in page.get_text("dict")["blocks"]:
            if "lines" not in b:
                continue
            for l in b["lines"]:
                for s in l["spans"]:
                    t = s["text"]
                    if not t.strip():
                        continue
                    sz = s["size"]
                    clr = s["color"]
                    bbox = pymupdf.Rect(s["bbox"])
                    if sz < 8.0:
                        continue  # skip furigana
                    if abs(sz - 12.0) < 0.3 and clr == 0xFFFFFF and re.match(r"^\d{1,2}$", t.strip()):
                        q_headers.append((bbox.y0, int(t.strip())))
                    elif abs(sz - 13.0) < 0.4 and clr == 0x232323:
                        content_spans.append(("sent", bbox, t))
                    elif abs(sz - 11.5) < 0.4 and clr == 0x232323:
                        content_spans.append(("opt", bbox, t))

        q_headers.sort(key=lambda x: x[0])

        for qi, (y_start, q_in_set) in enumerate(q_headers):
            y_end = q_headers[qi + 1][0] - 4 if qi + 1 < len(q_headers) else 9999
            s_spans = [sp for sp in content_spans if sp[0] == "sent" and y_start - 12 <= sp[1].y0 < y_end]
            o_spans = [sp for sp in content_spans if sp[0] == "opt" and y_start - 12 <= sp[1].y0 < y_end]

            # Sort sentence spans by (line y, x)
            s_spans.sort(key=lambda sp: (round(sp[1].y0 / 10), sp[1].x0))
            o_spans.sort(key=lambda sp: (round(sp[1].y0 / 10), sp[1].x0))

            # Build sentence and try to detect target word overlapping yellow_rects
            # Note: yellow_rect might overlap part of a span; we can check chars if needed
            sent = "".join(sp[2] for sp in s_spans).strip()

            # Try exact char-level yellow highlight detection using rawdict
            target_word = ""
            q_yellow = [yr for yr in yellow_rects if y_start - 15 <= yr.y0 < y_end]
            if q_yellow:
                yr = q_yellow[0]
                # Extract chars inside yr with size ~ 13.0
                chars = []
                for b in page.get_text("rawdict")["blocks"]:
                    if "lines" not in b:
                        continue
                    for l in b["lines"]:
                        for s in l["spans"]:
                            if abs(s["size"] - 13.0) < 0.4 and s["color"] == 0x232323:
                                for ch in s.get("chars", []):
                                    cb = pymupdf.Rect(ch["bbox"])
                                    cx = (cb.x0 + cb.x1) / 2
                                    cy = (cb.y0 + cb.y1) / 2
                                    if yr.x0 - 2 <= cx <= yr.x1 + 2 and yr.y0 - 4 <= cy <= yr.y1 + 4:
                                        chars.append((cb.x0, ch["c"]))
                chars.sort(key=lambda x: x[0])
                target_word = "".join(c for _, c in chars).strip()

            # Mark target word in sentence with 【...】 for crystal-clear UI display
            display_sent = sent
            if target_word and target_word in sent:
                display_sent = sent.replace(target_word, f"【{target_word}】", 1)

            # Parse 4 options
            opt_map = {}
            for _, _, ot in o_spans:
                m = re.match(r"^([1-4])\s+(.*)$", ot.strip())
                if m:
                    opt_map[int(m.group(1))] = m.group(2).strip()
            options = [opt_map.get(i, "") for i in range(1, 5)]
            # Fix known original book typo on Set 43 Q10 (option 4 blank in book)
            if cur_set == 43 and q_in_set == 10 and not options[3]:
                options[3] = "（空欄）"

            mondai, ans = ans_map.get((cur_set, q_in_set), (cur_mondai, 1))
            global_num = (cur_set - 1) * 10 + q_in_set
            items.append({
                "id": 2500 + global_num,
                "level": "N3",
                "mondai": mondai,
                "exam_period": f"450 Kanji N3 · Set {cur_set}",
                "q_num": global_num,
                "target_word": target_word,
                "question": display_sent,
                "options": options,
                "correct_option": ans,
                "explanation": f"Đáp án đúng: {ans}. {options[ans - 1]}" + (f" (Từ hỏi: {target_word})" if target_word else ""),
            })

    items.sort(key=lambda x: x["id"])
    print(f"N3 450 Kanji parsed: {len(items)}/450 (with target_word: {sum(1 for x in items if x['target_word'])})")
    return items


def parse_n1_400_kanji():
    """Parse 400-cau-trac-nghiem-kanji-N1.pdf -> 400 N1 Kanji items."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N1/400-cau-trac-nghiem-kanji-N1.pdf")
    items = []
    seen = set()
    cur_mondai = 1

    # Collect all text across pages 3..105 (stop at answer index)
    all_lines = []
    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if "問379" in txt and "解答・解説" not in txt:
            break
        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        # Strip footer
        while lines and (re.match(r"^ĐÀ\s*O\s+D\s*U\s*Y\s+L\s*ẬP$", lines[-1]) or lines[-1] == str(pno + 1)):
            lines.pop()
        for ln in lines:
            all_lines.append(ln)

    # Track mondai & split on 問001..問400 (Mondai 3 has "問021 渦" on the same line!)
    q_starts = []
    cur_m = 1
    for i, ln in enumerate(all_lines):
        if ln in ("問題1", "問題2", "問題3", "問題4"):
            cur_m = int(ln[-1])
        m = re.match(r"^問(\d{3})(?:\s+(.*))?$", ln)
        if m:
            qn = int(m.group(1))
            inline_q = (m.group(2) or "").strip()
            if 1 <= qn <= 400 and qn not in seen:
                seen.add(qn)
                q_starts.append((i, qn, cur_m, inline_q))

    for k, (s_idx, qn, mondai, inline_q) in enumerate(q_starts):
        e_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(all_lines)
        chunk = all_lines[s_idx + 1:e_idx]

        # Stop before next chapter/mondai header
        trimmed = []
        for ln in chunk:
            if re.match(r"^第\d+章$", ln) or ln in ("問題1", "問題2", "問題3", "問題4"):
                break
            trimmed.append(ln)
        chunk = trimmed

        # Find options 1..4 and 解答・解説
        ans_idx = None
        for ci, ln in enumerate(chunk):
            if ln.startswith("解答・解説"):
                ans_idx = ci
                break
        if ans_idx is None:
            continue

        pre = chunk[:ans_idx]
        opt_map = {}
        first_opt = None
        for ci, ln in enumerate(pre):
            m_o = re.match(r"^([1-4])\s+(.+)$", ln)
            if m_o:
                onum = int(m_o.group(1))
                if onum not in opt_map:
                    opt_map[onum] = m_o.group(2).strip()
                    if first_opt is None:
                        first_opt = ci
        if len(opt_map) != 4 or first_opt is None:
            continue

        question = inline_q if inline_q else "".join(pre[:first_opt]).strip()
        if mondai == 3 and inline_q:
            question = f"Cách đọc của từ 「{inline_q}」:"
        elif mondai == 4 and not any(c in question for c in "。、"):
            question = f"Chữ Hán của 「{question}」:"
        options = [opt_map[i] for i in range(1, 5)]

        expl_block = chunk[ans_idx + 1:]
        correct_option = None
        seikai_rest = ""
        kaisetsu = []
        in_kai = False
        for ln in expl_block:
            m_s = re.match(r"^正解\s*([1-4])\s*(.*)$", ln)
            if m_s and correct_option is None:
                correct_option = int(m_s.group(1))
                seikai_rest = m_s.group(2).strip()
            elif ln == "解説":
                in_kai = True
            elif in_kai:
                kaisetsu.append(ln)
            elif correct_option is not None and not in_kai:
                seikai_rest += " " + ln

        if correct_option is None:
            continue

        target_word = seikai_rest.split("—")[0].strip() if "—" in seikai_rest else ""
        meaning = seikai_rest.split("—", 1)[1].strip() if "—" in seikai_rest else seikai_rest
        kai_str = clean_ws(" ".join(kaisetsu))

        items.append({
            "id": 3000 + qn,
            "level": "N1",
            "mondai": 1,
            "exam_period": f"400 Kanji N1 (M{mondai})",
            "q_num": qn,
            "target_word": target_word,
            "question": question,
            "options": options,
            "correct_option": correct_option,
            "translation": meaning,
            "explanation": f"{seikai_rest}" + (f" | {kai_str}" if kai_str else ""),
        })

    items.sort(key=lambda x: x["id"])
    print(f"N1 400 Kanji parsed: {len(items)}/400")
    return items


def parse_n1_122_syn():
    """Parse 122-cau-tu-gan-dong-nghia-N1.pdf -> 122 N1 Mondai 3 items."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N1/122-cau-tu-gan-dong-nghia-N1.pdf")
    all_lines = []
    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if "語彙索引" in txt or "G H I C H Ú K I ỂM" in txt or ("問 001" in txt and "解答・解説" not in txt):
            break
        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        while lines and (re.match(r"^ĐÀ\s*O\s+D\s*U\s*Y\s+L\s*ẬP$", lines[-1]) or lines[-1] == str(pno + 1)):
            lines.pop()
        for ln in lines:
            if ln in ("問題3", "意味が最も近いもの") or ln.startswith("＿＿＿の言葉") or ln.startswith("Chọn một trong 4"):
                continue
            all_lines.append(ln)

    # Split sequentially: look for expected next question number (1..122) in order!
    items = []
    q_starts = []
    expected = 1
    for i in range(len(all_lines) - 1):
        if all_lines[i] == str(expected):
            # Verify it's not option "1" inside a question (i.e. next 15 lines contain 解答・解説 before another 1)
            nxt = all_lines[i + 1]
            if not re.match(r"^[1-4]\s", nxt):
                # For expected in 1..4, check previous line isn't part of a question sentence before 解答・解説
                if expected > 1 and q_starts:
                    # Must have seen 解答・解説 since previous q_start!
                    prev_i = q_starts[-1][0]
                    if not any(l.startswith("解答・解説") for l in all_lines[prev_i + 1:i]):
                        continue
                q_starts.append((i, expected))
                expected += 1
                if expected > 122:
                    break

    for k, (s_idx, qn) in enumerate(q_starts):
        e_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(all_lines)
        chunk = all_lines[s_idx + 1:e_idx]

        ans_idx = None
        for ci, ln in enumerate(chunk):
            if ln.startswith("解答・解説"):
                ans_idx = ci
                break
        if ans_idx is None:
            continue

        pre = chunk[:ans_idx]
        first_opt = None
        for ci, ln in enumerate(pre):
            if ln == "1" or re.match(r"^1\s+.+", ln):
                first_opt = ci
                break
        if first_opt is None:
            continue

        question = "".join(pre[:first_opt]).strip()
        opt_lines = pre[first_opt:]
        opt_map = {}
        cur_num = None
        cur_txt = []
        for ln in opt_lines:
            if re.match(r"^[1-4]$", ln) and (cur_num is None or int(ln) == cur_num + 1):
                if cur_num is not None:
                    opt_map[cur_num] = "".join(cur_txt).strip()
                cur_num = int(ln)
                cur_txt = []
            else:
                m = re.match(r"^([1-4])\s+(.+)$", ln)
                if m and (cur_num is None or int(m.group(1)) == cur_num + 1):
                    if cur_num is not None:
                        opt_map[cur_num] = "".join(cur_txt).strip()
                    cur_num = int(m.group(1))
                    cur_txt = [m.group(2).strip()]
                elif cur_num is not None:
                    cur_txt.append(ln)
        if cur_num is not None:
            opt_map[cur_num] = "".join(cur_txt).strip()

        if len(opt_map) != 4:
            continue
        options = [opt_map[i] for i in range(1, 5)]

        expl_block = chunk[ans_idx:]
        target_word = expl_block[0].replace("解答・解説", "").strip()
        correct_option = None
        meaning_lines = []
        kai_lines = []
        cur = None
        for ln in expl_block[1:]:
            m_s = re.match(r"^正解\s*([1-4])\s*(.*)$", ln)
            if m_s and correct_option is None:
                correct_option = int(m_s.group(1))
                cur = None
            elif ln == "意味":
                cur = "意味"
            elif ln == "解説":
                cur = "解説"
            elif cur == "意味":
                meaning_lines.append(ln)
            elif cur == "解説":
                kai_lines.append(ln)

        if correct_option is None:
            continue

        meaning = clean_ws(" ".join(meaning_lines))
        kai = clean_ws(" ".join(kai_lines))
        items.append({
            "id": 3500 + qn,
            "level": "N1",
            "mondai": 3,
            "exam_period": "122 Đồng nghĩa N1",
            "q_num": qn,
            "target_word": target_word,
            "question": question,
            "options": options,
            "correct_option": correct_option,
            "translation": meaning,
            "explanation": f"{target_word}: {meaning}" + (f" | {kai}" if kai else ""),
        })

    items.sort(key=lambda x: x["id"])
    print(f"N1 122 synonyms parsed: {len(items)}/122")
    return items


def parse_n1_150_syn():
    """Parse 150-cau-tu-gan-nghia-N1.pdf -> 150 N1 Mondai 3 items."""
    doc = pymupdf.open(ROOT / "docs/source_pdfs/N1/150-cau-tu-gan-nghia-N1.pdf")
    items = []
    seen = set()

    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if "選択肢" not in txt:
            continue
        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        q_starts = []
        for i, ln in enumerate(lines):
            m = re.match(r"^問\s*(\d)\s*(\d)\s*(\d)$", ln)
            if m:
                qn = int(m.group(1) + m.group(2) + m.group(3))
                if 1 <= qn <= 150 and qn not in seen:
                    q_starts.append((i, qn))

        for k, (s_idx, qn) in enumerate(q_starts):
            e_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(lines)
            chunk = lines[s_idx + 1:e_idx]
            try:
                go_idx = chunk.index("語")
                etsu_idx = chunk.index("越")
                sen_idx = chunk.index("選択肢")
            except ValueError:
                continue

            question = "".join(chunk[:go_idx]).strip()
            target_word = "".join(chunk[go_idx + 1:etsu_idx]).strip()
            meaning = clean_ws(" ".join(chunk[etsu_idx + 1:sen_idx]))

            opt_block = chunk[sen_idx + 1:]
            options = []
            correct_option = None
            cur_num = None
            cur_txt = []
            for ln in opt_block:
                if ln in ("正解", "匠", "類", "義", "語") or re.match(r"^0\d$", ln) or ln.startswith("ĐÀO DU"):
                    break
                if re.match(r"^[1-4]$", ln) and (cur_num is None or int(ln) == cur_num + 1):
                    if cur_num is not None:
                        options.append("".join(cur_txt).strip())
                    cur_num = int(ln)
                    cur_txt = []
                elif ln == "✓":
                    correct_option = cur_num
                else:
                    cur_txt.append(ln)
            if cur_num is not None:
                options.append("".join(cur_txt).strip())

            if len(options) != 4 or correct_option is None:
                continue

            seen.add(qn)
            items.append({
                "id": 3700 + qn,
                "level": "N1",
                "mondai": 3,
                "exam_period": "150 Đồng nghĩa N1",
                "q_num": qn,
                "target_word": target_word,
                "question": question,
                "options": options,
                "correct_option": correct_option,
                "translation": meaning,
                "explanation": f"Từ gốc: {target_word} ({meaning}) → đồng nghĩa với 「{options[correct_option - 1]}」.",
            })

    items.sort(key=lambda x: x["id"])
    print(f"N1 150 synonyms parsed: {len(items)}/150")
    return items


if __name__ == "__main__":
    n2_87 = parse_n2_87()
    n2_162 = parse_n2_162()
    n2_all = n2_87 + n2_162
    (ROOT / "data/vocab_n2_quiz.json").write_text(json.dumps(n2_all, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved data/vocab_n2_quiz.json: {len(n2_all)} items")

    n3_450 = parse_n3_450_kanji()
    (ROOT / "data/vocab_n3_kanji.json").write_text(json.dumps(n3_450, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved data/vocab_n3_kanji.json: {len(n3_450)} items")

    # Load existing N1 vocab to deduplicate against
    existing_n1 = json.loads((ROOT / "data/vocab_n1_quiz.json").read_text(encoding="utf-8"))
    seen_n1_keys = {norm_key(x["question"]) for x in existing_n1}

    n1_400 = parse_n1_400_kanji()
    n1_122 = parse_n1_122_syn()
    n1_150 = parse_n1_150_syn()

    n1_extra = []
    dups = 0
    for item in n1_400 + n1_122 + n1_150:
        k = norm_key(item["question"])
        if k in seen_n1_keys:
            dups += 1
            continue
        seen_n1_keys.add(k)
        n1_extra.append(item)

    (ROOT / "data/vocab_n1_extra.json").write_text(json.dumps(n1_extra, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved data/vocab_n1_extra.json: {len(n1_extra)} unique items (skipped {dups} duplicates)")
