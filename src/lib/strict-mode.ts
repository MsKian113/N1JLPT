import type { GrammarPoint, GrammarQuizItem, StarQuestionItem } from "./types";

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

export interface StrictGameState {
  version: number;
  stages: Record<string, StageProgress>; // key: "N3:1"
  bosses: Record<string, BossProgress>; // key: "N3:W1"
  wrongBank: Record<string, StrictWrongItem>;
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

/** Extract clean Japanese core keyword from grammar pattern like "～うちに" -> "うちに" */
export function cleanPatternCore(pattern: string): string {
  return pattern
    .replace(/[～〜~]/g, "")
    .replace(/（.*?）|\(.*?\)/g, "")
    .split(/[／/・、]/)[0]
    .trim();
}

function makeGrammarQuestion(
  g: GrammarPoint,
  allPool: GrammarPoint[],
  isReview: boolean,
  idx: number
): StrictGrammarQuestion {
  const distractors = shuffle(
    allPool.filter((x) => x.id !== g.id && x.pattern !== g.pattern)
  ).slice(0, 3);

  const core = cleanPatternCore(g.pattern);
  const matchingEx = (g.examples || []).find(
    (ex) => core.length >= 2 && ex.jp.includes(core)
  );

  const useCloze = Boolean(matchingEx) && idx % 2 === 0;

  if (useCloze && matchingEx) {
    const masked = matchingEx.jp.replace(core, "（　　　）");
    const optionObjs = shuffle([
      { label: g.pattern, ok: true },
      ...distractors.map((d) => ({ label: d.pattern, ok: false })),
    ]);
    return {
      id: `gq-${g.id}-${idx}`,
      grammarId: g.id,
      isReview,
      promptType: "cloze",
      promptMain: masked,
      promptSub: matchingEx.vi,
      choices: optionObjs.map((o) => o.label),
      correctIndex: optionObjs.findIndex((o) => o.ok),
      pattern: g.pattern,
      meaning: g.meaning,
      structure: g.structure || "",
      explanation: g.explanation || undefined,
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
    id: `gq-${g.id}-${idx}`,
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
    explanation: g.explanation || undefined,
    exampleJp: ex0?.jp,
    exampleVi: ex0?.vi,
  };
}

function makeBookQuizQuestion(
  q: GrammarQuizItem,
  isReview: boolean
): StrictGrammarQuestion {
  const correctIdx = Math.max(0, Math.min(3, (q.correct_option || 1) - 1));
  const correctText = q.options[correctIdx] || "";
  return {
    id: `bq-${q.id}`,
    grammarId: q.id,
    isReview,
    promptType: "book_mcq",
    promptMain: q.question,
    choices: q.options,
    correctIndex: correctIdx,
    pattern: correctText,
    meaning: q.translation || "",
    structure: "",
    explanation: q.explanation || "",
    exampleJp: q.completed_sentence || q.question,
    exampleVi: q.translation || "",
  };
}

function quizMatchesPoints(q: GrammarQuizItem, cores: string[]): boolean {
  if (cores.length === 0) return false;
  const correctIdx = Math.max(0, Math.min(3, (q.correct_option || 1) - 1));
  const ansText = q.options[correctIdx] || "";
  const expText = q.explanation || "";
  return cores.some((c) => ansText.includes(c) || expText.includes(c));
}

/**
 * Generate grammar MCQ test:
 * 1) Strictly selects real book GrammarQuizItem questions whose tested answer/explanation matches
 *    the exact grammar patterns in targetPoints (~70%) or previously cleared reviewPoints (~30%).
 * 2) Fills remaining slots with cloze/meaning questions from targetPoints & reviewPoints
 *    so 100% of questions only test grammar the user has actually studied.
 */
export function generateGrammarQuiz(
  targetPoints: GrammarPoint[],
  reviewPoints: GrammarPoint[],
  allLevelPoints: GrammarPoint[],
  count: number,
  levelQuizItems: GrammarQuizItem[] = [],
  targetGroupIds: number[] = [],
  clearedGroupIds: number[] = []
): StrictGrammarQuestion[] {
  void targetGroupIds;
  void clearedGroupIds;
  const results: StrictGrammarQuestion[] = [];
  const usedQuizIds = new Set<number>();

  const targetCores = targetPoints
    .map((g) => cleanPatternCore(g.pattern))
    .filter((c) => c.length >= 2);
  const reviewCores = reviewPoints
    .map((g) => cleanPatternCore(g.pattern))
    .filter((c) => c.length >= 2);

  if (levelQuizItems.length > 0 && targetCores.length > 0) {
    const stageBookQs = shuffle(
      levelQuizItems.filter((q) => quizMatchesPoints(q, targetCores))
    );
    const reviewBookQs =
      reviewCores.length > 0
        ? shuffle(
            levelQuizItems.filter(
              (q) => !quizMatchesPoints(q, targetCores) && quizMatchesPoints(q, reviewCores)
            )
          )
        : [];

    const reviewQuota =
      reviewBookQs.length > 0 ? Math.min(Math.floor(count * 0.3), reviewBookQs.length) : 0;
    const targetQuota = Math.max(1, count - reviewQuota);

    for (const q of stageBookQs.slice(0, targetQuota)) {
      results.push(makeBookQuizQuestion(q, false));
      usedQuizIds.add(q.id);
    }
    for (const q of reviewBookQs.slice(0, reviewQuota)) {
      if (results.length >= count) break;
      if (usedQuizIds.has(q.id)) continue;
      results.push(makeBookQuizQuestion(q, true));
      usedQuizIds.add(q.id);
    }
  }

  // Fill any remaining slots with cloze/meaning questions from targetPoints & reviewPoints
  const remaining = count - results.length;
  if (remaining > 0 && targetPoints.length > 0) {
    const pool = allLevelPoints.length >= 4 ? allLevelPoints : targetPoints;
    const reviewQuota =
      reviewPoints.length > 0 ? Math.min(Math.floor(remaining * 0.3), reviewPoints.length) : 0;
    const targetQuota = Math.max(1, remaining - reviewQuota);

    const chosenTargets: { g: GrammarPoint; isReview: boolean }[] = [];
    const shuffledTargets = shuffle(targetPoints);
    while (chosenTargets.length < targetQuota && shuffledTargets.length > 0) {
      for (const g of shuffledTargets) {
        if (chosenTargets.length >= targetQuota) break;
        chosenTargets.push({ g, isReview: false });
      }
    }
    const chosenReviews = shuffle(reviewPoints)
      .slice(0, reviewQuota)
      .map((g) => ({ g, isReview: true }));

    const combined = shuffle([...chosenTargets, ...chosenReviews]).slice(0, remaining);
    combined.forEach((item, idx) => {
      results.push(makeGrammarQuestion(item.g, pool, item.isReview, idx));
    });
  }

  return shuffle(results).slice(0, count);
}

/**
 * Pick Star (Giải Sao ★) questions prioritizing:
 * 1) Star questions matching grammar patterns in targetPoints (via explanation / full_sentence)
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

  const cores = targetPoints
    .map((g) => cleanPatternCore(g.pattern))
    .filter((c) => c.length >= 2);

  const matched: StarQuestionItem[] = [];
  const wrongPool: StarQuestionItem[] = [];
  const otherPool: StarQuestionItem[] = [];
  const wrongSet = new Set(wrongStarIds);

  for (const s of levelStars) {
    const hay = `${s.explanation || ""} ${s.full_sentence || ""}`;
    const hitsPattern = cores.some((c) => hay.includes(c));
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
