# -*- coding: utf-8 -*-
"""Build and validate data/grammar_n3.json with all 143 items across 21 groups."""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))

from n3_data.part1 import ITEMS_PART1
from n3_data.part2 import ITEMS_PART2
from n3_data.part3 import ITEMS_PART3

EXPECTED_GROUP_COUNTS = {
    1: 9, 2: 9, 3: 10, 4: 5, 5: 5, 6: 3, 7: 4,
    8: 4, 9: 4, 10: 10, 11: 5, 12: 8, 13: 6, 14: 3,
    15: 6, 16: 8, 17: 6, 18: 15, 19: 13, 20: 6, 21: 4,
}


def main():
    all_raw = ITEMS_PART1 + ITEMS_PART2 + ITEMS_PART3
    assert len(all_raw) == 143, f"Expected 143 items, got {len(all_raw)}"

    seen_nums = set()
    group_counts = {}
    out = []

    for idx, item in enumerate(all_raw, start=1):
        num = item["num"]
        assert num == idx, f"Expected num={idx}, got {num}"
        assert num not in seen_nums
        seen_nums.add(num)

        gid = item["group_id"]
        group_counts[gid] = group_counts.get(gid, 0) + 1

        for field in ("group_name", "pattern", "meaning", "core", "structure", "explanation", "comparison", "notes"):
            val = item.get(field, "").strip()
            assert val, f"Item {num} missing {field}"

        examples = item.get("examples", [])
        assert len(examples) >= 2, f"Item {num} has < 2 examples"
        for ex in examples:
            assert ex.get("jp", "").strip() and ex.get("vi", "").strip(), f"Item {num} has empty example"

        out.append({
            "id": 2000 + num,
            "level": "N3",
            "group_id": gid,
            "group_name": item["group_name"].strip(),
            "pattern": item["pattern"].strip(),
            "meaning": item["meaning"].strip(),
            "core": item["core"].strip(),
            "structure": item["structure"].strip(),
            "explanation": item["explanation"].strip(),
            "examples": [{"jp": ex["jp"].strip(), "vi": ex["vi"].strip()} for ex in examples],
            "comparison": item["comparison"].strip(),
            "notes": item["notes"].strip(),
        })

    assert group_counts == EXPECTED_GROUP_COUNTS, f"Group mismatch: {group_counts}"

    out_path = ROOT / "data" / "grammar_n3.json"
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: wrote {len(out)} N3 grammar points across {len(group_counts)} groups to {out_path}")


if __name__ == "__main__":
    main()
