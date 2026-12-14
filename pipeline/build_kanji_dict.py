#!/usr/bin/env python3
"""
Build a single compact, comprehensive Kanji-word -> [furigana, han_viet] dictionary
covering EVERY Kanji word across all datasets in data/*.json:
- grammar_n1/2/3.json
- grammar_n1/2_quiz.json
- star_n1/2/3.json
- vocab_n1/2/3*.json
- grammar_n1_reading.json
- dokkai_n1_tettei.json, dokkai_n1_tonghop.json, dokkai_n2.json
- tap_reading.json

Saved to data/kanji_word_dict.json (served via static /api/kanji-dict on Vercel CDN).
"""

import json
import re
from pathlib import Path
import pykakasi

from enrich_furigana_hanviet import build_hanviet_dict

ROOT = Path(__file__).resolve().parent.parent
PURE_KANJI_RE = re.compile(r"[\u4e00-\u9fff]")


def extract_all_jp_strings(obj, out: list[str]):
    if isinstance(obj, str):
        if PURE_KANJI_RE.search(obj):
            out.append(obj)
    elif isinstance(obj, list):
        for item in obj:
            extract_all_jp_strings(item, out)
    elif isinstance(obj, dict):
        for k, v in obj.items():
            # Skip already-generated ruby/translation/explanation Vietnamese fields if desired,
            # but keeping all strings containing Kanji ensures 100% coverage even in explanations!
            if k in ("ruby", "hv"):
                continue
            extract_all_jp_strings(v, out)


def main():
    hv_map = build_hanviet_dict()
    kks = pykakasi.kakasi()

    all_strings: list[str] = []
    json_files = sorted((ROOT / "data").glob("*.json"))
    for jf in json_files:
        if jf.name in ("kanji_hanviet.json", "kanji_word_dict.json"):
            continue
        data = json.loads(jf.read_text(encoding="utf-8"))
        extract_all_jp_strings(data, all_strings)

    print(f"Scanning {len(all_strings)} Japanese strings across {len(json_files)} JSON files...")

    # Map: word -> [furigana, han_viet]
    word_dict: dict[str, list[str]] = {}

    for text in all_strings:
        for item in kks.convert(text):
            orig = item["orig"]
            hira = item["hira"]
            if not orig or not PURE_KANJI_RE.search(orig):
                continue

            # Strip leading hiragana prefix if any (e.g. お見舞い -> 見舞い, お酒 -> 酒)
            full_word = orig
            full_hira = hira
            m_pre = re.match(r"^([\u3040-\u309f]+)([\u4e00-\u9fff々].*)$", full_word)
            if m_pre and full_hira.startswith(m_pre.group(1)) and len(full_hira) > len(m_pre.group(1)):
                full_word = m_pre.group(2)
                full_hira = full_hira[len(m_pre.group(1)):]

            if not PURE_KANJI_RE.search(full_word) or len(full_word) > 12:
                continue

            # 1) Always store FULL word with okurigana (e.g. 見舞い -> みまい, 食べる -> たべる)
            if full_word not in word_dict:
                hvs = [hv_map.get(c, "") for c in full_word if PURE_KANJI_RE.match(c)]
                hv_str = " ".join(x for x in hvs if x)
                word_dict[full_word] = [full_hira if full_hira != full_word else "", hv_str]

            # 2) Also store pure-Kanji stem as fallback for other conjugations
            m_okuri = re.match(r"^(.+[\u4e00-\u9fff々])([\u3040-\u309f]+)$", full_word)
            if m_okuri and full_hira.endswith(m_okuri.group(2)) and len(full_hira) > len(m_okuri.group(2)):
                stem = m_okuri.group(1)
                stem_hira = full_hira[: -len(m_okuri.group(2))]
                if stem not in word_dict and PURE_KANJI_RE.search(stem):
                    hvs = [hv_map.get(c, "") for c in stem if PURE_KANJI_RE.match(c)]
                    hv_str = " ".join(x for x in hvs if x)
                    word_dict[stem] = [stem_hira if stem_hira != stem else "", hv_str]

            # 3) Ensure every single Kanji char has a fallback entry
            for ch in full_word:
                if PURE_KANJI_RE.match(ch) and ch not in word_dict:
                    single_conv = kks.convert(ch)
                    ch_hira = single_conv[0]["hira"] if single_conv else ""
                    word_dict[ch] = [ch_hira if ch_hira != ch else "", hv_map.get(ch, "")]

    out_path = ROOT / "data/kanji_word_dict.json"
    out_path.write_text(json.dumps(word_dict, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size_kb = out_path.stat().st_size / 1024
    with_hv = sum(1 for v in word_dict.values() if v[1])
    print(f"Saved data/kanji_word_dict.json: {len(word_dict)} entries ({size_kb:.1f} KB), with Hán Việt: {with_hv} ({with_hv/max(1,len(word_dict))*100:.1f}%)")


if __name__ == "__main__":
    main()
