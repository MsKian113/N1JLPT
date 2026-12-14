import type { GrammarPoint } from "./types";

export interface RelatedGrammarMatch {
  grammar: GrammarPoint;
  reason: string;
  score: number;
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
      // Avoid short 1-char false positives unless exact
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
 * Finds related / similar-usage grammar points from OTHER JLPT levels (N3 ↔ N2 ↔ N1)
 * so learners can compare & learn multiple levels together.
 */
export function findCrossLevelRelatedGrammar(
  target: GrammarPoint,
  allGrammar: GrammarPoint[],
  maxCount = 6
): RelatedGrammarMatch[] {
  if (!target || allGrammar.length === 0) return [];

  const targetLevel = target.level || "N1";
  const targetClusters = getClusterIdsForGrammar(target);
  const targetClusterIds = new Set(targetClusters.map((c) => c.id));
  const targetCores = extractPatternCores(target.pattern);
  const targetCompNorm = normalizeJp(target.comparison || "");
  const targetVi = extractViTokens(`${target.meaning} ${target.core || ""}`);

  const scored: RelatedGrammarMatch[] = [];

  for (const cand of allGrammar) {
    if (cand.id === target.id) continue;
    const candLevel = cand.level || "N1";
    // Strictly focus on OTHER JLPT levels so user learns across N3 <-> N2 <-> N1
    if (candLevel === targetLevel) continue;

    let score = 0;
    let reason = "";

    // 1. Direct mention in comparison notes (strongest signal!)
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
      reason = "Dễ nhầm / Đối chiếu trực tiếp";
    }

    // 2. Shared curated cross-level semantic cluster
    const candClusters = getClusterIdsForGrammar(cand);
    const sharedCluster = candClusters.find((c) => targetClusterIds.has(c.id));
    if (sharedCluster) {
      score += 10;
      if (!reason) reason = `Cùng nhóm: ${sharedCluster.label}`;
    }

    // 3. Exact or near-exact same pattern form across levels (e.g. ～ばかりでなく N3 vs N2, ～わけにはいかない N3 vs N2)
    const exactFormOverlap = targetCores.some((tc) =>
      candCores.some((cc) => tc.length >= 3 && cc.length >= 3 && (tc === cc || tc.includes(cc) || cc.includes(tc)))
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

  // Sort by score descending, and balance across the other 2 JLPT levels
  scored.sort((a, b) => b.score - a.score || a.grammar.id - b.grammar.id);

  // Interleave levels so both other levels (e.g. N2 and N1 when viewing N3) appear in top results
  const byLevel = new Map<string, RelatedGrammarMatch[]>();
  for (const m of scored) {
    const lv = m.grammar.level || "N1";
    const arr = byLevel.get(lv) || [];
    arr.push(m);
    byLevel.set(lv, arr);
  }

  const levelKeys = Array.from(byLevel.keys()).sort(); // e.g. ["N1", "N2"]
  const balanced: RelatedGrammarMatch[] = [];
  const usedIds = new Set<number>();

  // First take top 2 from each other level if high score, then fill remaining by score
  for (let round = 0; round < 3 && balanced.length < maxCount; round++) {
    for (const lv of levelKeys) {
      const list = byLevel.get(lv) || [];
      if (list[round] && !usedIds.has(list[round].grammar.id)) {
        balanced.push(list[round]);
        usedIds.add(list[round].grammar.id);
        if (balanced.length >= maxCount) break;
      }
    }
  }

  // Sort final list nicely: N3 -> N2 -> N1 or by score
  const lvRank: Record<string, number> = { N3: 1, N2: 2, N1: 3 };
  balanced.sort(
    (a, b) =>
      b.score - a.score ||
      (lvRank[a.grammar.level || "N1"] || 9) - (lvRank[b.grammar.level || "N1"] || 9)
  );

  return balanced;
}
