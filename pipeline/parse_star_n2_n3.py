#!/usr/bin/env python3
"""
Parse 240-cau-dien-sao-N2.pdf and 260-cau-dien-sao-N3 dao_duy_lap.pdf
into data/star_n2.json and data/star_n3.json matching StarQuestionItem.
"""

import itertools
import json
import re
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parent.parent


def clean_ws(s: str) -> str:
    return re.sub(r"\s+", " ", s).strip()


def normalize_jp(s: str) -> str:
    # Remove spaces and fullwidth spaces for matching
    return re.sub(r"[\s　]+", "", s)


def solve_order_and_star(prefix: str, suffix: str, choices: list[str], full_sentence: str, answer_1based: int):
    """
    Given prefix, suffix, 4 choices, full_sentence, and 1-based answer (the choice placed in ★),
    find the exact 0-based permutation `order` and 1-based `star` position (1..4).
    """
    norm_full = normalize_jp(full_sentence)
    norm_pre = normalize_jp(prefix)
    norm_suf = normalize_jp(suffix)

    # Extract middle segment between prefix and suffix
    mid = norm_full
    if norm_pre and mid.startswith(norm_pre):
        mid = mid[len(norm_pre):]
    if norm_suf and mid.endswith(norm_suf):
        mid = mid[:-len(norm_suf)]

    norm_choices = [normalize_jp(c) for c in choices]

    # Try exact match against middle segment first
    for perm in itertools.permutations(range(4)):
        joined = "".join(norm_choices[i] for i in perm)
        if joined == mid:
            star_pos = perm.index(answer_1based - 1) + 1
            return list(perm), star_pos

    # Try exact match of prefix + joined + suffix == full
    for perm in itertools.permutations(range(4)):
        joined = norm_pre + "".join(norm_choices[i] for i in perm) + norm_suf
        if joined == norm_full:
            star_pos = perm.index(answer_1based - 1) + 1
            return list(perm), star_pos

    # Try substring match inside full_sentence (ignoring minor punctuation diffs like 。 or 、)
    strip_punct = lambda s: re.sub(r"[。、！？「」『』（）\(\)\s　・,.\-]", "", s)
    full_np = strip_punct(norm_full)
    choices_np = [strip_punct(c) for c in choices]
    for perm in itertools.permutations(range(4)):
        joined = "".join(choices_np[i] for i in perm)
        if joined in full_np:
            star_pos = perm.index(answer_1based - 1) + 1
            return list(perm), star_pos

    # Fallback: find permutation whose 4 choices appear in order in full_np with minimal total gap
    best_perm = None
    best_gap = 10**9
    for perm in itertools.permutations(range(4)):
        pos = 0
        total_gap = 0
        ok = True
        first_pos = None
        for idx_i, ci in enumerate(perm):
            tok = choices_np[ci]
            found_at = full_np.find(tok, pos)
            if found_at == -1:
                ok = False
                break
            if idx_i == 0:
                first_pos = found_at
            else:
                total_gap += (found_at - pos)
            pos = found_at + len(tok)
        if ok and total_gap < best_gap:
            best_gap = total_gap
            best_perm = perm

    if best_perm is not None and best_gap <= 8:
        star_pos = best_perm.index(answer_1based - 1) + 1
        return list(best_perm), star_pos

    return None, None


def parse_star_n2():
    pdf_path = ROOT / "docs/source_pdfs/N2/240-cau-dien-sao-N2.pdf"
    doc = pymupdf.open(pdf_path)

    # Collect all text lines from content pages (skip cover/intro and answer table at end)
    # First find where questions end (look for answer table / 解答一覧)
    all_lines = []
    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if "正答一覧" in txt or "解答一覧" in txt or "Bảng đáp án" in txt or "検品表" in txt:
            break
        lines = [ln.strip() for ln in txt.splitlines()]
        # Filter headers/footers
        for ln in lines:
            if not ln:
                continue
            if re.match(r"^ĐÀ\s*O\s+D\s*U\s*Y\s+L\s*ẬP$", ln):
                continue
            if ln in ("★", "問題9", "文の組み立て"):
                continue
            if ln.startswith("次の文の ★") or ln.startswith("Chọn một trong 4"):
                continue
            if re.match(r"^第.+部", ln) or re.match(r"^Câu\s+\d+\s*[–-]\s*\d+$", ln):
                continue
            if re.match(r"^\d{1,3}$", ln) and int(ln) == pno + 1:
                # Could be page number OR question number! Keep carefully.
                pass
            all_lines.append((pno + 1, ln))

    # Better: parse page-by-page using exact block structure!
    items = []
    seen_qnums = set()

    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        if any(k in txt for k in ["正答一覧", "解答一覧", "検品表", "問 001"]):
            # Check if it's the answer table at the end
            if "問 001" in txt and "問 002" in txt:
                break
        # Remove footer page number at very end
        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]
        # Strip trailing footer: ĐÀ O D U Y L ẬP and page num
        while lines and (
            re.match(r"^ĐÀ\s*O\s+D\s*U\s*Y\s+L\s*ẬP$", lines[-1])
            or lines[-1] == str(pno + 1)
            or lines[-1] == "★"
        ):
            lines.pop()

        # Find indices of each question header: a line with just an integer followed by "文の組み立て"
        q_starts = []
        for idx in range(len(lines) - 1):
            if re.match(r"^\d{1,3}$", lines[idx]) and lines[idx + 1] == "文の組み立て":
                qnum = int(lines[idx])
                if 1 <= qnum <= 240 and qnum not in seen_qnums:
                    q_starts.append((idx, qnum))

        for k, (start_idx, qnum) in enumerate(q_starts):
            end_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(lines)
            chunk = lines[start_idx + 2:end_idx]

            # Find options 1..4 and 正解
            opt_idx = {}
            seikai_idx = None
            for ci, line in enumerate(chunk):
                m_opt = re.match(r"^([1-4])\s+(.+)$", line)
                if m_opt and seikai_idx is None:
                    onum = int(m_opt.group(1))
                    if onum not in opt_idx:
                        opt_idx[onum] = (ci, m_opt.group(2).strip())
                if line.startswith("正解 ") and seikai_idx is None:
                    seikai_idx = ci

            if len(opt_idx) != 4 or seikai_idx is None:
                print(f"[N2 WARN] q={qnum} p={pno+1}: opts={len(opt_idx)} seikai={seikai_idx}")
                continue

            first_opt_ci = min(v[0] for v in opt_idx.values())
            sent_lines = [l for l in chunk[:first_opt_ci] if l != "★"]
            choices = [opt_idx[i][1] for i in range(1, 5)]

            # Extract answer & full sentence from 正解 line (might wrap to next line before 型)
            seikai_lines = [chunk[seikai_idx]]
            j = seikai_idx + 1
            while j < len(chunk) and chunk[j] not in ("型", "本質", "コツ", "訳", "検品注記"):
                seikai_lines.append(chunk[j])
                j += 1
            seikai_text = "".join(seikai_lines)
            m_ans = re.match(r"^正解\s*([1-4])\s*(.+)$", seikai_text)
            if not m_ans:
                print(f"[N2 WARN] q={qnum} bad seikai: {seikai_text}")
                continue
            answer = int(m_ans.group(1))
            full_sentence = m_ans.group(2).strip()

            # Extract 型, 本質, コツ, 訳
            sections = {}
            cur_sec = None
            for ci in range(j, len(chunk)):
                ln = chunk[ci]
                if ln in ("型", "本質", "コツ", "訳"):
                    cur_sec = ln
                    sections[cur_sec] = []
                elif ln.startswith("検品注記"):
                    cur_sec = None
                elif cur_sec:
                    sections[cur_sec].append(ln)

            kata = clean_ws(" ".join(sections.get("型", [])))
            honshitsu = clean_ws(" ".join(sections.get("本質", [])))
            kotsu = clean_ws(" ".join(sections.get("コツ", [])))
            yaku = clean_ws(" ".join(sections.get("訳", [])))

            # Determine prefix and suffix from sent_lines + full_sentence
            if len(sent_lines) == 1:
                s0 = sent_lines[0]
                # Could be all suffix (blank at start) or all prefix (blank at end) or split with spaces
                if normalize_jp(full_sentence).startswith(normalize_jp(s0)):
                    prefix, suffix = s0, ""
                elif normalize_jp(full_sentence).endswith(normalize_jp(s0)):
                    prefix, suffix = "", s0
                else:
                    # Try splitting on whitespace
                    parts = re.split(r"[\s　]+", s0, maxsplit=1)
                    if len(parts) == 2:
                        prefix, suffix = parts[0], parts[1]
                    else:
                        prefix, suffix = s0, ""
            elif len(sent_lines) >= 2:
                # Try matching prefix from start and suffix from end
                prefix = sent_lines[0]
                suffix = "".join(sent_lines[1:])
                if not normalize_jp(full_sentence).startswith(normalize_jp(prefix)):
                    # Maybe all lines are suffix?
                    joined_all = "".join(sent_lines)
                    if normalize_jp(full_sentence).endswith(normalize_jp(joined_all)):
                        prefix, suffix = "", joined_all
            else:
                prefix, suffix = "", ""

            order, star = solve_order_and_star(prefix, suffix, choices, full_sentence, answer)
            if order is None:
                # Recompute prefix/suffix by finding where choices appear in full_sentence
                norm_full = normalize_jp(full_sentence)
                norm_choices = [normalize_jp(c) for c in choices]
                found = False
                for perm in itertools.permutations(range(4)):
                    mid = "".join(norm_choices[i] for i in perm)
                    pos = norm_full.find(mid)
                    if pos != -1:
                        prefix = norm_full[:pos]
                        suffix = norm_full[pos + len(mid):]
                        order = list(perm)
                        star = perm.index(answer - 1) + 1
                        found = True
                        break
                if not found:
                    print(f"[N2 ORDER FAIL] q={qnum} full={full_sentence} choices={choices}")
                    order = [0, 1, 2, 3]
                    star = answer

            expl_parts = []
            if kata:
                expl_parts.append(f"Mẫu: {kata}")
            if honshitsu:
                expl_parts.append(honshitsu)
            if kotsu:
                expl_parts.append(f"Mẹo: {kotsu}")

            seen_qnums.add(qnum)
            items.append({
                "id": 1000 + qnum,
                "level": "N2",
                "part": (qnum - 1) // 40 + 1,
                "prefix": prefix,
                "suffix": suffix,
                "choices": choices,
                "order": order,
                "star": star,
                "answer": answer,
                "full_sentence": full_sentence,
                "meaning": yaku,
                "explanation": " | ".join(expl_parts),
            })

    items.sort(key=lambda x: x["id"])
    print(f"N2 Star parsed: {len(items)}/240")
    out_path = ROOT / "data/star_n2.json"
    out_path.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
    return items


def parse_star_n3():
    pdf_path = ROOT / "docs/source_pdfs/N3/260-cau-dien-sao-N3 dao_duy_lap.pdf"
    doc = pymupdf.open(pdf_path)

    items = []
    seen_qnums = set()

    for pno in range(2, len(doc)):
        txt = doc[pno].get_text("text")
        # Stop at answer table at end
        if "問 001" in txt or "問 131" in txt or "正答一覧" in txt:
            if "選択肢" not in txt:
                break

        lines = [ln.strip() for ln in txt.splitlines() if ln.strip()]

        # Collect 正解 answers on this page (they appear at the bottom in order!)
        # In N3 PDF, each question has a "正解\n<digit>" block at the bottom of the page
        seikai_list = []
        for idx in range(len(lines) - 1):
            if lines[idx] == "正解" and re.match(r"^[1-4]$", lines[idx + 1]):
                seikai_list.append(int(lines[idx + 1]))

        # Find question headers: 問0 0 1 or 問001
        q_starts = []
        for idx, ln in enumerate(lines):
            m = re.match(r"^問\s*(\d)\s*(\d)\s*(\d)$", ln)
            if m:
                qnum = int(m.group(1) + m.group(2) + m.group(3))
                if 1 <= qnum <= 260 and qnum not in seen_qnums:
                    q_starts.append((idx, qnum))

        if len(q_starts) != len(seikai_list) and q_starts:
            print(f"[N3 PAGE MISMATCH] p={pno+1}: qs={[q[1] for q in q_starts]} seikai={seikai_list}")

        for k, (start_idx, qnum) in enumerate(q_starts):
            end_idx = q_starts[k + 1][0] if k + 1 < len(q_starts) else len(lines)
            chunk = lines[start_idx + 1:end_idx]

            # Stop chunk before bottom metadata (01, 第一部, 正解, ĐÀO DU Y L ẬP)
            clean_chunk = []
            for ln in chunk:
                if ln in ("正解", "匠", "星", "問", "題", "第一部", "第二部") or ln.startswith("ĐÀO DU") or ln.startswith("2 6 0"):
                    break
                clean_chunk.append(ln)

            # Find 選択肢, 完成, 型, 本質, 訳
            try:
                idx_sentaku = clean_chunk.index("選択肢")
            except ValueError:
                print(f"[N3 WARN] q={qnum} p={pno+1}: no 選択肢")
                continue

            sent_lines = [l for l in clean_chunk[:idx_sentaku] if l != "★"]

            # Parse 4 options between 選択肢 and 完成
            try:
                idx_kansei = clean_chunk.index("完成")
            except ValueError:
                print(f"[N3 WARN] q={qnum} p={pno+1}: no 完成")
                continue

            opt_block = clean_chunk[idx_sentaku + 1:idx_kansei]
            choices = []
            cur_choice = None
            for line in opt_block:
                if re.match(r"^[1-4]$", line):
                    if cur_choice is not None:
                        choices.append(cur_choice)
                    cur_choice = ""
                else:
                    m_inline = re.match(r"^[1-4]\s+(.+)$", line)
                    if m_inline:
                        if cur_choice is not None:
                            choices.append(cur_choice)
                        cur_choice = m_inline.group(1)
                    elif cur_choice is not None:
                        cur_choice += line
            if cur_choice is not None:
                choices.append(cur_choice)

            if len(choices) != 4:
                print(f"[N3 WARN] q={qnum} p={pno+1}: choices={choices}")
                continue

            # Parse sections: 完成, 型, 本質, 訳
            sections = {}
            cur_sec = "完成"
            sections[cur_sec] = []
            for ln in clean_chunk[idx_kansei + 1:]:
                if ln in ("型", "本質", "訳", "コツ"):
                    cur_sec = ln
                    sections[cur_sec] = []
                elif re.match(r"^0\d$", ln) or ln.startswith("❖") or ln.startswith("配点"):
                    break
                else:
                    sections[cur_sec].append(ln)

            full_sentence = "".join(sections.get("完成", [])).strip()
            kata = clean_ws(" ".join(sections.get("型", [])))
            honshitsu = clean_ws(" ".join(sections.get("本質", [])))
            yaku = clean_ws(" ".join(sections.get("訳", [])))

            answer = seikai_list[k] if k < len(seikai_list) else 1

            # Determine prefix / suffix
            if len(sent_lines) == 1:
                s0 = sent_lines[0]
                if normalize_jp(full_sentence).startswith(normalize_jp(s0)):
                    prefix, suffix = s0, ""
                elif normalize_jp(full_sentence).endswith(normalize_jp(s0)):
                    prefix, suffix = "", s0
                else:
                    prefix, suffix = s0, ""
            elif len(sent_lines) >= 2:
                prefix = sent_lines[0]
                suffix = "".join(sent_lines[1:])
            else:
                prefix, suffix = "", ""

            order, star = solve_order_and_star(prefix, suffix, choices, full_sentence, answer)
            if order is None:
                norm_full = normalize_jp(full_sentence)
                norm_choices = [normalize_jp(c) for c in choices]
                found = False
                for perm in itertools.permutations(range(4)):
                    mid = "".join(norm_choices[i] for i in perm)
                    pos = norm_full.find(mid)
                    if pos != -1:
                        prefix = norm_full[:pos]
                        suffix = norm_full[pos + len(mid):]
                        order = list(perm)
                        star = perm.index(answer - 1) + 1
                        found = True
                        break
                if not found:
                    print(f"[N3 ORDER FAIL] q={qnum} full={full_sentence} choices={choices}")
                    order = [0, 1, 2, 3]
                    star = answer

            expl_parts = []
            if kata:
                expl_parts.append(f"Mẫu: {kata}")
            if honshitsu:
                expl_parts.append(honshitsu)

            seen_qnums.add(qnum)
            items.append({
                "id": 2000 + qnum,
                "level": "N3",
                "part": (qnum - 1) // 40 + 1,
                "prefix": prefix,
                "suffix": suffix,
                "choices": choices,
                "order": order,
                "star": star,
                "answer": answer,
                "full_sentence": full_sentence,
                "meaning": yaku,
                "explanation": " | ".join(expl_parts),
            })

    items.sort(key=lambda x: x["id"])
    print(f"N3 Star parsed: {len(items)}/260")
    out_path = ROOT / "data/star_n3.json"
    out_path.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
    return items


if __name__ == "__main__":
    parse_star_n2()
    parse_star_n3()
