# -*- coding: utf-8 -*-
"""Merge transcribed N3 Shinkanzen Mindmap (IMG_2966..2979) into data/grammar_n3.json,
prioritizing Mindmap Vietnamese translations, structures, and examples."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCRATCH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/741a51e7-013d-4cdc-8351-bb51277fbb4f/scratch"
)


def clean_vi(s: str) -> str:
    if not s:
        return ""
    s = s.replace("\r\n", "\n").strip()
    # Clean minor spacing/punctuation typos from OCR/mindmap
    s = s.replace("Tuy thuộc vào", "Tùy thuộc vào")
    s = s.replace("Trong Khi đang", "Trong khi đang")
    s = s.replace("（", "(").replace("）", ")")
    s = re.sub(r"\s*,\s*$", "", s)
    s = re.sub(r" +", " ", s)
    return s.strip()


def clean_jp(s: str) -> str:
    if not s:
        return ""
    s = s.strip()
    # Fix typo in mindmap IMG_2973: 私に変えるわけがない -> 私に買えるわけがない (mua nổi)
    s = s.replace("私に変えるわけがない", "私に買えるわけがない")
    return s


def main():
    p1 = json.loads((SCRATCH / "mindmap_part1.json").read_text(encoding="utf-8"))
    p2 = json.loads((SCRATCH / "mindmap_part2.json").read_text(encoding="utf-8"))
    all_mm = p1 + p2

    # First 49 items map 1-to-1 to id 2001..2049
    mm_1_49 = all_mm[:49]
    mm_keigo = all_mm[49:]  # IMG_2977 (13), IMG_2978 (9), IMG_2979 (7+2)

    n3_path = ROOT / "data" / "grammar_n3.json"
    n3_data = json.loads(n3_path.read_text(encoding="utf-8"))
    by_id = {x["id"]: x for x in n3_data}

    diffs = []

    for idx, mm in enumerate(mm_1_49, start=1):
        gid = 2000 + idx
        item = by_id[gid]
        old_meaning = item["meaning"]

        new_meaning = clean_vi(mm.get("meaning_vi", ""))
        if new_meaning:
            # Collapse multi-line meaning into clean single line separated by " / " for Flashcard & Browse display
            lines = [ln.strip() for ln in new_meaning.split("\n") if ln.strip()]
            formatted_meaning = " / ".join(lines)
            if formatted_meaning != old_meaning:
                diffs.append((idx, item["pattern"], old_meaning, formatted_meaning))
            item["meaning"] = formatted_meaning

        mm_struct = (mm.get("structure") or "").strip()
        if mm_struct:
            item["structure"] = mm_struct.replace("\n", " ｜ ")

        mm_expl = clean_vi(mm.get("explanation_vi", ""))
        if mm_expl:
            item["explanation"] = f"{mm_expl} — {item['explanation']}" if mm_expl not in item["explanation"] else item["explanation"]

        mm_notes = clean_vi(mm.get("notes_vi", ""))
        if mm_notes:
            item["notes"] = f"[Mindmap] {mm_notes} | {item['notes']}"

        # Prioritize Mindmap examples first; keep 1 existing example if Mindmap has only 1
        mm_examples = []
        for ex in (mm.get("examples") or []):
            jp = clean_jp(ex.get("jp", ""))
            vi = clean_vi(ex.get("vi", ""))
            if jp and vi:
                mm_examples.append({"jp": jp, "vi": vi})

        if mm_examples:
            existing = item.get("examples") or []
            merged_ex = list(mm_examples)
            if len(merged_ex) < 2 and existing:
                # Append first non-duplicate existing example
                for ex in existing:
                    if ex["jp"] not in {m["jp"] for m in merged_ex}:
                        merged_ex.append(ex)
                        break
            item["examples"] = merged_ex

    # Merge Keigo (id 2050..2053) from IMG_2977..2979
    sonkei = [x for x in mm_keigo if x.get("source_image") == "IMG_2977.jpeg"]
    kenjou1 = [x for x in mm_keigo if x.get("source_image") == "IMG_2978.jpeg"]
    img79 = [x for x in mm_keigo if x.get("source_image") == "IMG_2979.jpeg"]
    kenjou2 = img79[:7]
    teinei = img79[7:]

    def merge_keigo_group(gid: int, entries: list[dict], max_ex: int = 4):
        item = by_id[gid]
        mm_ex = []
        summary_parts = []
        for e in entries:
            pat = (e.get("pattern") or "").strip()
            ex_list = e.get("examples") or []
            if pat and ex_list:
                first_jp = clean_jp(ex_list[0].get("jp", ""))
                first_vi = clean_vi(ex_list[0].get("vi", ""))
                if first_jp and first_vi:
                    summary_parts.append(f"{pat}: {first_jp}")
                    if len(mm_ex) < max_ex:
                        mm_ex.append({"jp": first_jp, "vi": first_vi})
        if mm_ex:
            item["examples"] = mm_ex
        if summary_parts:
            item["notes"] = "[Bảng Mindmap] " + " ・ ".join(summary_parts[:8])

    merge_keigo_group(2050, sonkei, max_ex=4)
    merge_keigo_group(2051, kenjou1, max_ex=4)
    merge_keigo_group(2052, kenjou2, max_ex=4)
    merge_keigo_group(2053, teinei, max_ex=2)

    n3_path.write_text(json.dumps(n3_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated 53 N3 patterns (id 2001..2053) from 14 Mindmap images. Meaning diffs: {len(diffs)}")
    for idx, pat, old_m, new_m in diffs[:15]:
        print(f"  #{idx:03d} {pat}: [{old_m}] -> [{new_m}]")


if __name__ == "__main__":
    main()
