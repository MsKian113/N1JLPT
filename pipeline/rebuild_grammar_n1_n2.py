"""Tái trích xuất sạch 100% 130 mẫu Ngữ pháp N1 và 110 mẫu Ngữ pháp N2 từ PDF Minh Dokkai.

Khắc phục triệt để các lỗi cũ:
1. N1 bị cắt mất chữ sau Kanji có furigana (VD: '～が早' -> '～が早いか').
2. N1 bị thiếu toàn bộ mục '■ Lưu ý khi sử dụng' (130/130 rỗng).
3. N2 bị cắt mất ví dụ/đối chiếu/lưu ý ở các mẫu vắt ngang 2 trang.
4. Lỗi xuống dòng linh tinh giữa từ/câu trong mục Đối chiếu (comparison) và Lưu ý (notes).
"""

from __future__ import annotations

import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
N1_PDF = ROOT / "docs" / "source_pdfs" / "N1" / "Ngu_phap_N1_Minh_Dokkai.pdf"
N2_PDF = ROOT / "docs" / "source_pdfs" / "N2" / "Toàn tập & Luyện đề Ngữ pháp N2 - MINH DOKKAI.pdf"
N1_OUT = ROOT / "data" / "grammar_n1.json"
N2_OUT = ROOT / "data" / "grammar_n2.json"

JP_CHAR = r"[\u3040-\u30ff\u4e00-\u9fff\u3000-\u303f「」『』（）・、。～〜]"


def unwrap_paragraph(text: str) -> str:
    """Nối các dòng bị PDF ngắt giữa câu/giữa từ mà không tạo khoảng trắng thừa giữa chữ Nhật."""
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    if not lines:
        return ""
    out = lines[0]
    for nxt in lines[1:]:
        # Nếu cuối dòng trước và đầu dòng sau đều là ký tự Nhật -> nối liền không cách
        if re.search(rf"{JP_CHAR}$", out) and re.match(rf"^{JP_CHAR}", nxt):
            out = out + nxt
        else:
            out = out + " " + nxt
    # Bỏ khoảng trắng thừa giữa 2 ký tự Kanji/Kana bị tách do ruby
    out = re.sub(
        r"(?<=[\u3040-\u30ff\u4e00-\u9fff])\s+(?=[\u3040-\u30ff\u4e00-\u9fff])",
        "",
        out,
    )
    out = re.sub(r"[ \t]{2,}", " ", out)
    return out.strip()


def page_clean_lines(page: pymupdf.Page, level: str) -> list[str]:
    """Trích xuất các dòng sạch từ 1 trang PDF, bỏ furigana (size < 7.0) và header/footer."""
    raw_lines: list[tuple[float, float, str]] = []
    for block in page.get_text("dict")["blocks"]:
        for line in block.get("lines", []):
            spans = [s for s in line.get("spans", []) if s["size"] >= 8.3]
            if not spans:
                continue
            text = "".join(s["text"] for s in spans).strip()
            if not text:
                continue
            raw_lines.append((line["bbox"][1], line["bbox"][0], text))

    raw_lines.sort(key=lambda item: (item[0], item[1]))
    rows: list[list[tuple[float, float, str]]] = []
    for item in raw_lines:
        if not rows or abs(item[0] - rows[-1][0][0]) > 3.2:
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
                prev = row[idx - 1][2]
                if re.fullmatch(r"\d{3}", prev):
                    parts.append("  " + text)
                elif re.search(rf"{JP_CHAR}$", prev) and re.match(rf"^{JP_CHAR}", text):
                    parts.append(text)
                else:
                    parts.append(" " + text)
        line_str = "".join(parts)
        line_str = re.sub(
            r"(?<=[\u3040-\u30ff\u4e00-\u9fff])\s+(?=[\u3040-\u30ff\u4e00-\u9fff])",
            "",
            line_str,
        )
        merged.append(line_str.strip())

    cleaned: list[str] = []
    for line in merged:
        if line.startswith(f"Ngữ pháp {level} – Toàn tập"):
            continue
        if line == "Minh Dokkai":
            continue
        # Bỏ mọi dòng chỉ chứa số trang đơn lẻ (1..3 chữ số)
        if re.fullmatch(r"\d{1,3}", line):
            continue
        cleaned.append(line)
    return cleaned


def is_non_grammar_page(lines: list[str]) -> bool:
    joined = "\n".join(lines)
    if re.search(r"BÀI KIỂM TRA SỐ\s*\d+", joined):
        return True
    if re.search(r"ĐÁP ÁN\s*&\s*GIẢI THÍCH", joined):
        return True
    if re.search(r"PHẦN\s*2\.\s*LUYỆN ĐỌC|BẢNG TỔNG HỢP\s*\d+\s*MẪU|MỤC LỤC", joined):
        return True
    if "Điểm của bạn:" in joined or "Câu 1. Đáp án" in joined or "Câu 6. Đáp án" in joined:
        return True
    return False


def format_comparison(raw: str) -> str:
    if not raw.strip():
        return ""
    blocks = re.split(r"(?=⇄)", raw.strip())
    formatted: list[str] = []
    for blk in blocks:
        blk = blk.strip()
        if not blk:
            continue
        lines = [ln.strip() for ln in blk.splitlines() if ln.strip()]
        if not lines:
            continue
        head = lines[0]
        # Chuẩn hóa dòng tiêu đề: "⇄  ～たとたん(に)    N3" -> "⇄ ～たとたん(に) (N3)"
        m = re.match(r"^⇄\s*(.+?)\s+(N[1-5])\s*$", head)
        if m:
            head_clean = f"⇄ {m.group(1).strip()} ({m.group(2)})"
        else:
            head_clean = re.sub(r"\s{2,}", " ", head)
        body = unwrap_paragraph("\n".join(lines[1:]))
        if body:
            formatted.append(f"{head_clean}: {body}")
        else:
            formatted.append(head_clean)
    return "\n".join(formatted)


def format_notes(raw: str) -> str:
    if not raw.strip():
        return ""
    # Tách theo bullet •
    blocks = re.split(r"(?=•)", raw.strip())
    formatted: list[str] = []
    for blk in blocks:
        blk = blk.strip()
        if not blk:
            continue
        if blk.startswith("•"):
            content = unwrap_paragraph(blk[1:].strip())
            if content:
                formatted.append(f"• {content}")
        else:
            content = unwrap_paragraph(blk)
            if content:
                formatted.append(f"• {content}")
    return "\n".join(formatted)


def format_structure(raw: str) -> str:
    lines = [ln.strip() for ln in raw.splitlines() if ln.strip()]
    cleaned: list[str] = []
    for ln in lines:
        ln = re.sub(r"[ \t]{2,}", " ", ln)
        cleaned.append(ln)
    return "\n".join(cleaned)


def parse_pdf(pdf_path: Path, level: str, expected_count: int, id_offset: int, existing_path: Path) -> list[dict]:
    doc = pymupdf.open(pdf_path)

    # Giữ lại group_name chuẩn từ file JSON hiện có (nếu có) để đồng nhất UI
    existing_groups: dict[int, str] = {}
    if existing_path.exists():
        for row in json.loads(existing_path.read_text(encoding="utf-8")):
            existing_groups[row["group_id"]] = row["group_name"]

    # Thu thập toàn bộ dòng từ các trang ngữ pháp (bắt đầu từ trang 5)
    all_lines: list[str] = []
    started = False
    for pno in range(3, len(doc)):
        lines = page_clean_lines(doc[pno], level)
        if not lines:
            continue
        joined = "\n".join(lines)
        if not started:
            if re.search(r"^001\s+", joined, flags=re.MULTILINE) and "Nghĩa:" in joined:
                started = True
            else:
                continue
        if re.search(r"PHẦN\s*2\.\s*LUYỆN ĐỌC|PHỤ LỤC\.\s*BẢNG TỔNG HỢP", joined):
            break
        if is_non_grammar_page(lines):
            continue
        # Bỏ các dòng tiêu đề phân nhóm (NHÓM 1 ..., Phạm vi: ..., v.v.) nếu là trang ngăn nhóm
        if re.match(r"^NHÓM\s+\d{1,2}\b", lines[0]) and "Nghĩa:" not in joined and "■" not in joined:
            continue
        for ln in lines:
            if re.match(r"^NHÓM\s+\d{1,2}\s+", ln):
                continue
            all_lines.append(ln)

    full_text = "\n".join(all_lines)
    # Tách từng mẫu ngữ pháp bằng tiêu đề "001  ...", "002  ...", ...
    blocks = re.split(r"(?=^(?:0\d\d|1[0-3]\d)\s+)", full_text, flags=re.MULTILINE)

    items_by_num: dict[int, dict] = {}
    for blk in blocks:
        blk = blk.strip()
        m_head = re.match(r"^(\d{3})\s+([^\n]+)", blk)
        if not m_head:
            continue
        num = int(m_head.group(1))
        if num < 1 or num > expected_count:
            continue
        if "Nghĩa:" not in blk:
            continue

        pattern = re.sub(r"\s{2,}", " ", m_head.group(2)).strip()
        body = blk[m_head.end():].strip()

        m_mean = re.search(r"Nghĩa:\s*(.+?)(?=\n★|\n■|$)", body, flags=re.DOTALL)
        meaning = unwrap_paragraph(m_mean.group(1)) if m_mean else ""

        m_core = re.search(r"★\s*CỐT LÕI\s*(.+?)(?=\n■|$)", body, flags=re.DOTALL)
        core = unwrap_paragraph(m_core.group(1)) if m_core else ""

        def extract_sec(title_regex: str) -> str:
            pat = rf"■\s*(?:{title_regex})[^\n]*\n(.*?)(?=\n■|\Z)"
            m = re.search(pat, body, flags=re.DOTALL)
            return m.group(1).strip() if m else ""

        structure = format_structure(extract_sec("Cấu trúc"))
        explanation = unwrap_paragraph(extract_sec("Giải thích"))
        comparison = format_comparison(extract_sec("Đối chiếu|Phân biệt|So sánh"))
        notes = format_notes(extract_sec("Lưu ý"))

        ex_raw = extract_sec("Ví dụ")
        examples: list[dict[str, str]] = []
        for eb in re.split(r"(?=[①②③④⑤])", ex_raw):
            eb = eb.strip()
            if not eb or eb[0] not in "①②③④⑤":
                continue
            if "→" in eb:
                jp_raw, vi_raw = eb.split("→", 1)
                examples.append(
                    {
                        "jp": unwrap_paragraph(jp_raw),
                        "vi": unwrap_paragraph(vi_raw),
                    }
                )
            else:
                examples.append({"jp": unwrap_paragraph(eb), "vi": ""})

        gid = ((num - 1) // 10) + 1
        gname = existing_groups.get(gid, f"Nhóm {gid}")

        record: dict = {
            "id": id_offset + num,
            "level": level,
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
        items_by_num[num] = record

    return [items_by_num[k] for k in sorted(items_by_num)]


def main() -> None:
    for label, pdf, out, expected, offset in [
        ("N1", N1_PDF, N1_OUT, 130, 0),
        ("N2", N2_PDF, N2_OUT, 110, 1000),
    ]:
        items = parse_pdf(pdf, label, expected, offset, out)
        empty_stats = {
            f: sum(1 for x in items if not x.get(f))
            for f in ["pattern", "meaning", "core", "structure", "explanation", "examples", "comparison", "notes"]
        }
        print(f"=== {label}: {len(items)}/{expected} mẫu ===")
        print("  empty fields:", empty_stats)
        if items:
            print("  #1 pattern:", items[0]["pattern"])
            print("  #1 comparison:\n   ", items[0]["comparison"].replace("\n", "\n    "))
            print("  #1 notes:\n   ", items[0]["notes"].replace("\n", "\n    "))
        out.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"  -> Đã lưu {out}")


if __name__ == "__main__":
    main()
