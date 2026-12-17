import type { GrammarPoint } from "./types";
import raw2hongoRelated from "../../data/related_grammar_2hongo.json";

export interface RelatedGrammarMatch {
  key: string;
  level: string;
  pattern: string;
  grammar?: GrammarPoint;
  source?: string;
}

interface Raw2hongoEntry {
  level: string;
  name: string;
  source?: string;
  related: { level: string; name: string; source?: string }[];
}

const CURATED_2HONGO: Raw2hongoEntry[] = raw2hongoRelated as Raw2hongoEntry[];

const LEVEL_RANK: Record<string, number> = {
  N1: 1,
  N2: 2,
  N3: 3,
  N4: 4,
  N5: 5,
};

const KANJI_TO_KANA_MAP: [string, string][] = [
  ["間", "あいだ"], ["最中", "さいちゅう"], ["代わり", "かわり"], ["限", "かぎ"],
  ["構", "かま"], ["違", "ちが"], ["訳", "わけ"], ["所", "ところ"], ["通", "とお"],
  ["度", "たび"], ["程", "ほど"], ["位", "くらい"], ["途端", "とたん"], ["次第", "しだい"],
  ["末", "すえ"], ["上", "うえ"], ["際", "さい"], ["得", "え"], ["難", "がた"],
  ["抜", "ぬ"], ["切", "き"], ["果", "は"], ["尽", "つ"], ["極", "きわ"],
  ["至", "いた"], ["為", "ため"], ["故", "ゆえ"], ["如", "ごと"], ["共", "とも"],
  ["伴", "ともな"], ["従", "したが"], ["連", "つ"], ["応", "おう"], ["基", "もと"],
  ["沿", "そ"], ["照", "て"], ["踏", "ふ"], ["込", "こ"], ["巡", "めぐ"],
  ["対", "たい"], ["関", "かん"], ["向", "む"], ["経", "へ"], ["通じ", "つうじ"],
  ["通して", "とおして"], ["問わず", "とわず"], ["構わず", "かまわず"], ["限らず", "かぎらず"],
  ["関わらず", "かかわらず"], ["拘わらず", "かかわらず"], ["顧みず", "かえりみず"],
  ["禁じ得ない", "きんじえない"], ["相違ない", "そういない"], ["他ならない", "ほかならない"],
  ["決まっている", "きまっている"], ["過ぎない", "すぎない"], ["及ばない", "およばない"],
  ["足りない", "たりない"], ["耐えない", "たえない"], ["堪えない", "たえない"],
  ["余り", "あまり"], ["挙句", "あげく"], ["癖", "くせ"], ["割", "わり"],
  ["反面", "はんめん"], ["一方", "いっぽう"], ["傍ら", "かたわら"], ["矢先", "やさき"],
  ["折", "おり"], ["毎", "ごと"], ["置き", "おき"], ["勝ち", "がち"], ["気味", "ぎみ"],
  ["向き", "むき"], ["向け", "むけ"], ["甲斐", "かい"], ["分", "ぶん"], ["始末", "しまつ"],
  ["放題", "ほうだい"], ["三昧", "ざんまい"], ["尽くめ", "づくめ"], ["後", "あと"],
  ["前", "まえ"], ["中", "ちゅう"], ["内", "うち"], ["頃", "ころ"], ["事", "こと"],
  ["物", "もの"], ["筈", "はず"], ["様", "よう"], ["迄", "まで"], ["乍ら", "ながら"],
  ["結果", "けっか"], ["理由", "りゆう"], ["場合", "ばあい"], ["以外", "いがい"],
  ["以上", "いじょう"], ["以下", "いか"], ["以内", "いない"], ["以来", "いらい"],
  ["以降", "いこう"], ["以前", "いぜん"], ["以後", "いご"],
];

const TOO_GENERIC_KEYS = new Set([
  "ない", "こと", "もの", "する", "なる", "ある", "いる", "よう", "から", "まで",
  "って", "でも", "そう", "のに", "けど", "あと", "まえ", "うち", "だけ", "ほど",
]);

function stripPatternDecor(s: string): string {
  return (s || "")
    .replace(/[～〜~\s・()（）「」『』\[\]【】…＋+]/g, "")
    .replace(/^[NVイナA]+/, "")
    .trim();
}

function toKanaCanonical(s: string): string {
  let out = s;
  for (const [k, h] of KANJI_TO_KANA_MAP) {
    out = out.replaceAll(k, h);
  }
  return out;
}

/** High-precision variant keys for matching JSON pattern names to DB GrammarPoints without false positives. */
function buildStrictMatchKeys(pattern: string): Set<string> {
  const parts = (pattern || "").split(/[／\/、,]+/);
  const keys = new Set<string>();
  for (const rawPart of parts) {
    const noParen = stripPatternDecor(rawPart.replace(/（[^）]*）|\([^)]*\)/g, ""));
    const withParen = stripPatternDecor(rawPart);
    for (const c of [noParen, withParen]) {
      if (c.length < 2) continue;
      const kana = toKanaCanonical(c);
      if (!TOO_GENERIC_KEYS.has(c) || parts.length === 1) {
        keys.add(c);
        keys.add(kana);
      }
      for (const cop of ["である", "です", "だ"]) {
        if (c.endsWith(cop) && c.length - cop.length >= 3) {
          const cut = c.slice(0, -cop.length);
          const cutKana = toKanaCanonical(cut);
          if (!TOO_GENERIC_KEYS.has(cut)) {
            keys.add(cut);
            keys.add(cutKana);
          }
        }
      }
    }
  }
  return keys;
}

interface CuratedLookupData {
  relatedByDbId: Map<number, RelatedGrammarMatch[]>;
  sourceByDbId: Map<number, string>;
}

const curatedResultCache = new WeakMap<GrammarPoint[], CuratedLookupData>();

function buildCuratedLookup(allGrammar: GrammarPoint[]): CuratedLookupData {
  const cached = curatedResultCache.get(allGrammar);
  if (cached) return cached;

  const dbWithKeys = allGrammar.map((g) => ({
    g,
    level: g.level || "N1",
    keys: buildStrictMatchKeys(g.pattern),
  }));

  const resolveDbPoints = (level: string, name: string): GrammarPoint[] => {
    const nv = buildStrictMatchKeys(name);
    if (nv.size === 0) return [];
    const exactLv: GrammarPoint[] = [];
    for (const item of dbWithKeys) {
      if (item.level !== level) continue;
      for (const k of nv) {
        if (item.keys.has(k)) {
          exactLv.push(item.g);
          break;
        }
      }
    }
    if (exactLv.length > 0) return exactLv;

    // Fallback when JSON and DB assign different JLPT levels to the same pattern (e.g. ～間に N4 vs N3)
    const anyLv: GrammarPoint[] = [];
    for (const item of dbWithKeys) {
      for (const k of nv) {
        if (item.keys.has(k)) {
          anyLv.push(item.g);
          break;
        }
      }
    }
    return anyLv;
  };

  // Map dbId -> deduplicated map of related items (strictly from the 5 uploaded JSON files)
  const perDbId = new Map<number, Map<string, RelatedGrammarMatch>>();
  const sourceByDbId = new Map<number, string>();

  const addRelated = (srcId: number, item: RelatedGrammarMatch) => {
    if (item.grammar && item.grammar.id === srcId) return;
    let bucket = perDbId.get(srcId);
    if (!bucket) {
      bucket = new Map<string, RelatedGrammarMatch>();
      perDbId.set(srcId, bucket);
    }
    const dedupKey = item.grammar ? `db:${item.grammar.id}` : `raw:${item.level}:${item.pattern}`;
    const existing = bucket.get(dedupKey);
    if (!existing) {
      bucket.set(dedupKey, item);
    } else if (!existing.source && item.source) {
      existing.source = item.source;
    }
  };

  for (const entry of CURATED_2HONGO) {
    const srcPoints = resolveDbPoints(entry.level, entry.name);
    if (srcPoints.length === 0) continue;

    if (entry.source) {
      for (const src of srcPoints) {
        if (!sourceByDbId.has(src.id) || src.level === entry.level) {
          sourceByDbId.set(src.id, entry.source);
        }
      }
    }

    for (const rel of entry.related) {
      const dstPoints = resolveDbPoints(rel.level, rel.name);
      if (dstPoints.length > 0) {
        for (const src of srcPoints) {
          for (const dst of dstPoints) {
            if (dst.id === src.id) continue;
            addRelated(src.id, {
              key: `db:${dst.id}`,
              level: dst.level || rel.level,
              pattern: dst.pattern,
              grammar: dst,
              source: rel.source,
            });
          }
        }
      } else {
        // Keep N4 / N5 (or unmapped) items strictly as listed in the JSON, without inventing meaning/examples
        for (const src of srcPoints) {
          addRelated(src.id, {
            key: `raw:${rel.level}:${rel.name}`,
            level: rel.level,
            pattern: rel.name,
            source: rel.source,
          });
        }
      }
    }
  }

  const relatedByDbId = new Map<number, RelatedGrammarMatch[]>();
  for (const [id, bucket] of perDbId.entries()) {
    const list = Array.from(bucket.values()).sort(
      (a, b) =>
        (LEVEL_RANK[a.level] || 9) - (LEVEL_RANK[b.level] || 9) ||
        a.pattern.localeCompare(b.pattern, "ja")
    );
    relatedByDbId.set(id, list);
  }

  const result: CuratedLookupData = { relatedByDbId, sourceByDbId };
  curatedResultCache.set(allGrammar, result);
  return result;
}

/**
 * Returns related grammar points STRICTLY from the user-provided N5–N1 JSON files,
 * enriched with meaning & examples from existing N3/N2/N1 DB when available,
 * sorted strictly from N1 → N5.
 */
export function findCrossLevelRelatedGrammar(
  target: GrammarPoint,
  allGrammar: GrammarPoint[],
  maxCount?: number
): RelatedGrammarMatch[] {
  if (!target || allGrammar.length === 0) return [];
  const { relatedByDbId } = buildCuratedLookup(allGrammar);
  const list = relatedByDbId.get(target.id) || [];
  return typeof maxCount === "number" ? list.slice(0, maxCount) : list;
}

/** Returns the exact 2hongo source URL for a grammar point from the user-provided JSON files, if available. */
export function findGrammar2hongoSource(
  target: GrammarPoint,
  allGrammar: GrammarPoint[]
): string | undefined {
  if (!target || allGrammar.length === 0) return undefined;
  const { sourceByDbId } = buildCuratedLookup(allGrammar);
  return sourceByDbId.get(target.id);
}
