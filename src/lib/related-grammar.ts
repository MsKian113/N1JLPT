import type { GrammarPoint } from "./types";
import raw2hongoRelated from "../../data/related_grammar_2hongo.json";

export interface RelatedGrammarMatch {
  grammar: GrammarPoint;
  reason: string;
  score: number;
}

interface Raw2hongoEntry {
  level: string;
  name: string;
  related: { level: string; name: string }[];
}

const CURATED_2HONGO: Raw2hongoEntry[] = raw2hongoRelated as Raw2hongoEntry[];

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

/** High-precision variant keys for matching 2hongo pattern names to DB GrammarPoints without false positives. */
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
      // Trim copula endings only when remaining stem is >= 3 chars (prevents ところだ -> ところ confusion)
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

const curatedIndexCache = new WeakMap<GrammarPoint[], Map<number, Set<number>>>();

function getCurated2hongoAdjacency(allGrammar: GrammarPoint[]): Map<number, Set<number>> {
  const cached = curatedIndexCache.get(allGrammar);
  if (cached) return cached;

  const dbWithKeys = allGrammar.map((g) => ({
    g,
    level: g.level || "N1",
    keys: buildStrictMatchKeys(g.pattern),
  }));

  const resolveDbIds = (level: string, name: string): number[] => {
    const nv = buildStrictMatchKeys(name);
    if (nv.size === 0) return [];
    // 1. Prefer exact level match
    const exactLv: number[] = [];
    for (const item of dbWithKeys) {
      if (item.level !== level) continue;
      for (const k of nv) {
        if (item.keys.has(k)) {
          exactLv.push(item.g.id);
          break;
        }
      }
    }
    if (exactLv.length > 0) return exactLv;
    // 2. Fallback: pattern exists in our DB under a different JLPT level (e.g., 2hongo N4 ～間に == DB N3 ～間／～間に)
    const anyLv: number[] = [];
    for (const item of dbWithKeys) {
      for (const k of nv) {
        if (item.keys.has(k)) {
          anyLv.push(item.g.id);
          break;
        }
      }
    }
    return anyLv;
  };

  const adj = new Map<number, Set<number>>();
  const addEdge = (a: number, b: number) => {
    if (a === b) return;
    let s = adj.get(a);
    if (!s) {
      s = new Set<number>();
      adj.set(a, s);
    }
    s.add(b);
  };

  for (const entry of CURATED_2HONGO) {
    const srcIds = resolveDbIds(entry.level, entry.name);
    if (srcIds.length === 0) continue;
    for (const rel of entry.related) {
      const dstIds = resolveDbIds(rel.level, rel.name);
      for (const sId of srcIds) {
        for (const dId of dstIds) {
          addEdge(sId, dId);
          addEdge(dId, sId);
        }
      }
    }
  }

  curatedIndexCache.set(allGrammar, adj);
  return adj;
}

interface SemanticCluster {
  id: string;
  label: string;
  stems: string[];
}

const SEMANTIC_CLUSTERS: SemanticCluster[] = [
  {
    id: "while_during",
    label: "Trong lúc / Đang khi",
    stems: ["うちに", "間に", "間", "最中に", "ところに", "ところへ", "つつ", "かたわら", "ながらに"],
  },
  {
    id: "as_soon_as",
    label: "Ngay khi / Vừa mới",
    stems: ["たとたん", "か～ないかのうちに", "ないかのうちに", "次第", "が早いか", "や否や", "なり", "そばから", "たばかり", "てはじめて"],
  },
  {
    id: "not_only_but_also",
    label: "Không chỉ… mà còn / Bổ sung",
    stems: ["ばかりでなく", "ばかりか", "はもちろん", "はもとより", "うえに", "うえ", "に加えて", "のみならず", "にとどまらず", "もさることながら", "はおろか", "まして", "どころか"],
  },
  {
    id: "cause_reason",
    label: "Nguyên nhân / Lý do",
    stems: ["ため", "おかげ", "せい", "ことから", "だけに", "ことだから", "ばかりに", "ゆえ", "とあって", "ばこそ", "こととて", "につき", "あまり"],
  },
  {
    id: "concession_although",
    label: "Mặc dù / Nhượng bộ",
    stems: ["にもかかわらず", "ものの", "とはいえ", "くせに", "ながらも", "つつも", "といえども", "たところで", "とて", "わりに", "にしては"],
  },
  {
    id: "regardless_despite",
    label: "Bất chấp / Không quản",
    stems: ["をものともせず", "をよそに", "をおして", "を顧みず", "にかかわらず", "を問わず", "抜きで", "はともかく", "はさておき"],
  },
  {
    id: "condition_hypothetical",
    label: "Điều kiện / Giả định",
    stems: ["としたら", "とすれば", "とすると", "ものなら", "ないことには", "ようでは", "とあれば", "なくして", "てからでないと", "てからでなければ", "限り"],
  },
  {
    id: "basis_standard",
    label: "Căn cứ / Dựa trên / Theo",
    stems: ["に基づいて", "をもとに", "に沿って", "とおり", "に応じて", "によって", "による", "に即して", "にのっとって", "を踏まえて", "に照らして", "次第で", "いかんで"],
  },
  {
    id: "target_standpoint",
    label: "Đối tượng / Lập trường / Liên quan",
    stems: ["に対して", "に対する", "について", "にとって", "をめぐって", "に関して", "にかけて", "において", "を中心に", "を込めて", "をもって"],
  },
  {
    id: "obligation_compulsion",
    label: "Nghĩa vụ / Không thể không",
    stems: ["べきだ", "わけにはいかない", "ないわけにはいかない", "ざるをえない", "ざるを得ない", "ほかない", "しかない", "を禁じ得ない", "ねばならない"],
  },
  {
    id: "prohibition",
    label: "Cấm đoán / Không được phép",
    stems: ["禁止形", "べきではない", "わけにはいかない", "べからず", "まじき", "ものではない", "てはならない"],
  },
  {
    id: "no_need",
    label: "Không cần thiết / Chưa đến mức",
    stems: ["ことはない", "ずにすむ", "ないですむ", "までもない", "には及ばない", "にはあたらない", "に足りない", "に足る"],
  },
  {
    id: "certainty_inference",
    label: "Suy đoán / Chắc chắn / Nguy cơ",
    stems: ["はずがない", "わけがない", "わけはない", "わけだ", "に違いない", "おそれがある", "かねない", "に相違ない", "に決まっている", "にほかならない"],
  },
  {
    id: "partial_negation",
    label: "Phủ định một phần / Không hẳn",
    stems: ["とは限らない", "わけではない", "というわけではない", "ないことはない", "ないものでもない", "に限ったことではない", "とも限らない"],
  },
  {
    id: "simile_appearance",
    label: "Ví von / Dáng vẻ / Như thể",
    stems: ["かのようだ", "のようだ", "のように", "んばかり", "とばかりに", "ともなく", "ともなしに", "ながらに", "っぽい", "げ"],
  },
  {
    id: "progressive_change",
    label: "Biến đổi / Càng… càng / Song song",
    stems: ["ばかりだ", "一方だ", "につれて", "にしたがって", "とともに", "に伴って", "につけ", "次第に", "ますます"],
  },
  {
    id: "extreme_emphasis",
    label: "Nhấn mạnh / Ví dụ cực đoan",
    stems: ["こそ", "でも", "すら", "ですら", "だに", "たりとも", "にして", "さえ"],
  },
  {
    id: "exclusive_unique",
    label: "Giới hạn / Duy nhất / Đặc trưng",
    stems: ["に限る", "をおいて", "ならでは", "きっての", "に限って", "に限らず", "のみ", "ばかり"],
  },
  {
    id: "extreme_emotion",
    label: "Cảm xúc mạnh / Cực điểm",
    stems: ["てたまらない", "てならない", "極まる", "極まりない", "の至り", "の極み", "てやまない", "に耐えない", "ものか"],
  },
  {
    id: "end_result",
    label: "Kết cục / Cuối cùng / Làm tới cùng",
    stems: ["あげく", "末に", "たきり", "ずじまい", "が関の山", "に至る", "に至って", "きる", "通す", "っぱなし"],
  },
  {
    id: "impossibility_difficulty",
    label: "Khả năng / Khó / Không thể",
    stems: ["ようがない", "かねる", "得る", "えない", "っこない", "べくもない", "がたい", "づらい"],
  },
  {
    id: "hearsay_report",
    label: "Truyền đạt / Dẫn lời",
    stems: ["ということだ", "とのことだ", "と言われている", "とか", "って"],
  },
  {
    id: "comparison_degree",
    label: "So sánh / Mức độ",
    stems: ["くらい", "ぐらい", "ほど", "に比べて", "に比べ", "くらいなら", "に越したことはない", "にすぎない"],
  },
];

const VI_STOPWORDS = new Set([
  "là", "và", "của", "cho", "với", "trong", "khi", "mà", "thì", "nhưng", "hoặc",
  "để", "nên", "vì", "do", "bị", "được", "không", "có", "đã", "đang", "sẽ", "cũng",
  "rất", "quá", "hơn", "nhất", "một", "những", "các", "cái", "người", "việc", "sự",
  "đó", "này", "kia", "nào", "như", "từ", "đến", "về", "ra", "vào", "lên", "xuống",
  "lại", "đi", "theo", "tại", "bằng", "nhiều", "ít", "dùng", "diễn", "tả", "biểu",
  "thị", "nghĩa", "cách", "nói", "mẫu", "câu", "hành", "động", "trạng", "thái",
]);

function normalizeJp(s: string): string {
  return (s || "")
    .replace(/[～〜~\s・()（）「」『』\[\]【】]/g, "")
    .replace(/…/g, "");
}

function extractPatternCores(pattern: string): string[] {
  return (pattern || "")
    .split(/[／\/、,]+/)
    .map((p) => normalizeJp(p.replace(/（[^）]*）|\([^)]*\)/g, "")))
    .filter((p) => p.length >= 2);
}

function getClusterIdsForGrammar(g: GrammarPoint): SemanticCluster[] {
  const normPat = normalizeJp(g.pattern);
  const matched: SemanticCluster[] = [];
  for (const cluster of SEMANTIC_CLUSTERS) {
    const hit = cluster.stems.some((stem) => {
      const ns = normalizeJp(stem);
      if (!ns) return false;
      if (ns.length === 1) return normPat === ns;
      return normPat.includes(ns);
    });
    if (hit) matched.push(cluster);
  }
  return matched;
}

function extractViTokens(text: string): Set<string> {
  const cleaned = (text || "")
    .toLowerCase()
    .replace(/[^a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s]/g, " ");
  const out = new Set<string>();
  for (const w of cleaned.split(/\s+/)) {
    if (w.length >= 3 && !VI_STOPWORDS.has(w)) {
      out.add(w);
    }
  }
  return out;
}

/**
 * Finds related / similar-meaning grammar points from existing N3/N2/N1 DB,
 * prioritizing curated 2hongo N5–N1 relatedGrammar links (resolved to DB entries
 * so meanings and examples come 100% from existing data), then falling back to
 * cross-level comparison notes & semantic clusters.
 */
export function findCrossLevelRelatedGrammar(
  target: GrammarPoint,
  allGrammar: GrammarPoint[],
  maxCount = 6
): RelatedGrammarMatch[] {
  if (!target || allGrammar.length === 0) return [];

  const targetLevel = target.level || "N1";
  const curatedAdj = getCurated2hongoAdjacency(allGrammar);
  const curatedLinkedIds = curatedAdj.get(target.id) || new Set<number>();

  const targetClusters = getClusterIdsForGrammar(target);
  const targetClusterIds = new Set(targetClusters.map((c) => c.id));
  const targetCores = extractPatternCores(target.pattern);
  const targetCompNorm = normalizeJp(target.comparison || "");
  const targetVi = extractViTokens(`${target.meaning} ${target.core || ""}`);

  const scored: RelatedGrammarMatch[] = [];

  for (const cand of allGrammar) {
    if (cand.id === target.id) continue;
    const candLevel = cand.level || "N1";
    const isCurated2hongo = curatedLinkedIds.has(cand.id);

    // Allow same-level matches ONLY when explicitly linked in the curated 2hongo dataset;
    // otherwise restrict heuristic matches to OTHER JLPT levels.
    if (!isCurated2hongo && candLevel === targetLevel) continue;

    let score = 0;
    let reason = "";

    // 0. Curated 2hongo N5–N1 relatedGrammar graph (highest priority!)
    if (isCurated2hongo) {
      score += candLevel !== targetLevel ? 26 : 22;
      reason = candLevel !== targetLevel ? "Cùng nghĩa (liên cấp)" : "Cùng nghĩa (cùng cấp)";
    }

    // 1. Direct mention in comparison notes
    const candCores = extractPatternCores(cand.pattern);
    const candCompNorm = normalizeJp(cand.comparison || "");
    const targetMentionsCand =
      targetCompNorm.length > 0 &&
      candCores.some((core) => core.length >= 2 && targetCompNorm.includes(core));
    const candMentionsTarget =
      candCompNorm.length > 0 &&
      targetCores.some((core) => core.length >= 2 && candCompNorm.includes(core));

    if (targetMentionsCand || candMentionsTarget) {
      score += 14;
      if (!reason) reason = "Dễ nhầm / Đối chiếu trực tiếp";
    }

    // 2. Shared semantic cluster
    const candClusters = getClusterIdsForGrammar(cand);
    const sharedCluster = candClusters.find((c) => targetClusterIds.has(c.id));
    if (sharedCluster) {
      score += 10;
      if (!reason) reason = `Cùng nhóm: ${sharedCluster.label}`;
    }

    // 3. Exact or near-exact same pattern form across levels
    const exactFormOverlap =
      candLevel !== targetLevel &&
      targetCores.some((tc) =>
        candCores.some(
          (cc) => tc.length >= 3 && cc.length >= 3 && (tc === cc || tc.includes(cc) || cc.includes(tc))
        )
      );
    if (exactFormOverlap) {
      score += 8;
      if (!reason) reason = "Cấu trúc liên thông cấp độ";
    }

    // 4. Vietnamese meaning/core keyword overlap
    const candVi = extractViTokens(`${cand.meaning} ${cand.core || ""}`);
    let viOverlap = 0;
    for (const tok of targetVi) {
      if (candVi.has(tok)) viOverlap++;
    }
    if (viOverlap >= 2) {
      score += Math.min(6, viOverlap * 2);
      if (!reason) reason = "Gần nghĩa tiếng Việt";
    }

    if (score >= 6) {
      scored.push({ grammar: cand, reason, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.grammar.id - b.grammar.id);

  // If we already have strong curated 2hongo / comparison / cluster matches, drop noisy score-6 keyword filler
  const hasStrongMatches = scored.some((m) => m.score >= 10);
  const candidates = hasStrongMatches ? scored.filter((m) => m.score >= 10) : scored;

  // Interleave levels so N3 / N2 / N1 appear balanced in top results while keeping curated 2hongo links on top
  const byLevel = new Map<string, RelatedGrammarMatch[]>();
  for (const m of candidates) {
    const lv = m.grammar.level || "N1";
    const arr = byLevel.get(lv) || [];
    arr.push(m);
    byLevel.set(lv, arr);
  }

  const levelKeys = ["N3", "N2", "N1"].filter((lv) => byLevel.has(lv));
  const balanced: RelatedGrammarMatch[] = [];
  const usedIds = new Set<number>();

  for (let round = 0; round < maxCount && balanced.length < maxCount; round++) {
    for (const lv of levelKeys) {
      const list = byLevel.get(lv) || [];
      if (list[round] && !usedIds.has(list[round].grammar.id)) {
        balanced.push(list[round]);
        usedIds.add(list[round].grammar.id);
        if (balanced.length >= maxCount) break;
      }
    }
  }

  const lvRank: Record<string, number> = { N3: 1, N2: 2, N1: 3 };
  balanced.sort(
    (a, b) =>
      b.score - a.score ||
      (lvRank[a.grammar.level || "N1"] || 9) - (lvRank[b.grammar.level || "N1"] || 9)
  );

  return balanced;
}
