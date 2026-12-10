"""Trích xuất sạch 110 mẫu Ngữ pháp N2 + 110 câu Trắc nghiệm N2 từ Toàn tập & Luyện đề Ngữ pháp N2 - MINH DOKKAI.pdf.

Lọc bỏ toàn bộ furigana/ruby (font size < 7.0) để chữ Nhật sạch 100%.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "docs" / "source_pdfs" / "Toàn tập & Luyện đề Ngữ pháp N2 - MINH DOKKAI.pdf"
OUT_GRAMMAR = ROOT / "data" / "grammar_n2.json"
OUT_QUIZ = ROOT / "data" / "grammar_n2_quiz.json"

JP_CHAR = r"[\u3040-\u30ff\u4e00-\u9fff]"


def page_clean_lines(page: pymupdf.Page) -> list[str]:
    raw_lines: list[tuple[float, float, str]] = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            spans = [s for s in line.get("spans", []) if s["size"] >= 7.0]
            if not spans:
                continue
            text = "".join(s["text"] for s in spans).strip()
            if not text:
                continue
            raw_lines.append((line["bbox"][1], line["bbox"][0], text))

    raw_lines.sort(key=lambda item: (item[0], item[1]))
    rows: list[list[tuple[float, float, str]]] = []
    for item in raw_lines:
        if not rows or abs(item[0] - rows[-1][0][0]) > 3.0:
            rows.append([item])
        else:
            rows[-1].append(item)

    merged: list[str] = []
    for row in rows:
        row.sort(key=lambda item: item[1])
        parts: list[str] = []
        for idx, (_, _, text) in enumerate(row):
            if idx == 0:
                parts.append(text)
            else:
                if re.match(r"^[1-4]\s+", text) or re.match(r"^\d{1,3}$", row[idx - 1][2]):
                    parts.append("  " + text)
                else:
                    parts.append(" " + text)
        line_str = "".join(parts)
        line_str = re.sub(rf"(?<={JP_CHAR})\s+(?={JP_CHAR})", "", line_str)
        merged.append(line_str.strip())

    cleaned: list[str] = []
    for idx_m, line in enumerate(merged):
        if line.startswith("Ngữ pháp N2 – Toàn tập"):
            continue
        if line == "Minh Dokkai":
            continue
        # Chỉ bỏ số trang nằm ở 3 dòng đầu (không có số 0 đứng đầu như 003)
        if idx_m < 3 and re.fullmatch(r"[1-9]\d{0,2}", line):
            continue
        cleaned.append(line)
    return cleaned


def parse_grammar_points(doc: pymupdf.Document) -> list[dict]:
    # Lấy tên 11 nhóm từ các trang bắt đầu "NHÓM k"
    group_names: dict[int, str] = {}
    for pno in range(len(doc)):
        lines = page_clean_lines(doc[pno])
        for line in lines:
            m = re.match(r"^NHÓM\s+(\d{1,2})\s+(.+)$", line)
            if m:
                gid = int(m.group(1))
                if 1 <= gid <= 11 and gid not in group_names:
                    group_names[gid] = m.group(2).strip()

    items: list[dict] = []
    for pno in range(4, len(doc)):
        lines = page_clean_lines(doc[pno])
        if not lines:
            continue
        page_text = "\n".join(lines)
        if "Nghĩa:" not in page_text:
            continue

        # Tách nếu có 2 mẫu ngữ pháp trên cùng 1 trang
        sub_blocks = re.split(r"(?=^\d{3}\s+)", page_text, flags=re.MULTILINE)
        for blk in sub_blocks:
            blk = blk.strip()
            m_head = re.match(r"^(\d{3})\s+([^\n]+)", blk)
            if not m_head:
                continue
            num = int(m_head.group(1))
            if num < 1 or num > 110:
                continue
            pattern = m_head.group(2).strip()
            gid = ((num - 1) // 10) + 1
            gname = group_names.get(gid, f"Nhóm {gid}")
            body = blk[m_head.end():].strip()
            if "Nghĩa:" not in body:
                continue

            # Nghĩa
            m_mean = re.search(r"Nghĩa:\s*(.+?)(?=\n★|\n■|$)", body, flags=re.DOTALL)
            meaning = re.sub(r"\s*\n\s*", " ", m_mean.group(1)).strip() if m_mean else ""

            # Cốt lõi
            m_core = re.search(r"★\s*CỐT LÕI\s*(.+?)(?=\n■|$)", body, flags=re.DOTALL)
            core = re.sub(r"\s*\n\s*", " ", m_core.group(1)).strip() if m_core else ""

            def extract_sec(title: str) -> str:
                pat = rf"■\s*(?:{title})\s*\n(.*?)(?=\n■|\Z)"
                m = re.search(pat, body, flags=re.DOTALL)
                return m.group(1).strip() if m else ""

            structure = extract_sec("Cấu trúc")
            explanation = re.sub(r"\s*\n\s*", " ", extract_sec("Giải thích")).strip()
            comparison = extract_sec("Đối chiếu|Phân biệt|So sánh")
            if not comparison:
                m_cmp = re.search(r"■\s*(?:Đối chiếu|So sánh|Phân biệt)[^\n]*\n(.*?)(?=\n■|\Z)", body, flags=re.DOTALL)
                comparison = m_cmp.group(1).strip() if m_cmp else ""
            notes = extract_sec("Lưu ý")
            if not notes:
                m_note = re.search(r"■\s*Lưu ý[^\n]*\n(.*?)(?=\n■|\Z)", body, flags=re.DOTALL)
                notes = m_note.group(1).strip() if m_note else ""

            ex_raw = extract_sec("Ví dụ")
            examples: list[dict] = []
            ex_blocks = re.split(r"(?=[①②③④⑤])", ex_raw)
            for eb in ex_blocks:
                eb = eb.strip()
                if not eb or eb[0] not in "①②③④⑤":
                    continue
                eb_clean = re.sub(r"\s*\n\s*", " ", eb)
                if "→" in eb_clean:
                    jp_p, vi_p = eb_clean.split("→", 1)
                    examples.append({"jp": jp_p.strip(), "vi": vi_p.strip()})
                else:
                    examples.append({"jp": eb_clean, "vi": ""})

            items.append(
                {
                    "id": 1000 + num,
                    "level": "N2",
                    "group_id": gid,
                    "group_name": gname,
                    "pattern": pattern,
                    "meaning": meaning,
                    "core": core,
                    "structure": structure,
                    "explanation": explanation,
                    "examples": examples,
                    "comparison": comparison,
                    "notes": notes,
                }
            )

    by_id = {x["id"]: x for x in items}
    return [by_id[k] for k in sorted(by_id)]


def parse_quiz_section(lines: list[str]) -> dict[int, dict]:
    results: dict[int, dict] = {}
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        m_q = re.match(r"^(\d{1,2})\s+(.+)$", line)
        if m_q and 1 <= int(m_q.group(1)) <= 10:
            qnum = int(m_q.group(1))
            if qnum in results:
                i += 1
                continue
            q_parts = [m_q.group(2).strip()]
            i += 1
            opts: list[str] = []
            while i < n:
                cur = lines[i]
                if cur.startswith("Điểm của bạn"):
                    break
                opt_matches = re.findall(r"(?:^|\s)([1-4])\s+([^\s].*?)(?=(?:\s+[1-4]\s+)|$)", cur)
                if opt_matches and (
                    (len(opts) == 0 and opt_matches[0][0] == "1")
                    or (len(opts) > 0 and int(opt_matches[0][0]) == len(opts) + 1)
                ):
                    for _, val in opt_matches:
                        opts.append(val.strip())
                    i += 1
                    if len(opts) >= 4:
                        break
                    continue
                m_next = re.match(r"^(\d{1,2})\s+(.+)$", cur)
                if m_next and int(m_next.group(1)) == qnum + 1:
                    break
                if len(opts) == 0:
                    q_parts.append(cur.strip())
                    i += 1
                else:
                    opts[-1] = (opts[-1] + " " + cur.strip()).strip()
                    i += 1

            results[qnum] = {
                "question_number": qnum,
                "question": re.sub(r"\s+", " ", "".join(q_parts)).strip(),
                "options": opts[:4],
            }
        else:
            i += 1
    return results


def parse_answer_section(lines: list[str]) -> dict[int, dict]:
    full_text = "\n".join(lines)
    blocks = re.split(r"(?=^Câu\s+\d{1,2}\.)", full_text, flags=re.MULTILINE)
    answers: dict[int, dict] = {}
    for blk in blocks:
        m_head = re.match(r"^Câu\s+(\d{1,2})\.\s*Đáp án\s+(\d)\s*:\s*(.+)$", blk.strip(), flags=re.MULTILINE)
        if not m_head:
            continue
        qnum = int(m_head.group(1))
        correct_opt = int(m_head.group(2))
        body = blk[m_head.end():].strip()
        exp_match = re.search(r"Giải thích\s*:\s*(.+)$", body, flags=re.DOTALL)
        explanation = ""
        before_exp = body
        if exp_match:
            explanation = re.sub(r"\s*\n\s*", " ", exp_match.group(1)).strip()
            before_exp = body[:exp_match.start()].strip()
        trans_match = re.search(r"→\s*(.+)$", before_exp, flags=re.DOTALL)
        translation = ""
        completed = before_exp
        if trans_match:
            translation = re.sub(r"\s*\n\s*", " ", trans_match.group(1)).strip()
            completed = before_exp[:trans_match.start()].strip()
        completed = re.sub(r"\s*\n\s*", "", completed).strip()
        answers[qnum] = {
            "correct_option": correct_opt,
            "completed_sentence": completed,
            "translation": translation,
            "explanation": explanation,
        }
    return answers


def parse_quizzes(doc: pymupdf.Document) -> list[dict]:
    quiz_pages: dict[int, list[int]] = {}
    ans_pages: dict[int, list[int]] = {}
    for pno in range(len(doc)):
        text = doc[pno].get_text("text")
        m_ans = re.search(r"ĐÁP ÁN\s*&\s*GIẢI THÍCH\s*[–-]\s*BÀI KIỂM TRA SỐ\s*(\d+)", text)
        m_quiz = re.search(r"BÀI KIỂM TRA SỐ\s*(\d+)", text)
        if m_ans:
            g = int(m_ans.group(1))
            ans_pages.setdefault(g, []).append(pno)
            if pno + 1 < len(doc):
                next_txt = doc[pno + 1].get_text("text")
                if any(k in next_txt for k in ("Câu 6.", "Câu 7.", "Câu 8.", "Câu 10.")):
                    if not re.search(r"BÀI KIỂM TRA SỐ\s*\d+", next_txt):
                        ans_pages[g].append(pno + 1)
        elif m_quiz and "Phạm vi:" in text:
            g = int(m_quiz.group(1))
            quiz_pages.setdefault(g, []).append(pno)
            if pno + 1 < len(doc):
                next_txt = doc[pno + 1].get_text("text")
                if "ĐÁP ÁN" not in next_txt and "Điểm của bạn" in next_txt:
                    quiz_pages[g].append(pno + 1)

    all_items: list[dict] = []
    gid_counter = 1001
    for g in range(1, 12):
        q_lines: list[str] = []
        for pno in quiz_pages.get(g, []):
            q_lines.extend(page_clean_lines(doc[pno]))
        a_lines: list[str] = []
        for pno in ans_pages.get(g, []):
            a_lines.extend(page_clean_lines(doc[pno]))
        q_map = parse_quiz_section(q_lines)
        a_map = parse_answer_section(a_lines)
        for qnum in range(1, 11):
            q = q_map.get(qnum)
            a = a_map.get(qnum)
            if not q or not a:
                print(f"Cảnh báo N2 Nhóm {g} câu {qnum}: thiếu q={bool(q)} a={bool(a)}")
                continue
            all_items.append(
                {
                    "id": gid_counter,
                    "level": "N2",
                    "group_id": g,
                    "question_number": qnum,
                    "question": q["question"],
                    "options": q["options"],
                    "correct_option": a["correct_option"],
                    "completed_sentence": a["completed_sentence"],
                    "translation": a["translation"],
                    "explanation": a["explanation"],
                }
            )
            gid_counter += 1
    return all_items


def main() -> None:
    doc = pymupdf.open(PDF_PATH)
    gp = parse_grammar_points(doc)
    qz = parse_quizzes(doc)
    bad_qz = [q for q in qz if len(q["options"]) != 4 or any(not o.strip() for o in q["options"])]
    print(f"Ngữ pháp N2: {len(gp)}/110 mẫu")
    print(f"Quiz N2: {len(qz)}/110 câu (lỗi options: {len(bad_qz)})")
    if gp:
        print("Mẫu N2 #1:", gp[0]["pattern"], "|", gp[0]["meaning"], "| examples:", len(gp[0]["examples"]))
    if qz:
        print("Quiz N2 #1:", qz[0]["question"], "| opts:", qz[0]["options"], "| ans:", qz[0]["correct_option"])

    OUT_GRAMMAR.write_text(json.dumps(gp, ensure_ascii=False, indent=2), encoding="utf-8")
    OUT_QUIZ.write_text(json.dumps(qz, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
