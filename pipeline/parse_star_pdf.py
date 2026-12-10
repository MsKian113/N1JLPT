"""Trích xuất sạch 320 câu Điền Sao (★) từ docs/source_pdfs/320-cau-dien-sao-N1-sakura.pdf.

Tự động xác định chính xác thứ tự 4 mảnh (`order`) và vị trí dấu sao (`star` 1..4)
bằng cách khớp trực tiếp 4 lựa chọn vào câu hoàn chỉnh (`完成`) và đáp án (`正解`).
"""

from __future__ import annotations

import itertools
import json
import re
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
PDF_PATH = ROOT / "docs" / "source_pdfs" / "320-cau-dien-sao-N1-sakura.pdf"
OUT_PATH = ROOT / "data" / "star_n1.json"


def norm(s: str) -> str:
    return re.sub(r"[\s、。,.「」『』（）()・]+", "", s or "")


def find_order(prefix: str, suffix: str, choices: list[str], full_sentence: str) -> list[int] | None:
    target = norm(full_sentence)
    p = norm(prefix)
    sf = norm(suffix)
    c_norms = [norm(c) for c in choices]

    # Thử khớp chính xác prefix + 4 mảnh + suffix == full_sentence
    for perm in itertools.permutations(range(4)):
        joined = p + "".join(c_norms[i] for i in perm) + sf
        if joined == target:
            return list(perm)

    # Nếu prefix/suffix có khác dấu câu nhỏ, tìm chuỗi 4 mảnh nằm trong full_sentence
    for perm in itertools.permutations(range(4)):
        mid = "".join(c_norms[i] for i in perm)
        if mid and mid in target:
            return list(perm)

    return None


def main() -> None:
    doc = pymupdf.open(PDF_PATH)
    # 1. Thu thập map qid -> answer theo từng trang (vì mỗi trang có 1-2 câu và các badge 正解 nằm cuối trang theo đúng thứ tự)
    page_answers: dict[int, int] = {}
    all_lines: list[str] = []
    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        txt_norm = re.sub(r"問\s*(\d)\s*(\d)\s*(\d)", r"問\1\2\3", txt)
        qids_on_page = [int(m) for m in re.findall(r"問(\d{3})\b", txt_norm) if 1 <= int(m) <= 320]
        ans_on_page = [int(m) for m in re.findall(r"正解\s*\n\s*([1-4])\b", txt_norm)]
        if len(qids_on_page) == len(ans_on_page) and qids_on_page:
            for qid_p, ans_p in zip(qids_on_page, ans_on_page):
                page_answers[qid_p] = ans_p

        for line in txt.splitlines():
            s = line.strip()
            if not s:
                continue
            if "3 2 0 C Â U Đ I ỀN S A O" in s or "320 CÂU ĐIỀN SAO" in s:
                continue
            if s.startswith("匠 Thợ Dạy") or s == "ĐÀ O D U Y L ẬP" or s == "ĐÀO DUY LẬP":
                continue
            if s.startswith("配点") or s in ("❖", "匠"):
                continue
            all_lines.append(s)

    print(f"Đã ghép chính xác 正解 theo trang cho {len(page_answers)}/320 câu.")

    full_text = "\n".join(all_lines)
    # Chuẩn hóa "問0 0 1" -> "問001"
    full_text = re.sub(r"問\s*(\d)\s*(\d)\s*(\d)", r"問\1\2\3", full_text)

    # Cắt từ 問001 đến hết 問320 (bỏ phần mục lục ngữ pháp cuối sách nếu có)
    idx_start = full_text.find("問001")
    if idx_start == -1:
        raise RuntimeError("Không tìm thấy 問001 trong PDF")
    body = full_text[idx_start:]

    blocks = re.split(r"(?=^問\d{3}\b)", body, flags=re.MULTILINE)
    items: list[dict] = []
    missing_order: list[int] = []

    for blk in blocks:
        m_id = re.match(r"^問(\d{3})\b", blk.strip())
        if not m_id:
            continue
        qid = int(m_id.group(1))
        if qid < 1 or qid > 320:
            continue

        # Cắt phần trước 選択肢 làm prefix/suffix
        m_opt_sec = re.search(r"^選択肢\s*$", blk, flags=re.MULTILINE)
        m_full_sec = re.search(r"^完成\s*$", blk, flags=re.MULTILINE)
        if not m_opt_sec or not m_full_sec:
            continue

        stem_lines = [l.strip() for l in blk[m_id.end():m_opt_sec.start()].splitlines() if l.strip()]
        # Dòng đầu là prefix, phần còn lại là suffix
        if len(stem_lines) >= 2:
            prefix = stem_lines[0]
            suffix = "".join(stem_lines[1:])
        elif len(stem_lines) == 1:
            prefix = stem_lines[0]
            suffix = ""
        else:
            prefix, suffix = "", ""

        # Trích 4 lựa chọn 1..4 giữa 選択肢 và 完成
        opt_raw = blk[m_opt_sec.end():m_full_sec.start()].strip().splitlines()
        opt_lines = [l.strip() for l in opt_raw if l.strip()]
        choices: list[str] = []
        i = 0
        while i < len(opt_lines) and len(choices) < 4:
            if opt_lines[i] in ("1", "2", "3", "4") and i + 1 < len(opt_lines):
                choices.append(opt_lines[i + 1])
                i += 2
            else:
                m_inline = re.match(r"^[1-4]\s+(.+)$", opt_lines[i])
                if m_inline:
                    choices.append(m_inline.group(1).strip())
                i += 1

        if len(choices) != 4:
            continue

        after_full = blk[m_full_sec.end():]
        def extract_vi_field(label: str, next_labels: list[str], src: str) -> str:
            pat = rf"^{label}\s*\n(.*?)(?=^(?:{'|'.join(next_labels)})\s*$|\Z)"
            m = re.search(pat, src, flags=re.MULTILINE | re.DOTALL)
            if not m:
                return ""
            return re.sub(r"\s*\n\s*", " ", m.group(1)).strip()

        m_fs = re.search(r"^(.*?)(?=^型\s*$|^本質\s*$|^訳\s*$)", after_full, flags=re.MULTILINE | re.DOTALL)
        full_sentence = re.sub(r"\s*\n\s*", "", m_fs.group(1)).strip() if m_fs else ""

        pattern = extract_vi_field("型", ["本質", "コツ", "訳", "正解"], after_full)
        essence = extract_vi_field("本質", ["コツ", "訳", "正解"], after_full)
        tip = extract_vi_field("コツ", ["訳", "正解"], after_full)
        meaning_vi = extract_vi_field("訳", ["正解", "★", r"\d{2}", "第一部", "第二部", "第三部", "第四部", "第五部", "第六部", "第七部", "第八部", "文法索引"], after_full)

        # Lấy đáp án 正解 chính xác theo trang
        answer = page_answers.get(qid, 1)

        # Tính chính xác order và vị trí ★
        order = find_order(prefix, suffix, choices, full_sentence)
        if order is None:
            missing_order.append(qid)
            order = [0, 1, 2, 3]
            star_pos = 3
        else:
            # answer là số lựa chọn (1..4), nên vị trí của (answer - 1) trong order chính là vị trí ★ (1..4)
            star_pos = order.index(answer - 1) + 1

        # Gộp giải thích đầy đủ vào meaning để hiển thị gọn đẹp trên web
        meaning_parts = [meaning_vi]
        if pattern:
            meaning_parts.append(f"Mẫu: {pattern}")
        if essence:
            meaning_parts.append(f"Bản chất: {essence}")
        if tip:
            meaning_parts.append(tip)

        part = ((qid - 1) // 40) + 1
        items.append(
            {
                "id": qid,
                "part": part,
                "prefix": prefix,
                "suffix": suffix,
                "choices": choices,
                "order": order,
                "star": star_pos,
                "answer": answer,
                "full_sentence": full_sentence,
                "meaning": "\n".join(p for p in meaning_parts if p),
            }
        )

    # Sắp xếp & khử trùng theo id
    by_id = {it["id"]: it for it in items}
    final_items = [by_id[k] for k in sorted(by_id)]
    print(f"Đã trích xuất {len(final_items)}/320 câu Điền Sao ★. Số câu không khớp order tự động: {len(missing_order)}")
    if missing_order:
        print("Các câu cần kiểm tra order:", missing_order[:20])

    OUT_PATH.write_text(json.dumps(final_items, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Đã lưu vào {OUT_PATH}")


if __name__ == "__main__":
    main()
