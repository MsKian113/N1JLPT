import type {
  GrammarPoint,
  GrammarQuizItem,
  MimikaraDrillItem,
  StarQuestionItem,
} from "./types";

export type JlptLevel = "N3" | "N2" | "N1";

export type StageStatus =
  | "LOCKED"
  | "AVAILABLE"
  | "LEARNING"
  | "TESTING"
  | "REVIEW_REQUIRED"
  | "CLEARED";

export interface StageProgress {
  lessonCompleted: boolean;
  quizBestPct: number; // 0..100, need >= 80
  practiceBestPct: number; // 0..100, need >= 80
  reviewRequired: boolean;
  lastWrongGrammarIds: number[];
  lastWrongStarIds: number[];
  attempts: number;
  cleared: boolean;
  clearedAt?: string;
}

export interface BossProgress {
  round1Best: number; // 0..10, need >= 6
  round2Best: number; // 0..10, need >= 6
  totalBest: number; // 0..20, need >= 14
  reviewRequired: boolean;
  lastWrongGrammarIds: number[];
  lastWrongStarIds: number[];
  attempts: number;
  cleared: boolean;
  clearedAt?: string;
}

export interface StrictWrongItem {
  key: string; // "g:<id>" | "s:<id>"
  kind: "grammar" | "star";
  level: JlptLevel;
  itemId: number;
  wrongCount: number;
  stage: number; // 0 => +1d, 1 => +3d, 2 => +7d
  nextReviewAt: number; // epoch ms
}

export interface RoadmapConfig {
  startDate: string; // YYYY-MM-DD
  weeksN3: number;
  weeksN2: number;
  weeksN1: number;
  restSunday: boolean;
  updatedAt?: number;
  userEdited?: boolean;
}

export interface StrictGameState {
  version: number;
  stages: Record<string, StageProgress>; // key: "N3:1"
  bosses: Record<string, BossProgress>; // key: "N3:W1"
  wrongBank: Record<string, StrictWrongItem>;
  roadmapConfig?: RoadmapConfig;
}

export const STRICT_PASS_STAGE_PCT = 80;
export const STRICT_BOSS_TOTAL_MIN = 14; // out of 20 (70%)
export const STRICT_BOSS_ROUND_MIN = 6; // out of 10 (60%)
export const STRICT_STORAGE_KEY = "jlpt_strict_game_v1";

export function createEmptyStrictState(): StrictGameState {
  return {
    version: 1,
    stages: {},
    bosses: {},
    wrongBank: {},
  };
}

export function stageKey(level: JlptLevel, groupId: number): string {
  return `${level}:${groupId}`;
}

export function bossKey(level: JlptLevel, weekNum: number): string {
  return `${level}:W${weekNum}`;
}

export function getStageProgress(
  state: StrictGameState,
  level: JlptLevel,
  groupId: number
): StageProgress {
  return (
    state.stages[stageKey(level, groupId)] || {
      lessonCompleted: false,
      quizBestPct: 0,
      practiceBestPct: 0,
      reviewRequired: false,
      lastWrongGrammarIds: [],
      lastWrongStarIds: [],
      attempts: 0,
      cleared: false,
    }
  );
}

export function getBossProgress(
  state: StrictGameState,
  level: JlptLevel,
  weekNum: number
): BossProgress {
  return (
    state.bosses[bossKey(level, weekNum)] || {
      round1Best: 0,
      round2Best: 0,
      totalBest: 0,
      reviewRequired: false,
      lastWrongGrammarIds: [],
      lastWrongStarIds: [],
      attempts: 0,
      cleared: false,
    }
  );
}

/**
 * Merge local & remote StrictGameState safely (never lose CLEARED status or higher best scores).
 */
export function mergeStrictStates(
  local: StrictGameState | null | undefined,
  remote: StrictGameState | null | undefined
): StrictGameState {
  const base = createEmptyStrictState();
  const l = local && typeof local === "object" ? local : base;
  const r = remote && typeof remote === "object" ? remote : base;

  const stageKeys = new Set([
    ...Object.keys(l.stages || {}),
    ...Object.keys(r.stages || {}),
  ]);
  for (const k of stageKeys) {
    const a = l.stages?.[k];
    const b = r.stages?.[k];
    if (!a && b) {
      base.stages[k] = b;
    } else if (a && !b) {
      base.stages[k] = a;
    } else if (a && b) {
      const cleared = Boolean(a.cleared || b.cleared);
      base.stages[k] = {
        lessonCompleted: Boolean(a.lessonCompleted || b.lessonCompleted || cleared),
        quizBestPct: Math.max(a.quizBestPct || 0, b.quizBestPct || 0),
        practiceBestPct: Math.max(a.practiceBestPct || 0, b.practiceBestPct || 0),
        reviewRequired: cleared
          ? false
          : (a.attempts || 0) >= (b.attempts || 0)
          ? Boolean(a.reviewRequired)
          : Boolean(b.reviewRequired),
        lastWrongGrammarIds:
          (a.attempts || 0) >= (b.attempts || 0)
            ? a.lastWrongGrammarIds || []
            : b.lastWrongGrammarIds || [],
        lastWrongStarIds:
          (a.attempts || 0) >= (b.attempts || 0)
            ? a.lastWrongStarIds || []
            : b.lastWrongStarIds || [],
        attempts: Math.max(a.attempts || 0, b.attempts || 0),
        cleared,
        clearedAt: a.clearedAt || b.clearedAt,
      };
    }
  }

  const bossKeys = new Set([
    ...Object.keys(l.bosses || {}),
    ...Object.keys(r.bosses || {}),
  ]);
  for (const k of bossKeys) {
    const a = l.bosses?.[k];
    const b = r.bosses?.[k];
    if (!a && b) {
      base.bosses[k] = b;
    } else if (a && !b) {
      base.bosses[k] = a;
    } else if (a && b) {
      const cleared = Boolean(a.cleared || b.cleared);
      base.bosses[k] = {
        round1Best: Math.max(a.round1Best || 0, b.round1Best || 0),
        round2Best: Math.max(a.round2Best || 0, b.round2Best || 0),
        totalBest: Math.max(a.totalBest || 0, b.totalBest || 0),
        reviewRequired: cleared
          ? false
          : (a.attempts || 0) >= (b.attempts || 0)
          ? Boolean(a.reviewRequired)
          : Boolean(b.reviewRequired),
        lastWrongGrammarIds:
          (a.attempts || 0) >= (b.attempts || 0)
            ? a.lastWrongGrammarIds || []
            : b.lastWrongGrammarIds || [],
        lastWrongStarIds:
          (a.attempts || 0) >= (b.attempts || 0)
            ? a.lastWrongStarIds || []
            : b.lastWrongStarIds || [],
        attempts: Math.max(a.attempts || 0, b.attempts || 0),
        cleared,
        clearedAt: a.clearedAt || b.clearedAt,
      };
    }
  }

  const wrongKeys = new Set([
    ...Object.keys(l.wrongBank || {}),
    ...Object.keys(r.wrongBank || {}),
  ]);
  for (const k of wrongKeys) {
    const a = l.wrongBank?.[k];
    const b = r.wrongBank?.[k];
    if (!a && b) base.wrongBank[k] = b;
    else if (a && !b) base.wrongBank[k] = a;
    else if (a && b) {
      base.wrongBank[k] =
        a.nextReviewAt >= b.nextReviewAt ? a : b;
    }
  }

  const lCfg = l.roadmapConfig;
  const rCfg = r.roadmapConfig;
  if (lCfg && !rCfg) {
    base.roadmapConfig = lCfg;
  } else if (!lCfg && rCfg) {
    base.roadmapConfig = rCfg;
  } else if (lCfg && rCfg) {
    if (lCfg.userEdited && !rCfg.userEdited) {
      base.roadmapConfig = lCfg;
    } else if (!lCfg.userEdited && rCfg.userEdited) {
      base.roadmapConfig = rCfg;
    } else if (lCfg.userEdited && rCfg.userEdited) {
      const lTs = lCfg.updatedAt || 0;
      const rTs = rCfg.updatedAt || 0;
      base.roadmapConfig = lTs >= rTs ? lCfg : rCfg;
    } else {
      // Neither was explicitly edited by user: always preserve the earlier startDate
      base.roadmapConfig =
        lCfg.startDate && rCfg.startDate && lCfg.startDate <= rCfg.startDate ? lCfg : rCfg;
    }
  }

  return base;
}

export interface WorldMapNode {
  kind: "stage" | "boss";
  id: string; // "N3:1" or "N3:W1"
  level: JlptLevel;
  weekNum: number;
  isFinalBoss?: boolean;
  // For stage:
  stageNum?: number;
  groupId?: number;
  groupName?: string;
  grammarIds?: number[];
  // For boss:
  bossTitle?: string;
  weekGroupIds?: number[];
  // Strict status:
  status: StageStatus;
  stageProgress?: StageProgress;
  bossProgress?: BossProgress;
}

export function isWorldUnlocked(
  level: JlptLevel,
  strictState: StrictGameState,
  weeksN3: number,
  weeksN2: number
): boolean {
  if (level === "N3") return true;
  if (level === "N2") {
    return getBossProgress(strictState, "N3", Math.max(1, weeksN3)).cleared;
  }
  return (
    getBossProgress(strictState, "N3", Math.max(1, weeksN3)).cleared &&
    getBossProgress(strictState, "N2", Math.max(1, weeksN2)).cleared
  );
}

/**
 * Build interleaved Stage + Weekly Boss nodes for a World with strict sequential unlock logic.
 */
export function buildWorldNodes(
  level: JlptLevel,
  levelWeeks: number,
  grammarPoints: GrammarPoint[],
  strictState: StrictGameState,
  worldUnlocked: boolean
): WorldMapNode[] {
  const lvPoints = grammarPoints.filter((g) => (g.level || "N1") === level);
  const groupMap = new Map<number, { id: number; name: string; grammarIds: number[] }>();
  lvPoints.forEach((g) => {
    const gid = g.group_id || 1;
    const cur = groupMap.get(gid) || {
      id: gid,
      name: g.group_name || `Nhóm ${gid}`,
      grammarIds: [],
    };
    cur.grammarIds.push(g.id);
    groupMap.set(gid, cur);
  });
  const groups = Array.from(groupMap.values()).sort((a, b) => a.id - b.id);
  if (groups.length === 0) return [];

  const totalWeeks = Math.max(1, Math.min(levelWeeks, groups.length));
  // Distribute groups across weeks evenly
  const weekGroups: (typeof groups)[] = Array.from({ length: totalWeeks }, () => []);
  groups.forEach((grp, idx) => {
    const wIdx = Math.min(totalWeeks - 1, Math.floor((idx * totalWeeks) / groups.length));
    weekGroups[wIdx].push(grp);
  });

  const nodes: WorldMapNode[] = [];
  let prevCleared = worldUnlocked;
  let stageCounter = 0;

  for (let wIdx = 0; wIdx < totalWeeks; wIdx++) {
    const weekNum = wIdx + 1;
    const wGrps = weekGroups[wIdx];
    let allWeekStagesCleared = true;

    for (const grp of wGrps) {
      stageCounter += 1;
      const prog = getStageProgress(strictState, level, grp.id);
      let status: StageStatus;
      if (prog.cleared) {
        status = "CLEARED";
      } else if (!prevCleared) {
        status = "LOCKED";
      } else if (prog.reviewRequired) {
        status = "REVIEW_REQUIRED";
      } else if (prog.lessonCompleted) {
        status = "TESTING";
      } else if (prog.attempts > 0) {
        status = "LEARNING";
      } else {
        status = "AVAILABLE";
      }

      nodes.push({
        kind: "stage",
        id: stageKey(level, grp.id),
        level,
        weekNum,
        stageNum: stageCounter,
        groupId: grp.id,
        groupName: grp.name,
        grammarIds: grp.grammarIds,
        status,
        stageProgress: prog,
      });

      if (!prog.cleared) allWeekStagesCleared = false;
      prevCleared = prog.cleared;
    }

    // Weekly Boss node at the end of every week (Final Boss for the last week!)
    const bProg = getBossProgress(strictState, level, weekNum);
    const isFinal = weekNum === totalWeeks;
    const bossUnlocked = worldUnlocked && allWeekStagesCleared && prevCleared;
    let bStatus: StageStatus;
    if (bProg.cleared) {
      bStatus = "CLEARED";
    } else if (!bossUnlocked) {
      bStatus = "LOCKED";
    } else if (bProg.reviewRequired) {
      bStatus = "REVIEW_REQUIRED";
    } else if (bProg.attempts > 0) {
      bStatus = "TESTING";
    } else {
      bStatus = "AVAILABLE";
    }

    nodes.push({
      kind: "boss",
      id: bossKey(level, weekNum),
      level,
      weekNum,
      isFinalBoss: isFinal,
      bossTitle: isFinal
        ? `FINAL BOSS · ${level} (Tuần ${weekNum})`
        : `BOSS TUẦN ${weekNum} · ${level}`,
      weekGroupIds: wGrps.map((g) => g.id),
      status: bStatus,
      bossProgress: bProg,
    });

    // Next week ONLY unlocks if this Boss is cleared!
    prevCleared = bProg.cleared;
  }

  return nodes;
}

// ==================== QUESTION GENERATORS ====================

export interface StrictGrammarQuestion {
  id: string;
  grammarId: number;
  isReview: boolean; // true if drawn from previously cleared stages (spaced repetition!)
  promptType: "meaning" | "cloze" | "book_mcq";
  promptMain: string;
  promptSub?: string;
  choices: string[];
  correctIndex: number;
  pattern: string;
  meaning: string;
  structure: string;
  explanation?: string;
  exampleJp?: string;
  exampleVi?: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const GENERIC_SHORT_STEMS = new Set([
  "ない",
  "こと",
  "もの",
  "する",
  "なる",
  "ある",
  "いる",
  "よう",
  "から",
  "まで",
  "って",
  "でも",
  "ため",
  "わけ",
  "だけ",
]);

/** Extract clean primary Japanese keyword from grammar pattern like "～うちに" -> "うちに" */
export function cleanPatternCore(pattern: string): string {
  return pattern
    .replace(/[～〜~]/g, "")
    .replace(/（.*?）|\(.*?\)/g, "")
    .split(/[／/・、\n]/)[0]
    .trim();
}

const KANJI_KANA_ALIASES: [string, string][] = [
  ["間", "あいだ"],
  ["最中", "さいちゅう"],
  ["代わり", "かわり"],
  ["限", "かぎ"],
  ["構", "かま"],
  ["違", "ちが"],
  ["訳", "わけ"],
  ["所", "ところ"],
  ["通", "とお"],
  ["度", "たび"],
  ["程", "ほど"],
  ["位", "くらい"],
  ["途端", "とたん"],
  ["次第", "しだい"],
];

/** Extract ALL valid Japanese stems from multi-variant patterns like "～とおりだ／～とおり(に)／～どおり(に)" */
export function extractPatternStems(pattern: string): string[] {
  const rawParts = (pattern || "").split(/[／/\n]+/);
  const stems = new Set<string>();

  for (const part of rawParts) {
    // 1. Strip parenthetical notes completely
    const noNote = part.replace(/（[^）]*）|\([^)]*\)/g, "");
    for (const sub of noNote.split(/[…・、,]+/)) {
      const c = sub.replace(/[～〜~\s]/g, "").trim();
      if (c.length >= 2) stems.add(c);
      for (const suf of ["だ", "です", "である"]) {
        if (c.endsWith(suf) && c.length - suf.length >= 2) {
          stems.add(c.slice(0, -suf.length));
        }
      }
    }
    // 2. Keep short optional kana like (に), (の), (さ)
    const keepShortOpt = part
      .replace(/（[^）]{4,}）|\([^)]{4,}\)/g, "")
      .replace(/[（()）]/g, "");
    for (const sub of keepShortOpt.split(/[…・、,]+/)) {
      const c = sub.replace(/[～〜~\s]/g, "").trim();
      if (c.length >= 2) stems.add(c);
    }
  }

  // 3. Add Hiragana/Kanji equivalents (e.g., 間に -> あいだに, とたん -> 途端)
  for (const existing of Array.from(stems)) {
    for (const [kanji, kana] of KANJI_KANA_ALIASES) {
      if (existing.includes(kanji)) {
        const alt = existing.replaceAll(kanji, kana);
        if (alt.length >= 2) stems.add(alt);
      } else if (existing.includes(kana)) {
        const alt = existing.replaceAll(kana, kanji);
        if (alt.length >= 2) stems.add(alt);
      }
    }
  }

  return Array.from(stems).sort((a, b) => b.length - a.length);
}

/**
 * Strictly checks whether a book GrammarQuizItem's ACTUAL TESTED ANSWER (never a distractor mention in explanation!)
 * tests the given GrammarPoint `g`.
 */
function quizMatchesGrammarPoint(q: GrammarQuizItem, g: GrammarPoint): boolean {
  const pat = g.pattern || "";
  const correctIdx = Math.max(0, Math.min(3, (q.correct_option || 1) - 1));
  const ans = (q.options[correctIdx] || "").trim();
  const full = q.completed_sentence || q.question || "";

  // Special handling for Keigo patterns (N3 Group 9)
  if (/(?:尊敬語|謙譲語|丁寧語)/.test(pat)) {
    return q.group_id === 9;
  }

  // Paired patterns requiring context co-occurrence so we never confuse e.g. "(～ば)～ほど…" with "2500枚ほど"
  if (pat.includes("ば") && pat.includes("ほど")) {
    return ans.includes("ほど") && /(?:ば|なら|れば|ければ|若い|高い|多い|早い|考える)/.test(full);
  }
  if (pat.includes("くらい…はない") || pat.includes("ほど…はない")) {
    return (ans.includes("くらい") || ans.includes("ぐらい") || ans.includes("ほど")) && /ない/.test(full);
  }
  if (pat.includes("から…にかけて")) {
    return ans.includes("かけて") && full.includes("から");
  }

  // Extract +/- 5 char window around the blank in q.question
  const blankMatch = (q.question || "").match(/[（(]\s*[　\s＿_]*[）)]/);
  const around =
    blankMatch && blankMatch.index !== undefined
      ? (q.question || "").slice(Math.max(0, blankMatch.index - 5), blankMatch.index) +
        ans +
        (q.question || "").slice(
          blankMatch.index + blankMatch[0].length,
          blankMatch.index + blankMatch[0].length + 5
        )
      : ans;

  const stems = extractPatternStems(pat);
  for (const s of stems) {
    if (GENERIC_SHORT_STEMS.has(s)) {
      if (ans === s) return true;
      continue;
    }
    if (ans.includes(s)) return true;
    if (
      s.length >= 3 &&
      around.includes(s) &&
      Array.from(s).some((ch) => !/[はがをにでともへ]/.test(ch) && ans.includes(ch))
    ) {
      return true;
    }
  }
  return false;
}

/** Checks whether a MimikaraDrillItem tests the given GrammarPoint `g`. */
function drillMatchesGrammarPoint(dr: MimikaraDrillItem, g: GrammarPoint): boolean {
  const pat = g.pattern || "";
  const dpat = (dr.pattern || "").replace(/[～〜~\s（）()・]/g, "");
  if (!dpat) return false;

  if (pat.includes("ば") && pat.includes("ほど")) {
    return dpat.includes("ば") && dpat.includes("ほど");
  }
  const stems = extractPatternStems(pat);
  for (const s of stems) {
    if (GENERIC_SHORT_STEMS.has(s)) {
      if (dpat === s) return true;
      continue;
    }
    if (dpat.includes(s)) return true;
  }
  return false;
}

function makeGrammarQuestion(
  g: GrammarPoint,
  allPool: GrammarPoint[],
  isReview: boolean,
  idx: number
): StrictGrammarQuestion {
  void idx;
  const distractors = shuffle(
    allPool.filter((x) => x.id !== g.id && x.pattern !== g.pattern)
  ).slice(0, 3);

  // Try ALL stems of g.pattern against ALL examples so cloze fill-in-the-blank works even for ～間／～間に, ～とおり(に), etc.
  const stems = extractPatternStems(g.pattern);
  if (g.pattern.includes("間")) stems.push("間に", "間");

  let matchingEx: { jp: string; vi: string } | undefined;
  let matchedStem = "";
  for (const ex of g.examples || []) {
    for (const s of stems) {
      if (s.length >= 1 && ex.jp.includes(s)) {
        matchingEx = ex;
        matchedStem = s;
        break;
      }
    }
    if (matchingEx) break;
  }

  if (matchingEx && matchedStem) {
    const masked = matchingEx.jp.replace(matchedStem, "（　　　）");
    const optionObjs = shuffle([
      { label: g.pattern, ok: true },
      ...distractors.map((d) => ({ label: d.pattern, ok: false })),
    ]);
    return {
      id: `gq-${g.id}`,
      grammarId: g.id,
      isReview,
      promptType: "cloze",
      promptMain: masked,
      choices: optionObjs.map((o) => o.label),
      correctIndex: optionObjs.findIndex((o) => o.ok),
      pattern: g.pattern,
      meaning: g.meaning,
      structure: g.structure || "",
      explanation: g.explanation || g.core || undefined,
      exampleJp: matchingEx.jp,
      exampleVi: matchingEx.vi,
    };
  }

  const optionObjs = shuffle([
    { label: g.meaning, ok: true },
    ...distractors.map((d) => ({ label: d.meaning, ok: false })),
  ]);
  const ex0 = g.examples?.[0];
  return {
    id: `gq-${g.id}`,
    grammarId: g.id,
    isReview,
    promptType: "meaning",
    promptMain: g.pattern,
    promptSub: g.structure || undefined,
    choices: optionObjs.map((o) => o.label),
    correctIndex: optionObjs.findIndex((o) => o.ok),
    pattern: g.pattern,
    meaning: g.meaning,
    structure: g.structure || "",
    explanation: g.explanation || g.core || undefined,
    exampleJp: ex0?.jp,
    exampleVi: ex0?.vi,
  };
}

function makeBookQuizQuestion(
  q: GrammarQuizItem,
  isReview: boolean,
  matchedGrammar?: GrammarPoint
): StrictGrammarQuestion {
  const correctIdx = Math.max(0, Math.min(3, (q.correct_option || 1) - 1));
  const correctText = q.options[correctIdx] || "";
  return {
    id: `bq-${q.id}`,
    grammarId: matchedGrammar ? matchedGrammar.id : q.id,
    isReview,
    promptType: "book_mcq",
    promptMain: q.question,
    choices: q.options,
    correctIndex: correctIdx,
    pattern: matchedGrammar ? matchedGrammar.pattern : correctText,
    meaning: q.translation || matchedGrammar?.meaning || "",
    structure: matchedGrammar?.structure || "",
    explanation: q.explanation || "",
    exampleJp: q.completed_sentence || q.question,
    exampleVi: q.translation || "",
  };
}

function makeDrillQuizQuestion(
  dr: MimikaraDrillItem,
  isReview: boolean,
  matchedGrammar?: GrammarPoint
): StrictGrammarQuestion {
  const correctIdx = Math.max(
    0,
    dr.choices.findIndex((c) => c.trim() === dr.answer.trim())
  );
  return {
    id: `md-${dr.id}`,
    grammarId: matchedGrammar ? matchedGrammar.id : dr.id,
    isReview,
    promptType: "book_mcq",
    promptMain: dr.question,
    promptSub: dr.hint_word ? `Chia thể từ gợi ý: （${dr.hint_word}）` : undefined,
    choices: dr.choices,
    correctIndex: correctIdx,
    pattern: matchedGrammar ? matchedGrammar.pattern : dr.pattern,
    meaning: dr.translation || matchedGrammar?.meaning || "",
    structure: matchedGrammar?.structure || dr.pattern,
    explanation: `[Mimikara ${dr.test_set}] ${dr.explanation}`,
    exampleJp: dr.completed_sentence,
    exampleVi: dr.translation,
  };
}

/**
 * Generate a textbook-balanced 10-question grammar test:
 * - Distributes questions EVENLY (round-robin) across EVERY grammar point in `targetPoints`
 *   so every pattern just studied in the stage is tested (no pattern hogging 4-5 slots, zero off-topic questions).
 * - For each grammar point:
 *   1) Prefer curated real book MCQ (`grammar_*_quiz.json`) whose ACTUAL tested answer matches that exact pattern
 *      (for N2/N1, exact `group_id` matches are prioritized first).
 *   2) Otherwise pull a real Mimikara structure drill (`mimikara_n3_drills.json`) matching that exact pattern.
 *   3) Otherwise create a fill-in-the-blank cloze from that pattern's real textbook example sentence.
 * - Reserves up to 20% (2/10) for spaced review of previously cleared stages when `reviewPoints` is non-empty.
 */
export function generateGrammarQuiz(
  targetPoints: GrammarPoint[],
  reviewPoints: GrammarPoint[],
  allLevelPoints: GrammarPoint[],
  count: number,
  levelQuizItems: GrammarQuizItem[] = [],
  targetGroupIds: number[] = [],
  clearedGroupIds: number[] = [],
  mimikaraDrills: MimikaraDrillItem[] = []
): StrictGrammarQuestion[] {
  void clearedGroupIds;
  if (targetPoints.length === 0) return [];

  const results: StrictGrammarQuestion[] = [];
  const usedQuizIds = new Set<number>();
  const usedDrillIds = new Set<number>();
  const targetGroupSet = new Set(targetGroupIds);
  const pool = allLevelPoints.length >= 4 ? allLevelPoints : targetPoints;

  const shuffledBookQs = shuffle(levelQuizItems);
  const shuffledDrills = shuffle(mimikaraDrills);

  const pickOneForPoint = (
    g: GrammarPoint,
    isReview: boolean,
    fallbackIdx: number
  ): StrictGrammarQuestion => {
    // 1a. Exact group_id + pattern match in book MCQs (ideal for N2/N1 10-per-group & N3 Keigo)
    const exactGroupMatch = shuffledBookQs.find(
      (q) =>
        !usedQuizIds.has(q.id) &&
        q.group_id === g.group_id &&
        quizMatchesGrammarPoint(q, g)
    );
    if (exactGroupMatch) {
      usedQuizIds.add(exactGroupMatch.id);
      return makeBookQuizQuestion(exactGroupMatch, isReview, g);
    }

    // 1b. Strict tested-answer match across entire level's book MCQs
    const strictBookMatch = shuffledBookQs.find(
      (q) => !usedQuizIds.has(q.id) && quizMatchesGrammarPoint(q, g)
    );
    if (strictBookMatch) {
      usedQuizIds.add(strictBookMatch.id);
      return makeBookQuizQuestion(strictBookMatch, isReview, g);
    }

    // 2. Real Mimikara N3 structure drill matching this exact pattern
    const drillMatch = shuffledDrills.find(
      (dr) => !usedDrillIds.has(dr.id) && drillMatchesGrammarPoint(dr, g)
    );
    if (drillMatch) {
      usedDrillIds.add(drillMatch.id);
      return makeDrillQuizQuestion(drillMatch, isReview, g);
    }

    // 3. Curated N2/N1 fallback by group_id (only when level is N2/N1 where quiz items are 1-to-1 per group)
    if (g.level === "N2" || g.level === "N1") {
      const groupBookFallback = shuffledBookQs.find(
        (q) => !usedQuizIds.has(q.id) && q.group_id === g.group_id && targetGroupSet.has(q.group_id)
      );
      if (groupBookFallback) {
        usedQuizIds.add(groupBookFallback.id);
        return makeBookQuizQuestion(groupBookFallback, isReview, g);
      }
    }

    // 4. Real textbook example cloze for THIS exact grammar point
    return makeGrammarQuestion(g, pool, isReview, fallbackIdx);
  };

  // Reserve up to 20% (e.g., 2 of 10) for spaced repetition from previously cleared stages
  const reviewQuota =
    reviewPoints.length > 0 ? Math.min(Math.floor(count * 0.2), reviewPoints.length) : 0;
  const targetQuota = Math.max(1, count - reviewQuota);

  // Round-robin evenly across ALL targetPoints so every studied pattern gets covered before any repeats!
  const orderedTargets = shuffle(targetPoints);
  let fallbackCounter = 0;
  while (results.length < targetQuota) {
    let addedInPass = 0;
    for (const g of orderedTargets) {
      if (results.length >= targetQuota) break;
      results.push(pickOneForPoint(g, false, fallbackCounter++));
      addedInPass++;
    }
    if (addedInPass === 0) break;
  }

  // Add spaced-repetition review questions from previously cleared stages
  if (reviewQuota > 0) {
    const pickedReviews = shuffle(reviewPoints).slice(0, reviewQuota);
    for (const rg of pickedReviews) {
      if (results.length >= count) break;
      results.push(pickOneForPoint(rg, true, fallbackCounter++));
    }
  }

  return shuffle(results).slice(0, count);
}

/**
 * Collects ALL grammar exercises (book MCQs + Mimikara structure drills) belonging to a stage's group
 * in deterministic stable ID order (no fixed 10-question cap, no reshuffling on reload).
 * Any grammar pattern in the group with 0 book/drill exercises gets 1 deterministic example cloze fallback.
 */
export function getAllStageGrammarQuiz(
  targetPoints: GrammarPoint[],
  allLevelPoints: GrammarPoint[],
  levelQuizItems: GrammarQuizItem[] = [],
  mimikaraDrills: MimikaraDrillItem[] = [],
  stageGroupId?: number
): StrictGrammarQuestion[] {
  if (targetPoints.length === 0) return [];

  const sortedTargets = [...targetPoints].sort((a, b) => a.id - b.id);
  const pool = (allLevelPoints.length >= 4 ? allLevelPoints : sortedTargets)
    .slice()
    .sort((a, b) => a.id - b.id);
  const results: StrictGrammarQuestion[] = [];
  const usedQuizIds = new Set<number>();
  const usedDrillIds = new Set<number>();
  const coveredGrammarIds = new Set<number>();

  // 1. All matching book MCQs in stable ID order
  const sortedBookQs = [...levelQuizItems].sort((a, b) => a.id - b.id);
  for (const q of sortedBookQs) {
    if (usedQuizIds.has(q.id)) continue;
    let matchedG = sortedTargets.find((g) => quizMatchesGrammarPoint(q, g));
    // For N2/N1 (curated 1-to-1 per group_id) or N3 Group 9 Keigo, include all book MCQs tagged with this group_id
    if (
      !matchedG &&
      stageGroupId != null &&
      q.group_id === stageGroupId &&
      (sortedTargets[0]?.level === "N2" || sortedTargets[0]?.level === "N1" || stageGroupId === 9)
    ) {
      matchedG = sortedTargets[0];
    }
    if (matchedG) {
      usedQuizIds.add(q.id);
      coveredGrammarIds.add(matchedG.id);
      results.push(makeBookQuizQuestion(q, false, matchedG));
    }
  }

  // 2. All matching Mimikara structure drills in stable ID order
  const sortedDrills = [...mimikaraDrills].sort((a, b) => a.id - b.id);
  for (const dr of sortedDrills) {
    if (usedDrillIds.has(dr.id)) continue;
    const matchedG = sortedTargets.find((g) => drillMatchesGrammarPoint(dr, g));
    if (matchedG) {
      usedDrillIds.add(dr.id);
      coveredGrammarIds.add(matchedG.id);
      results.push(makeDrillQuizQuestion(dr, false, matchedG));
    }
  }

  // 3. Ensure every grammar pattern in the group has at least 1 exercise (deterministic cloze/meaning fallback)
  for (let i = 0; i < sortedTargets.length; i++) {
    const g = sortedTargets[i];
    if (coveredGrammarIds.has(g.id)) continue;

    // Deterministic distractors based on g.id
    const others = pool.filter((x) => x.id !== g.id && x.pattern !== g.pattern);
    const distractors: GrammarPoint[] = [];
    if (others.length > 0) {
      const start = (g.id * 7) % others.length;
      for (let k = 0; k < Math.min(3, others.length); k++) {
        distractors.push(others[(start + k * 3) % others.length]);
      }
    }

    const stems = extractPatternStems(g.pattern);
    if (g.pattern.includes("間")) stems.push("間に", "間");
    let matchingEx: { jp: string; vi: string } | undefined;
    let matchedStem = "";
    for (const ex of g.examples || []) {
      for (const s of stems) {
        if (s.length >= 1 && ex.jp.includes(s)) {
          matchingEx = ex;
          matchedStem = s;
          break;
        }
      }
      if (matchingEx) break;
    }

    const rotateOptions = <T,>(arr: T[], seed: number): T[] => {
      if (arr.length <= 1) return arr;
      const shift = seed % arr.length;
      return [...arr.slice(shift), ...arr.slice(0, shift)];
    };

    if (matchingEx && matchedStem) {
      const masked = matchingEx.jp.replace(matchedStem, "（　　　）");
      const optionObjs = rotateOptions(
        [
          { label: g.pattern, ok: true },
          ...distractors.map((d) => ({ label: d.pattern, ok: false })),
        ],
        g.id
      );
      results.push({
        id: `gq-${g.id}`,
        grammarId: g.id,
        isReview: false,
        promptType: "cloze",
        promptMain: masked,
        choices: optionObjs.map((o) => o.label),
        correctIndex: optionObjs.findIndex((o) => o.ok),
        pattern: g.pattern,
        meaning: g.meaning,
        structure: g.structure || "",
        explanation: g.explanation || g.core || undefined,
        exampleJp: matchingEx.jp,
        exampleVi: matchingEx.vi,
      });
    } else {
      const optionObjs = rotateOptions(
        [
          { label: g.meaning, ok: true },
          ...distractors.map((d) => ({ label: d.meaning, ok: false })),
        ],
        g.id
      );
      const ex0 = g.examples?.[0];
      results.push({
        id: `gq-${g.id}`,
        grammarId: g.id,
        isReview: false,
        promptType: "meaning",
        promptMain: g.pattern,
        promptSub: g.structure || undefined,
        choices: optionObjs.map((o) => o.label),
        correctIndex: optionObjs.findIndex((o) => o.ok),
        pattern: g.pattern,
        meaning: g.meaning,
        structure: g.structure || "",
        explanation: g.explanation || g.core || undefined,
        exampleJp: ex0?.jp,
        exampleVi: ex0?.vi,
      });
    }
  }

  return results;
}

/**
 * Pick Star (Giải Sao ★) questions prioritizing:
 * 1) Star questions matching grammar patterns in targetPoints (via all pattern stems)
 * 2) Missed Star questions from wrongBank (spaced repetition)
 * 3) Same-level Star questions
 */
export function generateStarPractice(
  targetPoints: GrammarPoint[],
  levelStars: StarQuestionItem[],
  wrongStarIds: number[],
  count: number
): { item: StarQuestionItem; isReview: boolean }[] {
  if (levelStars.length === 0) return [];

  const stems = Array.from(
    new Set(
      targetPoints.flatMap((g) =>
        extractPatternStems(g.pattern).filter((s) => !GENERIC_SHORT_STEMS.has(s))
      )
    )
  );

  const matched: StarQuestionItem[] = [];
  const wrongPool: StarQuestionItem[] = [];
  const otherPool: StarQuestionItem[] = [];
  const wrongSet = new Set(wrongStarIds);

  for (const s of levelStars) {
    const hay = `${s.explanation || ""} ${s.full_sentence || ""}`;
    const hitsPattern = stems.some((c) => hay.includes(c));
    if (hitsPattern) {
      matched.push(s);
    } else if (wrongSet.has(s.id)) {
      wrongPool.push(s);
    } else {
      otherPool.push(s);
    }
  }

  const result: { item: StarQuestionItem; isReview: boolean }[] = [];
  const used = new Set<number>();

  // First: add due wrong Star items (up to 30% for spaced review)
  const reviewLimit = Math.min(Math.max(1, Math.floor(count * 0.3)), wrongPool.length);
  for (const s of shuffle(wrongPool).slice(0, reviewLimit)) {
    result.push({ item: s, isReview: true });
    used.add(s.id);
  }

  // Second: pattern-matched Star items
  for (const s of shuffle(matched)) {
    if (result.length >= count) break;
    if (used.has(s.id)) continue;
    result.push({ item: s, isReview: false });
    used.add(s.id);
  }

  // Third: fill remaining from same-level Star bank
  for (const s of shuffle(otherPool)) {
    if (result.length >= count) break;
    if (used.has(s.id)) continue;
    result.push({ item: s, isReview: false });
    used.add(s.id);
  }

  return shuffle(result);
}

const STAR_GENERIC_STEMS = new Set([
  ...GENERIC_SHORT_STEMS,
  "なら",
  "たら",
  "ても",
  "のに",
  "ので",
  "ほど",
  "そう",
  "よう",
  "たい",
  "ほしい",
  "ください",
]);

/**
 * Returns ALL Star ★ questions related to a stage's grammar group in stable ID order
 * (so previously seen questions never disappear on reload/retry).
 * Falls back deterministically to 5 same-level Star ★ questions if a group has 0 direct matches.
 */
export function getAllStageStarQuestions(
  targetPoints: GrammarPoint[],
  levelStars: StarQuestionItem[],
  wrongStarIds: number[],
  groupId: number
): { item: StarQuestionItem; isReview: boolean; isDirectMatch: boolean }[] {
  if (levelStars.length === 0) return [];

  const stems = Array.from(
    new Set(
      targetPoints.flatMap((g) =>
        extractPatternStems(g.pattern).filter(
          (s) => s.length >= 2 && !STAR_GENERIC_STEMS.has(s)
        )
      )
    )
  );

  const wrongSet = new Set(wrongStarIds);
  const sortedStars = [...levelStars].sort((a, b) => a.id - b.id);
  const matched: { item: StarQuestionItem; isReview: boolean; isDirectMatch: boolean }[] = [];

  for (const s of sortedStars) {
    const expHead = (s.explanation || "").split("|")[0] || "";
    const hay = `${s.full_sentence || ""} ${expHead}`;
    const hits = stems.some((st) => hay.includes(st));
    if (hits) {
      matched.push({ item: s, isReview: wrongSet.has(s.id), isDirectMatch: true });
    }
  }

  if (matched.length > 0) {
    return matched;
  }

  // Deterministic 5-question fallback for groups with 0 direct Star ★ matches (e.g. Keigo)
  const fallbackCount = Math.min(5, sortedStars.length);
  const start = ((Math.max(1, groupId) - 1) * 5) % sortedStars.length;
  const fallback: { item: StarQuestionItem; isReview: boolean; isDirectMatch: boolean }[] = [];
  for (let i = 0; i < fallbackCount; i++) {
    const item = sortedStars[(start + i) % sortedStars.length];
    fallback.push({ item, isReview: wrongSet.has(item.id), isDirectMatch: false });
  }
  return fallback;
}

/** Spaced-repetition interval for wrongBank: +1d -> +3d -> +7d */
export function recordWrongInBank(
  bank: Record<string, StrictWrongItem>,
  kind: "grammar" | "star",
  level: JlptLevel,
  itemId: number
): Record<string, StrictWrongItem> {
  const key = `${kind === "grammar" ? "g" : "s"}:${itemId}`;
  const prev = bank[key];
  const dayMs = 24 * 60 * 60 * 1000;
  return {
    ...bank,
    [key]: {
      key,
      kind,
      level,
      itemId,
      wrongCount: (prev?.wrongCount || 0) + 1,
      stage: 0,
      nextReviewAt: Date.now() + dayMs, // review tomorrow (+1d)
    },
  };
}

export function markReviewedInBank(
  bank: Record<string, StrictWrongItem>,
  key: string
): Record<string, StrictWrongItem> {
  const prev = bank[key];
  if (!prev) return bank;
  const nextStage = prev.stage + 1;
  const dayMs = 24 * 60 * 60 * 1000;
  // Stage 0 (+1d) -> Stage 1 (+3d) -> Stage 2 (+7d) -> Graduate (remove from bank)
  if (nextStage >= 3) {
    const copy = { ...bank };
    delete copy[key];
    return copy;
  }
  const addDays = nextStage === 1 ? 3 : 7;
  return {
    ...bank,
    [key]: {
      ...prev,
      stage: nextStage,
      nextReviewAt: Date.now() + addDays * dayMs,
    },
  };
}
