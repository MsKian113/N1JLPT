import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type KanjiWordDict = Record<string, [string, string]>;
type KanjiHanVietMap = Record<string, string>;

let cachedHanViet: KanjiHanVietMap | null = null;
let cachedWordDict: KanjiWordDict | null = null;

function loadLocalDicts(): { hanViet: KanjiHanVietMap; wordDict: KanjiWordDict } {
  if (!cachedHanViet) {
    try {
      const p = path.join(process.cwd(), "data", "kanji_hanviet.json");
      cachedHanViet = JSON.parse(fs.readFileSync(p, "utf-8")) as KanjiHanVietMap;
    } catch {
      cachedHanViet = {};
    }
  }
  if (!cachedWordDict) {
    try {
      const p = path.join(process.cwd(), "data", "kanji_word_dict.json");
      cachedWordDict = JSON.parse(fs.readFileSync(p, "utf-8")) as KanjiWordDict;
    } catch {
      cachedWordDict = {};
    }
  }
  return { hanViet: cachedHanViet, wordDict: cachedWordDict };
}

const KANJI_RE = /[\u4e00-\u9fff]/g;

export interface DictWordMean {
  mean: string;
  kind?: string;
  examples?: Array<{ content: string; mean: string; transcription?: string }>;
}

export interface DictWordEntry {
  word: string;
  phonetic?: string;
  hanViet?: string;
  shortMean?: string;
  jlpt?: string;
  means: DictWordMean[];
  source: "mazii" | "jisho" | "local";
}

export interface DictKanjiEntry {
  kanji: string;
  hanViet?: string;
  kun?: string;
  on?: string;
  strokeCount?: number | string;
  level?: string;
  detail?: string;
  components?: Array<{ w: string; h: string }>;
  examples?: Array<{ w: string; p?: string; m?: string }>;
  source: "mazii" | "local";
}

export interface DictExampleEntry {
  content: string;
  mean: string;
  transcription?: string;
}

function getHanVietForWord(word: string, hanViet: KanjiHanVietMap): string {
  const chars = word.match(KANJI_RE);
  if (!chars || chars.length === 0) return "";
  const parts = chars.map((c) => hanViet[c] || "").filter(Boolean);
  return parts.join(" ");
}

async function fetchMazii(type: "word" | "kanji" | "example", query: string, limit = 12) {
  const res = await fetch("https://mazii.net/api/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 (compatible; JLPTMaster/1.0)",
    },
    body: JSON.stringify({
      dict: "javi",
      type,
      query,
      limit,
      page: 1,
    }),
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) return null;
  return (await res.json()) as Record<string, unknown>;
}

async function translateViQuick(text: string): Promise<string> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return text;
    const data = (await res.json()) as unknown[];
    const segs = Array.isArray(data[0]) ? (data[0] as Array<[string]>) : [];
    const out = segs.map((s) => s?.[0] || "").join("").trim();
    return out || text;
  } catch {
    return text;
  }
}

async function fetchJishoFallback(
  query: string,
  hanViet: KanjiHanVietMap
): Promise<DictWordEntry[]> {
  try {
    const res = await fetch(
      `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(query)}`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: Array<{
        jlpt?: string[];
        japanese?: Array<{ word?: string; reading?: string }>;
        senses?: Array<{ english_definitions?: string[]; parts_of_speech?: string[] }>;
      }>;
    };
    const items = (json.data || []).slice(0, 8);
    const results: DictWordEntry[] = [];
    for (const item of items) {
      const jp = item.japanese?.[0];
      const word = jp?.word || jp?.reading || "";
      if (!word) continue;
      const phonetic = jp?.reading || "";
      const jlptRaw = item.jlpt?.[0] || "";
      const jlpt = jlptRaw ? jlptRaw.replace("jlpt-", "").toUpperCase() : undefined;
      const engDefs = (item.senses || [])
        .slice(0, 4)
        .map((s) => ({
          en: (s.english_definitions || []).join(", "),
          kind: (s.parts_of_speech || []).slice(0, 2).join(", "),
        }))
        .filter((s) => s.en);

      const joinedEn = engDefs.map((d) => d.en).join(" | ");
      const viJoined = joinedEn ? await translateViQuick(joinedEn) : "";
      const viParts = viJoined.split("|").map((s) => s.trim());

      const means: DictWordMean[] = engDefs.map((d, idx) => ({
        mean: viParts[idx] ? `${viParts[idx]} (${d.en})` : d.en,
        kind: d.kind,
      }));

      results.push({
        word,
        phonetic,
        hanViet: getHanVietForWord(word, hanViet),
        shortMean: means[0]?.mean || "",
        jlpt,
        means,
        source: "jisho",
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();
  const typeParam = searchParams.get("type") || "word";
  const type: "word" | "kanji" | "example" =
    typeParam === "kanji" ? "kanji" : typeParam === "example" ? "example" : "word";

  if (!q) {
    return NextResponse.json({ error: "Thiếu từ cần tra cứu." }, { status: 400 });
  }
  if (q.length > 100) {
    return NextResponse.json({ error: "Từ khóa quá dài." }, { status: 400 });
  }

  const { hanViet, wordDict } = loadLocalDicts();

  // Extract unique kanji characters in query for quick Han-Viet pills
  const kanjiChars = Array.from(new Set(q.match(KANJI_RE) || [])).map((ch) => ({
    kanji: ch,
    hanViet: hanViet[ch] || "",
  }));

  if (type === "word") {
    let words: DictWordEntry[] = [];
    let provider = "mazii";

    try {
      const mazii = await fetchMazii("word", q, 15);
      const rawList = Array.isArray(mazii?.data)
        ? (mazii.data as Array<{
            word?: string;
            phonetic?: string;
            short_mean?: string;
            means?: Array<{
              mean?: string;
              kind?: string;
              examples?: Array<{ content?: string; mean?: string; transcription?: string }>;
            }>;
          }>)
        : [];

      words = rawList
        .filter((it) => it.word)
        .map((it) => {
          const w = String(it.word || "");
          const means: DictWordMean[] = (it.means || [])
            .filter((m) => m.mean)
            .map((m) => ({
              mean: String(m.mean || ""),
              kind: m.kind ? String(m.kind) : undefined,
              examples: Array.isArray(m.examples)
                ? m.examples
                    .filter((ex) => ex.content)
                    .slice(0, 3)
                    .map((ex) => ({
                      content: String(ex.content || ""),
                      mean: String(ex.mean || ""),
                      transcription: ex.transcription ? String(ex.transcription) : undefined,
                    }))
                : undefined,
            }));
          return {
            word: w,
            phonetic: it.phonetic ? String(it.phonetic) : wordDict[w]?.[0] || "",
            hanViet: getHanVietForWord(w, hanViet) || wordDict[w]?.[1] || "",
            shortMean: it.short_mean ? String(it.short_mean) : means[0]?.mean || "",
            means,
            source: "mazii" as const,
          };
        });
    } catch {
      // fall through to Jisho
    }

    if (words.length === 0) {
      provider = "jisho";
      words = await fetchJishoFallback(q, hanViet);
    }

    // Local fallback if both external APIs unavailable
    if (words.length === 0 && wordDict[q]) {
      provider = "local";
      const [reading, hv] = wordDict[q];
      words = [
        {
          word: q,
          phonetic: reading,
          hanViet: hv || getHanVietForWord(q, hanViet),
          shortMean: hv ? `Âm Hán Việt: ${hv}` : "Có trong từ điển Kanji nội bộ",
          means: [{ mean: hv ? `Hán Việt: ${hv}` : reading }],
          source: "local",
        },
      ];
    }

    return NextResponse.json({
      query: q,
      type,
      provider,
      kanjiChars,
      words,
    });
  }

  if (type === "kanji") {
    let kanjis: DictKanjiEntry[] = [];
    let provider = "mazii";

    try {
      const mazii = await fetchMazii("kanji", q, 10);
      const rawList = Array.isArray(mazii?.results)
        ? (mazii.results as Array<{
            kanji?: string;
            mean?: string;
            kun?: string;
            on?: string;
            stroke_count?: number | string;
            level?: string[];
            detail?: string;
            compDetail?: Array<{ w?: string; h?: string }>;
            example_kun?: Record<string, Array<{ w?: string; p?: string; m?: string }>>;
            example_on?: Record<string, Array<{ w?: string; p?: string; m?: string }>>;
          }>)
        : [];

      kanjis = rawList
        .filter((it) => it.kanji)
        .map((it) => {
          const exList: Array<{ w: string; p?: string; m?: string }> = [];
          for (const bucket of [it.example_on, it.example_kun]) {
            if (bucket && typeof bucket === "object") {
              for (const arr of Object.values(bucket)) {
                if (Array.isArray(arr)) {
                  for (const e of arr) {
                    if (e.w && exList.length < 8) {
                      exList.push({ w: e.w, p: e.p, m: e.m });
                    }
                  }
                }
              }
            }
          }
          return {
            kanji: String(it.kanji),
            hanViet: it.mean ? String(it.mean).toUpperCase() : hanViet[String(it.kanji)] || "",
            kun: it.kun ? String(it.kun) : undefined,
            on: it.on ? String(it.on) : undefined,
            strokeCount: it.stroke_count,
            level: Array.isArray(it.level) && it.level.length > 0 ? it.level.join(", ") : undefined,
            detail: it.detail ? String(it.detail) : undefined,
            components: Array.isArray(it.compDetail)
              ? it.compDetail
                  .filter((c) => c.w)
                  .map((c) => ({ w: String(c.w), h: String(c.h || "") }))
              : undefined,
            examples: exList.length > 0 ? exList : undefined,
            source: "mazii" as const,
          };
        });
    } catch {
      // fallback to local
    }

    if (kanjis.length === 0) {
      provider = "local";
      const chars = Array.from(new Set(q.match(KANJI_RE) || []));
      kanjis = chars.map((ch) => {
        const examples: Array<{ w: string; p?: string; m?: string }> = [];
        for (const [w, [r, hv]] of Object.entries(wordDict)) {
          if (w.includes(ch) && w.length >= 2) {
            examples.push({ w, p: r, m: hv });
            if (examples.length >= 8) break;
          }
        }
        return {
          kanji: ch,
          hanViet: hanViet[ch] || "",
          examples,
          source: "local" as const,
        };
      });
    }

    return NextResponse.json({
      query: q,
      type,
      provider,
      kanjiChars,
      kanjis,
    });
  }

  // type === "example"
  let examples: DictExampleEntry[] = [];
  let provider = "mazii";
  try {
    const mazii = await fetchMazii("example", q, 15);
    const rawList = Array.isArray(mazii?.results)
      ? (mazii.results as Array<{ content?: string; mean?: string; transcription?: string }>)
      : [];
    examples = rawList
      .filter((it) => it.content)
      .map((it) => ({
        content: String(it.content || ""),
        mean: String(it.mean || ""),
        transcription: it.transcription ? String(it.transcription) : undefined,
      }));
  } catch {
    provider = "none";
  }

  return NextResponse.json({
    query: q,
    type,
    provider,
    kanjiChars,
    examples,
  });
}
