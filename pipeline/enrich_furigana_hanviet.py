#!/usr/bin/env python3
"""
Build Kanji -> Hán Việt dictionary from Unicode Unihan (kVietnamese + kJapaneseOldVariant/kTraditionalVariant/etc.)
and enrich every example sentence in data/grammar_n1.json, data/grammar_n2.json, data/grammar_n3.json
with `ruby`: [{ "t": "...", "r": "hiragana", "hv": "HÁN VIỆT" }]
using pykakasi + Unihan Hán Việt.
"""

import io
import json
import re
import urllib.request
import zipfile
from pathlib import Path
import pykakasi

ROOT = Path(__file__).resolve().parent.parent
KANJI_RE = re.compile(r"[\u4e00-\u9fff々]")
PURE_KANJI_RE = re.compile(r"[\u4e00-\u9fff]")

# Common Japanese Kanji where Unihan primary kVietnamese might be missing or less common in Vietnamese JLPT study
MANUAL_HV_OVERRIDES = {
    "実": "THỰC",
    "験": "NGHIỆM",
    "浄": "TỊNH",
    "環": "HOÀN",
    "経": "KINH",
    "済": "TẾ",
    "読": "ĐỘC",
    "聞": "VĂN",
    "駅": "DỊCH",
    "広": "QUẢNG",
    "転": "CHUYỂN",
    "売": "MẠI",
    "働": "ĐỘNG",
    "込": "NHẬP",
    "畑": "ĐIỀN",
    "辻": "THẬP",
    "枠": "KHUNG",
    "峠": "ĐÈO",
    "匂": "MÙI",
    "噂": "TÔN",
    "嘘": "HƯ",
    "曖": "ÁI",
    "昧": "MUỘI",
    "捗": "TRÁC",
    "揃": "TIỄN",
    "繋": "HỆ",
    "戻": "LỆ",
    "払": "PHẤT",
    "抜": "BẠT",
    "扱": "TRÁP",
    "届": "GIỚI",
    "遅": "TRÌ",
    "違": "VI",
    "辺": "BIÊN",
    "訳": "DỊCH",
    "証": "CHỨNG",
    "絵": "HỘI",
    "続": "TỤC",
    "総": "TỔNG",
    "練": "LUYỆN",
    "縄": "THẰNG",
    "縦": "TUNG",
    "繊": "TIÊM",
    "聴": "THÍNH",
    "職": "CHỨC",
    "蔵": "TÀNG",
    "薬": "DƯỢC",
    "処": "XỬ",
    "観": "QUAN",
    "覚": "GIÁC",
    "触": "XÚC",
    "訳": "DỊCH",
    "譲": "NHƯỢNG",
    "豊": "PHONG",
    "賛": "TÁN",
    "贈": "TẶNG",
    "軽": "KHINH",
    "辞": "TỪ",
    "込": "NHẬP",
    "逃": "ĐÀO",
    "透": "THẤU",
    "逓": "ĐỆ",
    "違": "VI",
    "遠": "VIỄN",
    "適": "THÍCH",
    "遭": "TAO",
    "選": "TUYỂN",
    "遺": "DI",
    "還": "HOÀN",
    "郷": "HƯƠNG",
    "酔": "TÚY",
    "釈": "THÍCH",
    "鉄": "THIẾT",
    "鉱": "KHOÁNG",
    "銭": "TIỀN",
    "録": "LỤC",
    "鎮": "TRẤN",
    "闘": "ĐẤU",
    "陥": "HÃM",
    "随": "TÙY",
    "険": "HIỂM",
    "隠": "ẨN",
    "雑": "TẠP",
    "難": "NAN",
    "霊": "LINH",
    "静": "TĨNH",
    "響": "HƯỞNG",
    "類": "LOẠI",
    "顕": "HIỂN",
    "顔": "NHAN",
    "願": "NGUYỆN",
    "頼": "LẠI",
    "額": "NGẠCH",
    "騒": "TAO",
    "験": "NGHIỆM",
    "髄": "TỦY",
    "髪": "PHÁT",
    "鮮": "TIÊN",
    "鶏": "KÊ",
    "黒": "HẮC",
    "黙": "MẶC",
    "子": "TỬ",
    "行": "HÀNH",
    "楽": "LẠC",
    "長": "TRƯỜNG",
    "問": "VẤN",
    "何": "HÀ",
    "者": "GIẢ",
    "題": "ĐỀ",
    "食": "THỰC",
    "雨": "VŨ",
    "電": "ĐIỆN",
    "帰": "QUY",
    "以": "DĨ",
    "努": "NỖ",
    "優": "ƯU",
    "直": "TRỰC",
    "際": "TẾ",
    "暑": "THỬ",
    "婚": "HÔN",
    "席": "TỊCH",
    "雪": "TUYẾT",
    "震": "CHẤN",
    "父": "PHỤ",
    "酒": "TỬU",
    "笑": "TIẾU",
    "嬉": "HI",
    "夏": "HẠ",
    "夢": "MỘNG",
    "春": "XUÂN",
    "鳴": "MINH",
    "寝": "TẨM",
    "誰": "THÙY",
    "率": "SUẤT",
    "申": "THÂN",
    "昼": "TRÚ",
    "町": "ĐINH",
    "愛": "ÁI",
    "暖": "NOÃN",
    "寺": "TỰ",
    "薄": "BẠC",
    "崩": "BĂNG",
    "宅": "TRẠCH",
    "祖": "TỔ",
    "舗": "PHỐ",
    "齢": "LINH",
    "龍": "LONG",
    "竜": "LONG",
}


def build_hanviet_dict() -> dict[str, str]:
    cache_zip = Path("/tmp/Unihan.zip")
    if not cache_zip.exists():
        print("Downloading Unihan.zip...")
        url = "https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        cache_zip.write_bytes(urllib.request.urlopen(req, timeout=25).read())

    z = zipfile.ZipFile(cache_zip)
    hv: dict[str, str] = {}

    for line in z.read("Unihan_Readings.txt").decode("utf-8").splitlines():
        if "\tkVietnamese\t" in line:
            cp, _, val = line.split("\t")
            ch = chr(int(cp[2:], 16))
            hv[ch] = val.split()[0].upper()

    edges: list[tuple[str, str]] = []
    for line in z.read("Unihan_Variants.txt").decode("utf-8").splitlines():
        if line.startswith("#") or "\t" not in line:
            continue
        cp, rel, val = line.split("\t")
        if rel in (
            "kJapaneseOldVariant",
            "kJapaneseNewVariant",
            "kTraditionalVariant",
            "kSimplifiedVariant",
            "kZVariant",
            "kSemanticVariant",
        ):
            ch = chr(int(cp[2:], 16))
            for tok in val.split():
                t_cp = tok.split("<")[0]
                if t_cp.startswith("U+"):
                    edges.append((ch, chr(int(t_cp[2:], 16))))

    for _ in range(4):
        for a, b in edges:
            if a not in hv and b in hv:
                hv[a] = hv[b]
            elif b not in hv and a in hv:
                hv[b] = hv[a]

    hv.update(MANUAL_HV_OVERRIDES)
    print(f"Total Hán Việt dictionary entries: {len(hv)}")
    return hv


def to_ruby_tokens(text: str, kks: pykakasi.kakasi, hv_map: dict[str, str]) -> list[dict]:
    """
    Convert a Japanese sentence into ruby tokens:
    [{ "t": "慎重", "r": "しんちょう", "hv": "THẬN TRỌNG" }, { "t": "に" }, ...]
    Merges adjacent non-kanji tokens so JSON stays compact!
    """
    converted = kks.convert(text)
    tokens: list[dict] = []

    for item in converted:
        orig = item["orig"]
        hira = item["hira"]
        if not orig:
            continue

        if PURE_KANJI_RE.search(orig):
            # Split trailing okurigana cleanly if orig ends with hiragana (e.g. 食べる -> 食(た) + べる)
            m_okuri = re.match(r"^(.+[\u4e00-\u9fff々])([\u3040-\u309f]+)$", orig)
            if m_okuri and hira.endswith(m_okuri.group(2)) and len(hira) > len(m_okuri.group(2)):
                kanji_part = m_okuri.group(1)
                okuri_part = m_okuri.group(2)
                kanji_hira = hira[: -len(okuri_part)]

                hvs = [hv_map.get(c, "") for c in kanji_part if PURE_KANJI_RE.match(c)]
                hv_str = " ".join(x for x in hvs if x)
                tok = {"t": kanji_part, "r": kanji_hira}
                if hv_str:
                    tok["hv"] = hv_str
                tokens.append(tok)

                if tokens and "r" not in tokens[-1] and "hv" not in tokens[-1]:
                    tokens[-1]["t"] += okuri_part
                else:
                    tokens.append({"t": okuri_part})
            else:
                hvs = [hv_map.get(c, "") for c in orig if PURE_KANJI_RE.match(c)]
                hv_str = " ".join(x for x in hvs if x)
                tok = {"t": orig}
                if hira and hira != orig:
                    tok["r"] = hira
                if hv_str:
                    tok["hv"] = hv_str
                tokens.append(tok)
        else:
            if tokens and "r" not in tokens[-1] and "hv" not in tokens[-1]:
                tokens[-1]["t"] += orig
            else:
                tokens.append({"t": orig})

    return tokens


def main():
    hv_map = build_hanviet_dict()
    kks = pykakasi.kakasi()

    used_kanji = set()
    total_examples = 0
    total_kanji_tokens = 0
    with_hv_tokens = 0

    for fname in ["grammar_n1.json", "grammar_n2.json", "grammar_n3.json"]:
        path = ROOT / "data" / fname
        data = json.loads(path.read_text(encoding="utf-8"))
        for g in data:
            for ex in g.get("examples", []):
                jp = ex.get("jp", "")
                if not jp:
                    continue
                # Strip leading numbered circle only for ruby? Keep exact text!
                ruby = to_ruby_tokens(jp, kks, hv_map)
                ex["ruby"] = ruby
                total_examples += 1
                for tok in ruby:
                    if PURE_KANJI_RE.search(tok["t"]):
                        total_kanji_tokens += 1
                        if tok.get("hv"):
                            with_hv_tokens += 1
                        for ch in tok["t"]:
                            if PURE_KANJI_RE.match(ch):
                                used_kanji.add(ch)
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Enriched {fname}: {len(data)} grammar points")

    # Save compact Hán Việt dictionary for all used Kanji + Jōyō/common Kanji (for client-side reuse)
    compact_hv = {ch: hv_map[ch] for ch in sorted(hv_map.keys()) if ch in used_kanji or ch in MANUAL_HV_OVERRIDES}
    (ROOT / "data/kanji_hanviet.json").write_text(
        json.dumps(compact_hv, ensure_ascii=False), encoding="utf-8"
    )
    print(
        f"Done! {total_examples} examples enriched | Kanji tokens: {total_kanji_tokens} | "
        f"With Hán Việt: {with_hv_tokens} ({with_hv_tokens/max(1,total_kanji_tokens)*100:.1f}%) | "
        f"Compact Hán Việt dict: {len(compact_hv)} chars"
    )


if __name__ == "__main__":
    main()
