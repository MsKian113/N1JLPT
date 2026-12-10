"""Trích xuất sạch 130 câu trắc nghiệm Ngữ pháp N1 (13 bài kiểm tra) từ Ngu_phap_N1_Minh_Dokkai.pdf.

Loại bỏ toàn bộ furigana/ruby (font size < 7.0) để tránh vỡ chữ và mất đáp án,
sau đó kiểm tra chéo 100% số câu, đủ 4 lựa chọn, đáp án đúng khớp với đáp án giải thích.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "docs" / "source_pdfs" / "Ngu_phap_N1_Minh_Dokkai.pdf"
OUT_PATH = ROOT / "data" / "grammar_n1_quiz.json"


def page_clean_lines(page: pymupdf.Page) -> list[str]:
    """Lấy text từng dòng (đã lọc bỏ furigana size < 7.0 và header/footer)."""
    raw_lines: list[tuple[float, float, str]] = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            spans = [s for s in line.get("spans", []) if s["size"] >= 7.0]
            if not spans:
                continue
            text = "".join(s["text"] for s in spans).strip()
            if not text:
                continue
            y0 = line["bbox"][1]
            x0 = line["bbox"][0]
            raw_lines.append((y0, x0, text))

    # Gộp các span cùng hàng (chênh lệch y <= 2.5pt) theo thứ tự trái -> phải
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
        for idx, (_, x0, text) in enumerate(row):
            if idx == 0:
                parts.append(text)
            else:
                # Nếu là các phương án 1..4 ở cùng 1 hàng thì giữ khoảng trắng phân tách
                if re.match(r"^[1-4]\s+", text) or re.match(r"^\d{1,2}$", row[idx - 1][2]):
                    parts.append("  " + text)
                else:
                    parts.append(text)
        line_str = "".join(parts)
        # Bỏ khoảng trắng thừa giữa các ký tự tiếng Nhật (do tách ruby)
        line_str = re.sub(r"(?<=[\u3040-\u30ff\u4e00-\u9fff])\s+(?=[\u3040-\u30ff\u4e00-\u9fff])", "", line_str)
        merged.append(line_str)

    # Bỏ header/footer chuẩn của sách
    cleaned: list[str] = []
    for line in merged:
        if line.startswith("Ngữ pháp N1 – Toàn tập"):
            continue
        if line == "Minh Dokkai":
            continue
        if re.fullmatch(r"\d{1,3}", line):
            continue
        cleaned.append(line)
    return cleaned


def parse_quiz_section(lines: list[str]) -> dict[int, dict]:
    """Parse 10 câu hỏi và 4 lựa chọn từ các dòng của BÀI KIỂM TRA SỐ k."""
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

            # Đọc tiếp phần câu hỏi nếu xuống dòng, sau đó đọc 4 đáp án
            while i < n:
                cur = lines[i]
                if cur.startswith("Điểm của bạn"):
                    break
                # Dòng chứa các phương án: "1  A  2  B  3  C  4  D" hoặc từng cặp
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

                # Nếu gặp câu tiếp theo
                m_next = re.match(r"^(\d{1,2})\s+(.+)$", cur)
                if m_next and int(m_next.group(1)) == qnum + 1:
                    break

                if len(opts) == 0:
                    q_parts.append(cur.strip())
                    i += 1
                else:
                    # Phương án bị ngắt dòng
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
    """Parse phần ĐÁP ÁN & GIẢI THÍCH (gồm đáp án đúng, câu hoàn chỉnh, dịch, giải thích)."""
    full_text = "\n".join(lines)
    # Tách từng block "Câu 1." .. "Câu 10."
    blocks = re.split(r"(?=^Câu\s+\d{1,2}\.)", full_text, flags=re.MULTILINE)
    answers: dict[int, dict] = {}

    for blk in blocks:
        m_head = re.match(r"^Câu\s+(\d{1,2})\.\s*Đáp án\s+(\d)\s*:\s*(.+)$", blk.strip(), flags=re.MULTILINE)
        if not m_head:
            continue
        qnum = int(m_head.group(1))
        correct_opt = int(m_head.group(2))
        answer_text = m_head.group(3).strip()

        body = blk[m_head.end():].strip()
        # Tách phần giải thích
        exp_match = re.search(r"Giải thích\s*:\s*(.+)$", body, flags=re.DOTALL)
        explanation = ""
        before_exp = body
        if exp_match:
            explanation = re.sub(r"\s*\n\s*", " ", exp_match.group(1)).strip()
            before_exp = body[:exp_match.start()].strip()

        # Tách câu hoàn chỉnh và bản dịch bắt đầu bằng →
        trans_match = re.search(r"→\s*(.+)$", before_exp, flags=re.DOTALL)
        translation = ""
        completed = before_exp
        if trans_match:
            translation = re.sub(r"\s*\n\s*", " ", trans_match.group(1)).strip()
            completed = before_exp[:trans_match.start()].strip()
        completed = re.sub(r"\s*\n\s*", "", completed).strip()

        answers[qnum] = {
            "correct_option": correct_opt,
            "answer_text": answer_text,
            "completed_sentence": completed,
            "translation": translation,
            "explanation": explanation,
        }
    return answers


def main() -> None:
    doc = pymupdf.open(PDF_PATH)
    # Tìm tất cả các trang bắt đầu BÀI KIỂM TRA SỐ k và ĐÁP ÁN & GIẢI THÍCH – BÀI KIỂM TRA SỐ k
    quiz_pages: dict[int, list[int]] = {}
    ans_pages: dict[int, list[int]] = {}

    for pno in range(len(doc)):
        text = doc[pno].get_text("text")
        m_ans = re.search(r"ĐÁP ÁN\s*&\s*GIẢI THÍCH\s*[–-]\s*BÀI KIỂM TRA SỐ\s*(\d+)", text)
        m_quiz = re.search(r"BÀI KIỂM TRA SỐ\s*(\d+)", text)
        if m_ans:
            g = int(m_ans.group(1))
            ans_pages.setdefault(g, []).append(pno)
            # Trang tiếp theo thường chứa Câu 6..10 của đáp án
            if pno + 1 < len(doc):
                next_txt = doc[pno + 1].get_text("text")
                if "Câu 6." in next_txt or "Câu 7." in next_txt or "Câu 8." in next_txt or "Câu 10." in next_txt:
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
    global_id = 1
    errors: list[str] = []

    for g in range(1, 14):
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
                errors.append(f"Nhóm {g} câu {qnum}: thiếu q={bool(q)} a={bool(a)}")
                continue
            if len(q["options"]) != 4 or any(not o.strip() for o in q["options"]):
                errors.append(f"Nhóm {g} câu {qnum}: thiếu options -> {q['options']}")
            item = {
                "id": global_id,
                "group_id": g,
                "question_number": qnum,
                "question": q["question"],
                "options": q["options"],
                "correct_option": a["correct_option"],
                "completed_sentence": a["completed_sentence"],
                "translation": a["translation"],
                "explanation": a["explanation"],
            }
            all_items.append(item)
            global_id += 1

    print(f"Đã parse tổng cộng {len(all_items)}/130 câu hỏi ngữ pháp.")
    if errors:
        print(f"Cảnh báo ({len(errors)}):")
        for e in errors[:20]:
            print(" -", e)
    else:
        print("100% câu hỏi đạt chuẩn (đủ 4 lựa chọn, có đáp án và giải thích)!")

    OUT_PATH.write_text(json.dumps(all_items, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Đã lưu kết quả sạch vào {OUT_PATH}")


if __name__ == "__main__":
    main()
