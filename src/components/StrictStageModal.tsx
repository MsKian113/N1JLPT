"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
  XCircle,
} from "lucide-react";
import type {
  GrammarPoint,
  GrammarQuizItem,
  MimikaraDrillItem,
  StarQuestionItem,
} from "@/lib/types";
import type { SrsCardState, SrsRating } from "@/lib/srs";
import GrammarFlashcardSRS from "./GrammarFlashcardSRS";
import { GrammarQuizStepHint } from "./GrammarQuizStrategyGuide";
import RubyText from "./RubyText";
import {
  STRICT_BOSS_ROUND_MIN,
  STRICT_BOSS_TOTAL_MIN,
  STRICT_PASS_STAGE_PCT,
  generateGrammarQuiz,
  generateStarPractice,
  getAllStageGrammarQuiz,
  getAllStageStarQuestions,
  getBossProgress,
  getStageProgress,
  type JlptLevel,
  type StrictGameState,
  type StrictGrammarQuestion,
  type WorldMapNode,
} from "@/lib/strict-mode";

interface Props {
  node: WorldMapNode;
  strictState: StrictGameState;
  allGrammarPoints: GrammarPoint[];
  allGrammarQuiz: GrammarQuizItem[];
  allStarQuestions: StarQuestionItem[];
  mimikaraDrills?: MimikaraDrillItem[];
  srsMap: Record<number, SrsCardState>;
  onRateSrs: (grammarId: number, rating: SrsRating) => void;
  onEditGrammar?: (grammar: GrammarPoint) => void;
  onClose: () => void;
  onCompleteLesson: (level: JlptLevel, groupId: number) => void;
  onFinishStageQuiz: (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongGrammarIds: number[]
  ) => void;
  onFinishStagePractice: (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongStarIds: number[]
  ) => void;
  onClearStageReview: (level: JlptLevel, groupId: number) => void;
  onFinishBoss: (
    level: JlptLevel,
    weekNum: number,
    round1Score: number,
    round2Score: number,
    wrongGrammarIds: number[],
    wrongStarIds: number[]
  ) => void;
  onClearBossReview: (level: JlptLevel, weekNum: number) => void;
  onRecordAction?: (count?: number) => void;
}

type StageTab = "lesson" | "quiz" | "practice";

export default function StrictStageModal({
  node,
  strictState,
  allGrammarPoints,
  allGrammarQuiz,
  allStarQuestions,
  mimikaraDrills = [],
  srsMap,
  onRateSrs,
  onEditGrammar,
  onClose,
  onCompleteLesson,
  onFinishStageQuiz,
  onFinishStagePractice,
  onClearStageReview,
  onFinishBoss,
  onClearBossReview,
  onRecordAction,
}: Props) {
  const level = node.level;
  const levelGrammar = useMemo(
    () => allGrammarPoints.filter((g) => (g.level || "N1") === level),
    [allGrammarPoints, level]
  );
  const levelStars = useMemo(
    () => allStarQuestions.filter((s) => (s.level || "N1") === level),
    [allStarQuestions, level]
  );

  // Target grammar points for this stage or boss week
  const targetPoints = useMemo(() => {
    if (node.kind === "stage" && node.groupId != null) {
      return levelGrammar.filter((g) => (g.group_id || 1) === node.groupId);
    }
    if (node.kind === "boss" && node.weekGroupIds) {
      const set = new Set(node.weekGroupIds);
      return levelGrammar.filter((g) => set.has(g.group_id || 1));
    }
    return [];
  }, [levelGrammar, node]);

  // Spaced-review pool: grammar points from previously cleared stages + wrongBank of same level
  const reviewPool = useMemo(() => {
    const targetIds = new Set(targetPoints.map((g) => g.id));
    const clearedGroupIds = new Set<number>();
    Object.entries(strictState.stages).forEach(([k, st]) => {
      if (k.startsWith(`${level}:`) && st.cleared) {
        clearedGroupIds.add(Number(k.split(":")[1]));
      }
    });
    const wrongGrammarIds = new Set<number>();
    Object.values(strictState.wrongBank).forEach((w) => {
      if (w.kind === "grammar" && w.level === level) wrongGrammarIds.add(w.itemId);
    });
    return levelGrammar.filter(
      (g) =>
        !targetIds.has(g.id) &&
        (wrongGrammarIds.has(g.id) || clearedGroupIds.has(g.group_id || 1))
    );
  }, [levelGrammar, targetPoints, strictState, level]);

  const wrongStarIds = useMemo(
    () =>
      Object.values(strictState.wrongBank)
        .filter((w) => w.kind === "star" && w.level === level)
        .map((w) => w.itemId),
    [strictState.wrongBank, level]
  );

  // ==================== STAGE PROGRESS ====================
  const stageProg =
    node.kind === "stage" && node.groupId != null
      ? getStageProgress(strictState, level, node.groupId)
      : null;
  const bossProg =
    node.kind === "boss"
      ? getBossProgress(strictState, level, node.weekNum)
      : null;

  // Stage active tab
  const [stageTab, setStageTab] = useState<StageTab>(() => {
    if (node.kind !== "stage" || !stageProg) return "lesson";
    if (!stageProg.lessonCompleted) return "lesson";
    if (stageProg.quizBestPct < STRICT_PASS_STAGE_PCT) return "quiz";
    if (stageProg.practiceBestPct < STRICT_PASS_STAGE_PCT) return "practice";
    return "lesson";
  });

  const [flashcardKey, setFlashcardKey] = useState(0);
  // Step 1 uses the exact GrammarFlashcardSRS component from the Grammar tab.
  void ChevronLeft;
  void ChevronRight;

  const levelGrammarQuiz = useMemo(
    () => allGrammarQuiz.filter((q) => (q.level || "N1") === level),
    [allGrammarQuiz, level]
  );

  const levelMimikaraDrills = useMemo(
    () => mimikaraDrills.filter((d) => (d.level || "N3") === level),
    [mimikaraDrills, level]
  );

  const clearedGroupIdsList = useMemo(() => {
    const ids: number[] = [];
    Object.entries(strictState.stages).forEach(([k, st]) => {
      if (k.startsWith(`${level}:`) && st.cleared) {
        ids.push(Number(k.split(":")[1]));
      }
    });
    return ids;
  }, [strictState.stages, level]);

  const targetGroupIdsList = useMemo(() => {
    if (node.kind === "stage" && node.groupId != null) return [node.groupId];
    if (node.kind === "boss" && node.weekGroupIds) return node.weekGroupIds;
    return [];
  }, [node]);

  // ==================== QUIZ (MCQ) STATE ====================
  const [quizSeed, setQuizSeed] = useState(0);
  const quizQuestions: StrictGrammarQuestion[] = useMemo(() => {
    void quizSeed;
    if (targetPoints.length === 0 && levelGrammarQuiz.length === 0) return [];
    if (node.kind === "stage" && node.groupId != null) {
      return getAllStageGrammarQuiz(
        targetPoints,
        levelGrammar,
        levelGrammarQuiz,
        levelMimikaraDrills,
        node.groupId
      );
    }
    return generateGrammarQuiz(
      targetPoints,
      reviewPool,
      levelGrammar,
      10,
      levelGrammarQuiz,
      targetGroupIdsList,
      clearedGroupIdsList,
      levelMimikaraDrills
    );
  }, [
    targetPoints,
    reviewPool,
    levelGrammar,
    node.kind,
    node.groupId,
    quizSeed,
    levelGrammarQuiz,
    targetGroupIdsList,
    clearedGroupIdsList,
    levelMimikaraDrills,
  ]);

  const QUIZ_STATUS_STORAGE_KEY = "n1_quiz_item_status_v1";
  const [savedQuizStatus, setSavedQuizStatus] = useState<Record<string, "correct" | "wrong">>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(QUIZ_STATUS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, "correct" | "wrong">) : {};
    } catch {
      return {};
    }
  });

  const persistQuizStatus = (questionId: string, status: "correct" | "wrong") => {
    setSavedQuizStatus((prev) => {
      const next = { ...prev, [questionId]: status };
      try {
        window.localStorage.setItem(QUIZ_STATUS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const [qIdx, setQIdx] = useState(0);
  const [qSelected, setQSelected] = useState<number | null>(null);
  const [qEliminated, setQEliminated] = useState<Set<number>>(new Set());
  const [qHistory, setQHistory] = useState<
    Record<number, { selected: number; isCorrect: boolean; grammarId: number }>
  >({});
  const [qScore, setQScore] = useState(0);
  const [qWrongIds, setQWrongIds] = useState<number[]>([]);
  const [qFinished, setQFinished] = useState(false);

  const toggleEliminateMcq = (idx: number) => {
    setQEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const getQuizPillStatus = (idx: number): "correct" | "wrong" | null => {
    const hist = qHistory[idx];
    if (hist) return hist.isCorrect ? "correct" : "wrong";
    const cur = quizQuestions[idx];
    if (!cur) return null;
    const saved = savedQuizStatus[cur.id];
    if (saved) return saved;
    return null;
  };

  const goToQuizQuestion = (nextIdx: number, forceRetry = false) => {
    if (nextIdx < 0 || nextIdx >= quizQuestions.length) return;
    setQIdx(nextIdx);
    const saved = !forceRetry ? qHistory[nextIdx] : undefined;
    if (saved) {
      setQSelected(saved.selected);
      setQEliminated(new Set());
    } else {
      setQSelected(null);
      setQEliminated(new Set());
    }
  };

  const retryQuizQuestion = (targetIdx: number) => {
    setQHistory((prev) => {
      const next = { ...prev };
      delete next[targetIdx];
      return next;
    });
    goToQuizQuestion(targetIdx, true);
  };

  const jumpToNextWrongQuiz = () => {
    const wrongIndices = quizQuestions
      .map((_, idx) => idx)
      .filter((idx) => getQuizPillStatus(idx) === "wrong");
    if (wrongIndices.length === 0) return;
    const nextWrong = wrongIndices.find((idx) => idx > qIdx) ?? wrongIndices[0];
    retryQuizQuestion(nextWrong);
  };

  const resetQuiz = () => {
    if (node.kind === "boss") {
      setQuizSeed((s) => s + 1);
    }
    setQIdx(0);
    setQSelected(null);
    setQEliminated(new Set());
    setQHistory({});
    setQScore(0);
    setQWrongIds([]);
    setQFinished(false);
  };

  // ==================== STAR PRACTICE STATE ====================
  const [starSeed, setStarSeed] = useState(0);
  const starQuestions = useMemo(() => {
    void starSeed;
    if (node.kind === "stage" && node.groupId != null) {
      return getAllStageStarQuestions(targetPoints, levelStars, wrongStarIds, node.groupId);
    }
    return generateStarPractice(targetPoints, levelStars, wrongStarIds, 10);
  }, [targetPoints, levelStars, wrongStarIds, node.kind, node.groupId, starSeed]);

  const STAR_STATUS_STORAGE_KEY = "n1_star_item_status_v1";
  const [savedStarStatus, setSavedStarStatus] = useState<Record<number, "correct" | "wrong">>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = window.localStorage.getItem(STAR_STATUS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<number, "correct" | "wrong">) : {};
    } catch {
      return {};
    }
  });

  const persistStarStatus = (itemId: number, status: "correct" | "wrong") => {
    setSavedStarStatus((prev) => {
      const next = { ...prev, [itemId]: status };
      try {
        window.localStorage.setItem(STAR_STATUS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const [sIdx, setSIdx] = useState(0);
  const [sSlots, setSSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [sActiveSlot, setSActiveSlot] = useState<number | null>(0);
  const [sChecked, setSChecked] = useState(false);
  const [sHistory, setSHistory] = useState<
    Record<number, { slots: (number | null)[]; checked: boolean; isCorrect: boolean; itemId: number }>
  >({});
  const [sScore, setSScore] = useState(0);
  const [sWrongIds, setSWrongIds] = useState<number[]>([]);
  const [sFinished, setSFinished] = useState(false);

  const findNextEmptySlot = (slots: (number | null)[], afterSlot: number): number | null => {
    for (let offset = 1; offset <= 4; offset++) {
      const idx = (afterSlot + offset) % 4;
      if (slots[idx] === null) return idx;
    }
    return null;
  };

  const getStarPillStatus = (idx: number): "correct" | "wrong" | null => {
    const hist = sHistory[idx];
    if (hist) return hist.isCorrect ? "correct" : "wrong";
    const entry = starQuestions[idx];
    if (!entry) return null;
    const saved = savedStarStatus[entry.item.id];
    if (saved) return saved;
    return null;
  };

  const goToStarQuestion = (nextIdx: number, forceRetry = false) => {
    if (nextIdx < 0 || nextIdx >= starQuestions.length) return;
    setSIdx(nextIdx);
    const saved = !forceRetry ? sHistory[nextIdx] : undefined;
    if (saved) {
      setSSlots([...saved.slots]);
      setSChecked(saved.checked);
      setSActiveSlot(saved.checked ? null : findNextEmptySlot(saved.slots, 3));
    } else {
      setSSlots([null, null, null, null]);
      setSActiveSlot(0);
      setSChecked(false);
    }
  };

  const retryStarQuestion = (targetIdx: number) => {
    setSHistory((prev) => {
      const next = { ...prev };
      delete next[targetIdx];
      return next;
    });
    goToStarQuestion(targetIdx, true);
  };

  const jumpToNextWrongStar = () => {
    const wrongIndices = starQuestions
      .map((_, idx) => idx)
      .filter((idx) => getStarPillStatus(idx) === "wrong");
    if (wrongIndices.length === 0) return;
    const nextWrong = wrongIndices.find((idx) => idx > sIdx) ?? wrongIndices[0];
    retryStarQuestion(nextWrong);
  };

  const resetStar = () => {
    if (node.kind === "boss") {
      setStarSeed((s) => s + 1);
    }
    setSIdx(0);
    setSSlots([null, null, null, null]);
    setSActiveSlot(0);
    setSChecked(false);
    setSHistory({});
    setSScore(0);
    setSWrongIds([]);
    setSFinished(false);
  };

  // ==================== BOSS PHASE STATE ====================
  // Boss runs: round1 (10 MCQ) -> round2 (10 Star) -> result
  const [bossPhase, setBossPhase] = useState<"round1" | "round2" | "result">("round1");

  const resetBossAttempt = () => {
    resetQuiz();
    resetStar();
    setBossPhase("round1");
  };

  // ==================== HANDLERS ====================
  const computeEffectiveQuizSummary = (
    histMap: Record<number, { selected: number; isCorrect: boolean; grammarId: number }>,
    statusMap: Record<string, "correct" | "wrong">
  ) => {
    if (node.kind !== "stage") {
      const answeredList = Object.values(histMap);
      return {
        correctCount: answeredList.filter((h) => h.isCorrect).length,
        answeredCount: answeredList.length,
        wrongIds: Array.from(
          new Set(answeredList.filter((h) => !h.isCorrect).map((h) => h.grammarId))
        ),
      };
    }
    let correctCount = 0;
    let answeredCount = 0;
    const wrongSet = new Set<number>();
    quizQuestions.forEach((qq, idx) => {
      const h = histMap[idx];
      const st = h ? (h.isCorrect ? "correct" : "wrong") : statusMap[qq.id] || null;
      if (st) {
        answeredCount += 1;
        if (st === "correct") correctCount += 1;
        else wrongSet.add(qq.grammarId);
      }
    });
    return {
      correctCount,
      answeredCount,
      wrongIds: Array.from(wrongSet),
    };
  };

  const handleSelectMcq = (choiceIdx: number) => {
    if (qSelected !== null) return;
    const cur = quizQuestions[qIdx];
    if (!cur) return;
    setQSelected(choiceIdx);
    const ok = choiceIdx === cur.correctIndex;
    const nextStatusMap: Record<string, "correct" | "wrong"> = {
      ...savedQuizStatus,
      [cur.id]: ok ? "correct" : "wrong",
    };
    persistQuizStatus(cur.id, ok ? "correct" : "wrong");
    const nextHistory = {
      ...qHistory,
      [qIdx]: { selected: choiceIdx, isCorrect: ok, grammarId: cur.grammarId },
    };
    setQHistory(nextHistory);
    const { correctCount, wrongIds } = computeEffectiveQuizSummary(nextHistory, nextStatusMap);
    setQScore(correctCount);
    setQWrongIds(wrongIds);
    // Auto-save immediately as soon as stage Quiz reaches passing threshold (>= 80%) so switching tabs never loses progress
    if (node.kind === "stage" && node.groupId != null) {
      const pct = Math.round((correctCount / Math.max(1, quizQuestions.length)) * 100);
      if (pct >= STRICT_PASS_STAGE_PCT) {
        onFinishStageQuiz(level, node.groupId, pct, wrongIds);
      }
    }
    onRecordAction?.(1);
  };

  const finishQuizPractice = () => {
    const { correctCount: finalScore, wrongIds: finalWrongs } = computeEffectiveQuizSummary(
      qHistory,
      savedQuizStatus
    );
    setQScore(finalScore);
    setQWrongIds(finalWrongs);
    setQFinished(true);
    if (node.kind === "stage" && node.groupId != null) {
      const pct = Math.round((finalScore / Math.max(1, quizQuestions.length)) * 100);
      onFinishStageQuiz(level, node.groupId, pct, finalWrongs);
    } else if (node.kind === "boss") {
      // Move to Round 2 (Star Boss)
      setBossPhase("round2");
    }
  };

  const handleNextMcq = () => {
    if (qIdx + 1 < quizQuestions.length) {
      goToQuizQuestion(qIdx + 1);
    } else {
      finishQuizPractice();
    }
  };

  const handleClickStarSlot = (slotIdx: number) => {
    if (sChecked) return;
    if (sSlots[slotIdx] !== null) {
      // Clear occupied slot and focus it so user can immediately drop another piece here
      setSSlots((prev) => {
        const next = [...prev];
        next[slotIdx] = null;
        return next;
      });
      setSActiveSlot(slotIdx);
    } else {
      setSActiveSlot(slotIdx);
    }
  };

  const handleToggleStarPiece = (choiceIdx: number) => {
    if (sChecked) return;
    const existingSlot = sSlots.indexOf(choiceIdx);
    if (existingSlot !== -1) {
      // If user explicitly focused a different empty slot, move this piece there
      if (sActiveSlot !== null && sActiveSlot !== existingSlot && sSlots[sActiveSlot] === null) {
        const target = sActiveSlot;
        const next = [...sSlots];
        next[existingSlot] = null;
        next[target] = choiceIdx;
        setSSlots(next);
        setSActiveSlot(findNextEmptySlot(next, target));
      } else {
        // Otherwise remove it from its slot and focus that slot
        const next = [...sSlots];
        next[existingSlot] = null;
        setSSlots(next);
        setSActiveSlot(existingSlot);
      }
      return;
    }

    const target =
      sActiveSlot !== null && sSlots[sActiveSlot] === null
        ? sActiveSlot
        : sSlots.findIndex((x) => x === null);
    if (target === -1) return;
    const next = [...sSlots];
    next[target] = choiceIdx;
    setSSlots(next);
    setSActiveSlot(findNextEmptySlot(next, target));
  };

  const computeEffectiveStarSummary = (
    histMap: Record<number, { slots: (number | null)[]; checked: boolean; isCorrect: boolean; itemId: number }>,
    statusMap: Record<number, "correct" | "wrong">
  ) => {
    if (node.kind !== "stage") {
      const checkedList = Object.values(histMap);
      return {
        correctCount: checkedList.filter((h) => h.isCorrect).length,
        answeredCount: checkedList.length,
        wrongIds: Array.from(
          new Set(checkedList.filter((h) => !h.isCorrect).map((h) => h.itemId))
        ),
      };
    }
    let correctCount = 0;
    let answeredCount = 0;
    const wrongSet = new Set<number>();
    starQuestions.forEach((sq, idx) => {
      const h = histMap[idx];
      const st = h ? (h.isCorrect ? "correct" : "wrong") : statusMap[sq.item.id] || null;
      if (st) {
        answeredCount += 1;
        if (st === "correct") correctCount += 1;
        else wrongSet.add(sq.item.id);
      }
    });
    return {
      correctCount,
      answeredCount,
      wrongIds: Array.from(wrongSet),
    };
  };

  const handleCheckStar = () => {
    const cur = starQuestions[sIdx]?.item;
    if (!cur || sChecked) return;
    // cur.star is 1-indexed (1..4); cur.answer is 1-indexed (1..4); sSlots & cur.order are 0-indexed (0..3)
    const starPos = Math.max(0, (cur.star || 3) - 1);
    const pickedAtStar = sSlots[starPos];
    if (pickedAtStar === null) return;
    setSChecked(true);
    const correctStarChoiceIdx =
      cur.order && cur.order[starPos] != null
        ? cur.order[starPos]
        : Math.max(0, (cur.answer || 1) - 1);
    const ok = pickedAtStar === correctStarChoiceIdx;
    const nextStatusMap: Record<number, "correct" | "wrong"> = {
      ...savedStarStatus,
      [cur.id]: ok ? "correct" : "wrong",
    };
    persistStarStatus(cur.id, ok ? "correct" : "wrong");
    const nextHistory = {
      ...sHistory,
      [sIdx]: { slots: [...sSlots], checked: true, isCorrect: ok, itemId: cur.id },
    };
    setSHistory(nextHistory);
    const { correctCount, wrongIds } = computeEffectiveStarSummary(nextHistory, nextStatusMap);
    setSScore(correctCount);
    setSWrongIds(wrongIds);
    // Auto-save immediately as soon as stage Star ★ reaches passing threshold (>= 80%)
    if (node.kind === "stage" && node.groupId != null) {
      const pct = Math.round((correctCount / Math.max(1, starQuestions.length)) * 100);
      if (pct >= STRICT_PASS_STAGE_PCT) {
        onFinishStagePractice(level, node.groupId, pct, wrongIds);
      }
    }
    onRecordAction?.(1);
  };

  const finishStarPractice = () => {
    const { correctCount: finalScore, wrongIds: finalWrongs } = computeEffectiveStarSummary(
      sHistory,
      savedStarStatus
    );
    setSScore(finalScore);
    setSWrongIds(finalWrongs);
    setSFinished(true);
    if (node.kind === "stage" && node.groupId != null) {
      const pct = Math.round((finalScore / Math.max(1, starQuestions.length)) * 100);
      onFinishStagePractice(level, node.groupId, pct, finalWrongs);
    } else if (node.kind === "boss") {
      setBossPhase("result");
      onFinishBoss(level, node.weekNum, qScore, finalScore, qWrongIds, finalWrongs);
    }
  };

  const handleNextStar = () => {
    // Find next unanswered question first if navigating sequentially, else go to sIdx + 1
    if (sIdx + 1 < starQuestions.length) {
      goToStarQuestion(sIdx + 1);
    } else {
      finishStarPractice();
    }
  };

  // ==================== REVIEW REQUIRED SCREEN ====================
  const isReviewBlocked =
    (node.kind === "stage" && stageProg?.reviewRequired && stageTab !== "lesson") ||
    (node.kind === "boss" && bossProg?.reviewRequired);

  const reviewGrammarItems = useMemo(() => {
    const ids =
      node.kind === "stage"
        ? stageProg?.lastWrongGrammarIds || []
        : bossProg?.lastWrongGrammarIds || [];
    const set = new Set(ids);
    return allGrammarPoints.filter((g) => set.has(g.id));
  }, [node.kind, stageProg, bossProg, allGrammarPoints]);

  const reviewStarItems = useMemo(() => {
    const ids =
      node.kind === "stage"
        ? stageProg?.lastWrongStarIds || []
        : bossProg?.lastWrongStarIds || [];
    const set = new Set(ids);
    return allStarQuestions.filter((s) => set.has(s.id));
  }, [node.kind, stageProg, bossProg, allStarQuestions]);

  // ==================== RENDER HELPERS ====================
  const renderMcqQuestion = () => {
    const cur = quizQuestions[qIdx];
    if (!cur) {
      return (
        <div className="p-6 text-center text-sm text-slate-500">
          Không đủ dữ liệu câu hỏi cho nhóm này.
        </div>
      );
    }
    const answered = qSelected !== null;
    const isCorrect = qSelected === cur.correctIndex;
    const answeredCount = computeEffectiveQuizSummary(qHistory, savedQuizStatus).answeredCount;
    const allAnswered = answeredCount >= quizQuestions.length && quizQuestions.length > 0;

    const wrongPillCount = quizQuestions.reduce(
      (acc, _, idx) => acc + (getQuizPillStatus(idx) === "wrong" ? 1 : 0),
      0
    );
    const correctPillCount = quizQuestions.reduce(
      (acc, _, idx) => acc + (getQuizPillStatus(idx) === "correct" ? 1 : 0),
      0
    );

    return (
      <div className="space-y-3">
        {/* Compact 1-row header + numbered question pills (xanh = đúng, đỏ = sai để làm lại) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
          <span className="text-slate-700 dark:text-slate-200 font-extrabold whitespace-nowrap mr-1">
            Quiz {qIdx + 1}/{quizQuestions.length}
          </span>
          {node.kind === "stage" && quizQuestions.length > 1 && (
            <>
              {quizQuestions.map((qq, idx) => {
                const status = getQuizPillStatus(idx);
                const isCur = idx === qIdx;
                const pillCls =
                  status === "correct"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700"
                    : status === "wrong"
                    ? "bg-rose-100 text-rose-800 border-rose-400 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700"
                    : "bg-white dark:bg-[#0b1215] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400";
                return (
                  <button
                    key={`${qq.id}-${idx}`}
                    type="button"
                    onClick={() => goToQuizQuestion(idx)}
                    className={`min-w-[26px] h-6 px-1 rounded-md border text-[11px] font-extrabold transition cursor-pointer ${pillCls} ${
                      isCur ? "ring-2 ring-teal-500 scale-105" : ""
                    }`}
                    title={`Câu ${idx + 1}${status === "correct" ? " (Đã đúng)" : status === "wrong" ? " (Sai — bấm để làm lại)" : ""}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </>
          )}
          <div className="ml-auto flex items-center gap-1.5">
            {node.kind === "stage" && wrongPillCount > 0 && (
              <button
                type="button"
                onClick={jumpToNextWrongQuiz}
                className="px-2 h-6 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950/70 dark:hover:bg-rose-900/70 dark:text-rose-200 border border-rose-300 dark:border-rose-700 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap transition"
                title="Nhảy tới câu sai tiếp theo để làm lại ngay"
              >
                🔄 Ôn câu sai ({wrongPillCount})
              </button>
            )}
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold whitespace-nowrap">
              Đúng {node.kind === "stage" ? correctPillCount : qScore}/{quizQuestions.length}
            </span>
            {node.kind === "stage" && allAnswered && (
              <button
                type="button"
                onClick={finishQuizPractice}
                className="px-2.5 h-6 rounded-md bg-[#004646] hover:bg-[#005f5f] text-white text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap"
              >
                Chấm điểm →
              </button>
            )}
          </div>
        </div>

        {/* Prompt box */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5">
          <div className="text-[11px] font-extrabold text-teal-700 dark:text-teal-300">
            {cur.promptType === "meaning" ? "Chọn nghĩa đúng:" : "Chọn đáp án đúng:"}
          </div>
          <div className="text-base font-extrabold text-slate-900 dark:text-white leading-relaxed">
            <RubyText text={cur.promptMain} />
          </div>
          {cur.promptSub && (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {cur.promptSub}
            </div>
          )}
        </div>

        {/* Merged 4-step strategy + 3-step zero-spoiler hint */}
        {!answered && (
          <GrammarQuizStepHint
            question={cur.promptMain}
            options={cur.choices}
            questionKey={`${cur.id}-${qIdx}`}
            allGrammar={allGrammarPoints}
            promptType={cur.promptType}
            structure={cur.structure}
            exampleJp={cur.exampleJp}
            includeStrategy
          />
        )}

        {/* 4 choices with strike-through elimination */}
        <div className="grid grid-cols-1 gap-2">
          {cur.choices.map((ch, idx) => {
            const isElim = !answered && qEliminated.has(idx);
            let cls =
              "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] hover:border-teal-500";
            if (isElim) {
              cls =
                "border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-50";
            }
            if (answered) {
              if (idx === cur.correctIndex) {
                cls =
                  "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200";
              } else if (idx === qSelected) {
                cls =
                  "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200";
              } else {
                cls = "border-slate-200 dark:border-slate-800 opacity-55";
              }
            }
            return (
              <div key={idx} className="flex items-stretch gap-1.5">
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => handleSelectMcq(idx)}
                  className={`flex-1 text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-bold transition cursor-pointer flex items-center gap-2.5 ${cls}`}
                >
                  <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className={`flex-1 ${isElim ? "line-through" : ""}`}>{ch}</span>
                </button>
                {!answered && (
                  <button
                    type="button"
                    onClick={() => toggleEliminateMcq(idx)}
                    title={isElim ? "Bỏ gạch loại" : "Gạch loại đáp án này"}
                    className={`px-2.5 rounded-xl border text-xs font-extrabold transition cursor-pointer shrink-0 ${
                      isElim
                        ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                        : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-rose-600 hover:border-rose-300"
                    }`}
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Explanation after answering */}
        {answered && (
          <div
            className={`rounded-xl border p-3.5 space-y-2 text-xs ${
              isCorrect
                ? "border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30"
                : "border-rose-300 bg-rose-50/70 dark:bg-rose-950/30"
            }`}
          >
            <div className="font-extrabold flex items-center gap-1.5 text-sm">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Đúng · {cur.pattern}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span className="text-rose-700 dark:text-rose-300">
                    Sai · Đáp án: {cur.pattern}
                  </span>
                </>
              )}
            </div>

            {cur.exampleJp && (
              <div className="text-slate-800 dark:text-slate-100 font-semibold">
                <RubyText text={cur.exampleJp} />
                {cur.exampleVi && (
                  <span className="block text-slate-600 dark:text-slate-300 font-normal mt-0.5">
                    → {cur.exampleVi}
                  </span>
                )}
              </div>
            )}

            {cur.explanation && (
              <div className="rounded-lg bg-white/80 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700 p-2.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                <span className="font-extrabold text-[#004646] dark:text-teal-300">
                  💡 Vì sao chọn:{" "}
                </span>
                {cur.explanation}
              </div>
            )}

            {!cur.explanation && cur.structure && (
              <div className="text-slate-700 dark:text-slate-200">
                <strong>{cur.pattern}</strong> ({cur.structure}): {cur.meaning}
              </div>
            )}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {node.kind === "stage" && qIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => goToQuizQuestion(qIdx - 1)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    ← Câu trước
                  </button>
                )}
                {node.kind === "stage" && (
                  <button
                    type="button"
                    onClick={() => retryQuizQuestion(qIdx)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Làm lại câu này
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={allAnswered && qIdx + 1 >= quizQuestions.length ? finishQuizPractice : handleNextMcq}
                className="px-4 py-2 rounded-xl bg-[#004646] hover:bg-[#005f5f] text-white text-xs font-extrabold cursor-pointer"
              >
                {qIdx + 1 < quizQuestions.length
                  ? "Câu tiếp theo →"
                  : node.kind === "boss"
                  ? "Sang Vòng 2: Giải Sao ★ →"
                  : "Xem kết quả →"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderStarQuestion = () => {
    const entry = starQuestions[sIdx];
    const cur = entry?.item;
    if (!cur) {
      return (
        <div className="p-6 text-center space-y-3">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            Bộ đề Giải Sao ★ đang tải nền, vui lòng đợi 1 giây rồi thử lại nhé!
          </div>
          <button
            type="button"
            onClick={resetStar}
            className="px-4 py-2 rounded-xl bg-[#004646] text-white text-xs font-extrabold cursor-pointer"
          >
            Tải lại câu hỏi ★
          </button>
        </div>
      );
    }

    const starPos = Math.max(0, (cur.star || 3) - 1);
    const correctStarChoiceIdx =
      cur.order && cur.order[starPos] != null
        ? cur.order[starPos]
        : Math.max(0, (cur.answer || 1) - 1);
    const isCorrect = sChecked && sSlots[starPos] === correctStarChoiceIdx;
    const anyFilled = sSlots.some((x) => x !== null);
    const checkedCount = computeEffectiveStarSummary(sHistory, savedStarStatus).answeredCount;
    const allAnswered = checkedCount >= starQuestions.length && starQuestions.length > 0;

    const wrongPillCount = starQuestions.reduce(
      (acc, _, idx) => acc + (getStarPillStatus(idx) === "wrong" ? 1 : 0),
      0
    );
    const correctPillCount = starQuestions.reduce(
      (acc, _, idx) => acc + (getStarPillStatus(idx) === "correct" ? 1 : 0),
      0
    );

    return (
      <div className="space-y-3">
        {/* Compact 1-row header + numbered question pills (xanh = đúng, đỏ = sai để làm lại) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
          <span className="text-slate-700 dark:text-slate-200 font-extrabold whitespace-nowrap mr-1">
            ★ {sIdx + 1}/{starQuestions.length}
          </span>
          {node.kind === "stage" && starQuestions.length > 1 && (
            <>
              {starQuestions.map((sq, idx) => {
                const status = getStarPillStatus(idx);
                const isCur = idx === sIdx;
                const pillCls =
                  status === "correct"
                    ? "bg-emerald-100 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700"
                    : status === "wrong"
                    ? "bg-rose-100 text-rose-800 border-rose-400 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700"
                    : "bg-white dark:bg-[#0b1215] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400";
                return (
                  <button
                    key={sq.item.id}
                    type="button"
                    onClick={() => goToStarQuestion(idx)}
                    className={`min-w-[26px] h-6 px-1 rounded-md border text-[11px] font-extrabold transition cursor-pointer ${pillCls} ${
                      isCur ? "ring-2 ring-amber-500 scale-105" : ""
                    }`}
                    title={`Câu ${idx + 1}${status === "correct" ? " (Đã đúng)" : status === "wrong" ? " (Sai — bấm để làm lại)" : ""}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </>
          )}
          <div className="ml-auto flex items-center gap-1.5">
            {node.kind === "stage" && wrongPillCount > 0 && (
              <button
                type="button"
                onClick={jumpToNextWrongStar}
                className="px-2 h-6 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-800 dark:bg-rose-950/70 dark:hover:bg-rose-900/70 dark:text-rose-200 border border-rose-300 dark:border-rose-700 text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap transition"
                title="Nhảy tới câu sai tiếp theo để làm lại ngay"
              >
                🔄 Ôn câu sai ({wrongPillCount})
              </button>
            )}
            <span className="text-emerald-600 dark:text-emerald-400 font-extrabold whitespace-nowrap">
              Đúng {node.kind === "stage" ? correctPillCount : sScore}/{starQuestions.length}
            </span>
            {node.kind === "stage" && allAnswered && (
              <button
                type="button"
                onClick={finishStarPractice}
                className="px-2.5 h-6 rounded-md bg-[#004646] hover:bg-[#005f5f] text-white text-[10.5px] font-extrabold cursor-pointer whitespace-nowrap"
              >
                Chấm điểm →
              </button>
            )}
          </div>
        </div>

        {/* Sentence with 4 independent slots & ★ on 1 clean row */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4">
          <div className="text-base font-bold text-slate-900 dark:text-white leading-loose flex flex-wrap items-center gap-1.5">
            {cur.prefix && <RubyText text={cur.prefix} inline />}
            {[0, 1, 2, 3].map((slot) => {
              const pickedChoiceIdx = sSlots[slot];
              const isStarSlot = slot === starPos;
              const isActive = !sChecked && sActiveSlot === slot;
              const slotOk =
                sChecked &&
                pickedChoiceIdx !== null &&
                cur.order &&
                pickedChoiceIdx === cur.order[slot];
              const slotBad =
                sChecked &&
                pickedChoiceIdx !== null &&
                cur.order &&
                pickedChoiceIdx !== cur.order[slot];
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={sChecked}
                  onClick={() => handleClickStarSlot(slot)}
                  title={
                    pickedChoiceIdx !== null
                      ? "Chạm để bỏ mảnh này và chọn lại"
                      : `Chạm để điền vào ${isStarSlot ? "ô ★" : `ô #${slot + 1}`}`
                  }
                  className={`inline-flex items-center justify-center gap-1 min-w-[54px] px-2 py-0.5 rounded-lg border-2 text-sm font-extrabold transition cursor-pointer ${
                    slotOk
                      ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200"
                      : slotBad
                      ? "border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200"
                      : isActive
                      ? isStarSlot
                        ? "border-amber-500 ring-2 ring-amber-400/70 bg-amber-100/90 dark:bg-amber-900/50 text-amber-950 dark:text-amber-100 scale-[1.03]"
                        : "border-teal-500 ring-2 ring-teal-400/70 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-100 scale-[1.03]"
                      : isStarSlot
                      ? "border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70"
                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0b1215] text-slate-800 dark:text-slate-100 hover:border-teal-400"
                  }`}
                >
                  <span
                    className={`text-[10px] font-black ${
                      isStarSlot
                        ? "text-amber-600 dark:text-amber-300"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {isStarSlot ? "★" : `#${slot + 1}`}
                  </span>
                  <span>
                    {pickedChoiceIdx !== null ? cur.choices[pickedChoiceIdx] : "___"}
                  </span>
                </button>
              );
            })}
            {cur.suffix && <RubyText text={cur.suffix} inline />}
          </div>
        </div>

        {/* 4 Choice chips */}
        <div className="grid grid-cols-2 gap-2">
          {cur.choices.map((ch, idx) => {
            const chosenPos = sSlots.indexOf(idx);
            const used = chosenPos !== -1;
            return (
              <button
                key={idx}
                type="button"
                disabled={sChecked}
                onClick={() => handleToggleStarPiece(idx)}
                className={`px-3 py-2.5 rounded-xl border-2 text-sm font-bold transition cursor-pointer flex items-center justify-between gap-2 ${
                  used
                    ? "border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200"
                    : "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] hover:border-amber-400"
                }`}
              >
                <span>
                  {idx + 1}. {ch}
                </span>
                {used && (
                  <span className="px-1.5 py-0.5 rounded bg-teal-600 text-white text-[10px] font-black">
                    {chosenPos === starPos ? "★" : `#${chosenPos + 1}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!sChecked ? (
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setSSlots([null, null, null, null]);
                setSActiveSlot(0);
              }}
              disabled={!anyFilled}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 disabled:opacity-40 cursor-pointer"
            >
              Xếp lại
            </button>
            <button
              type="button"
              onClick={handleCheckStar}
              disabled={sSlots[starPos] === null}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              Kiểm tra vị trí ★
            </button>
          </div>
        ) : (
          <div
            className={`rounded-xl border p-3.5 space-y-1.5 text-xs ${
              isCorrect
                ? "border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30"
                : "border-rose-300 bg-rose-50/70 dark:bg-rose-950/30"
            }`}
          >
            <div className="font-extrabold flex items-center gap-1.5 text-sm">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-300">
                    Chính xác! (★ = {correctStarChoiceIdx + 1}. {cur.choices[correctStarChoiceIdx]})
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span className="text-rose-700 dark:text-rose-300">
                    Chưa đúng — Vị trí ★ là: {correctStarChoiceIdx + 1}. {cur.choices[correctStarChoiceIdx]}
                  </span>
                </>
              )}
            </div>
            <div className="text-slate-800 dark:text-slate-100 font-semibold">
              <RubyText text={cur.full_sentence || ""} />
            </div>
            {cur.meaning && (
              <div className="text-slate-600 dark:text-slate-300">→ {cur.meaning}</div>
            )}
            {cur.explanation && (
              <div className="text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-black/20 rounded-lg p-2">
                {cur.explanation}
              </div>
            )}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {node.kind === "stage" && sIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => goToStarQuestion(sIdx - 1)}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    ← Câu trước
                  </button>
                )}
                {node.kind === "stage" && (
                  <button
                    type="button"
                    onClick={() => retryStarQuestion(sIdx)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Làm lại câu này
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={allAnswered && sIdx + 1 >= starQuestions.length ? finishStarPractice : handleNextStar}
                className="px-4 py-2 rounded-xl bg-[#004646] hover:bg-[#005f5f] text-white text-xs font-extrabold cursor-pointer"
              >
                {sIdx + 1 < starQuestions.length ? "Câu tiếp theo →" : "Xem kết quả →"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderMandatoryReview = () => (
    <div className="space-y-4">
      <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 p-3.5 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-extrabold text-amber-900 dark:text-amber-200 text-sm">
            Bắt buộc ôn lại câu sai trước khi thi lại (Strict Mode)
          </div>
          <p className="text-amber-800/90 dark:text-amber-300/90">
            Bạn không cần học lại bài từ đầu — chỉ cần đọc kỹ các câu vừa làm sai bên dưới rồi bấm xác nhận để nhận đề xáo trộn mới!
          </p>
        </div>
      </div>

      {reviewGrammarItems.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            📖 Ngữ pháp cần ghi nhớ ({reviewGrammarItems.length} mẫu)
          </div>
          {reviewGrammarItems.map((g) => (
            <div
              key={g.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] p-3 text-xs space-y-1"
            >
              <div className="font-extrabold text-sm text-[#004646] dark:text-teal-300">
                {g.pattern}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <strong>Cấu trúc:</strong> {g.structure}
              </div>
              <div className="text-slate-800 dark:text-slate-100">
                <strong>Nghĩa:</strong> {g.meaning}
              </div>
              {g.examples?.[0] && (
                <div className="pt-1 text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                  <RubyText text={g.examples[0].jp} />
                  <span className="block opacity-80">→ {g.examples[0].vi}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {reviewStarItems.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-600 dark:text-slate-300">
            ★ Câu Giải Sao vừa sai ({reviewStarItems.length} câu)
          </div>
          {reviewStarItems.map((s) => {
            const sp = Math.max(0, (s.star || 3) - 1);
            const ansIdx =
              s.order && s.order[sp] != null ? s.order[sp] : Math.max(0, (s.answer || 1) - 1);
            return (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] p-3 text-xs space-y-1"
            >
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                <RubyText text={s.full_sentence || ""} />
              </div>
              <div className="text-amber-700 dark:text-amber-300 font-bold">
                Đáp án ★: {ansIdx + 1}. {s.choices[ansIdx]}
              </div>
              {s.meaning && <div className="text-slate-600 dark:text-slate-300">→ {s.meaning}</div>}
              {s.explanation && (
                <div className="text-slate-500 dark:text-slate-400">{s.explanation}</div>
              )}
            </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (node.kind === "stage" && node.groupId != null) {
            onClearStageReview(level, node.groupId);
            resetQuiz();
            resetStar();
          } else if (node.kind === "boss") {
            onClearBossReview(level, node.weekNum);
            resetBossAttempt();
          }
        }}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-sm font-extrabold shadow-sm cursor-pointer"
      >
        ✓ Đã ôn kỹ câu sai — Mở đề thi lại mới
      </button>
    </div>
  );

  // ==================== MAIN MODAL RENDER ====================
  const quizPassed = (stageProg?.quizBestPct || 0) >= STRICT_PASS_STAGE_PCT;
  const practicePassed = (stageProg?.practiceBestPct || 0) >= STRICT_PASS_STAGE_PCT;

  return (
    <div className="w-full space-y-3">
      {/* FULL-PAGE TOP BAR WITH BACK TO MAP */}
      <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div
          className={`px-3.5 py-2.5 text-white flex items-center justify-between gap-2 ${
            node.kind === "boss"
              ? "bg-gradient-to-r from-purple-700 via-rose-700 to-amber-600"
              : "bg-gradient-to-r from-[#004646] to-[#0f766e]"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Bản đồ</span>
          </button>

          <div className="min-w-0 flex-1 text-right">
            <div className="inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-wide text-amber-300">
              {node.kind === "boss" ? (
                <>
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{node.bossTitle}</span>
                </>
              ) : (
                <span>
                  {level} · Ải {node.stageNum} (Tuần {node.weekNum})
                </span>
              )}
            </div>
            <div className="text-xs sm:text-sm font-extrabold truncate">
              {node.kind === "boss"
                ? `Đạt ≥ ${STRICT_BOSS_TOTAL_MIN}/20 · mỗi vòng ≥ ${STRICT_BOSS_ROUND_MIN}/10`
                : node.groupName}
            </div>
          </div>
        </div>

        {/* STAGE 3-STEP BAR */}
        {node.kind === "stage" && stageProg && (
          <div className="px-2.5 py-2 bg-slate-50 dark:bg-[#0b1215] grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setStageTab("lesson");
                setFlashcardKey((k) => k + 1);
              }}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 border transition cursor-pointer whitespace-nowrap ${
                stageTab === "lesson"
                  ? "bg-[#004646] text-white border-[#004646]"
                  : stageProg.lessonCompleted
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                  : "bg-white dark:bg-slate-900 text-slate-600 border-slate-200 dark:border-slate-700"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>1. Thẻ</span>
              {stageProg.lessonCompleted && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            </button>

            <button
              type="button"
              disabled={!stageProg.lessonCompleted}
              onClick={() => {
                setStageTab("quiz");
                if (qFinished) resetQuiz();
              }}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 border transition whitespace-nowrap ${
                !stageProg.lessonCompleted
                  ? "bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : stageTab === "quiz"
                  ? "bg-[#004646] text-white border-[#004646] cursor-pointer"
                  : quizPassed
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 cursor-pointer"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 cursor-pointer"
              }`}
            >
              {!stageProg.lessonCompleted ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>2. Quiz{stageProg.quizBestPct > 0 ? ` ${stageProg.quizBestPct}%` : ""}</span>
            </button>

            <button
              type="button"
              disabled={!stageProg.lessonCompleted}
              onClick={() => {
                setStageTab("practice");
                if (sFinished) resetStar();
              }}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1 border transition whitespace-nowrap ${
                !stageProg.lessonCompleted
                  ? "bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : stageTab === "practice"
                  ? "bg-amber-500 text-slate-950 border-amber-600 cursor-pointer"
                  : practicePassed
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 cursor-pointer"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 cursor-pointer"
              }`}
            >
              {!stageProg.lessonCompleted ? (
                <Lock className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Swords className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>3. Sao ★{stageProg.practiceBestPct > 0 ? ` ${stageProg.practiceBestPct}%` : ""}</span>
            </button>
          </div>
        )}

        {/* BOSS ROUND INDICATOR */}
        {node.kind === "boss" && !bossProg?.reviewRequired && (
          <div className="px-4 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-extrabold">
            <span className={bossPhase === "round1" ? "text-amber-300" : "text-emerald-400"}>
              V1 Ngữ pháp: {qScore}/10
            </span>
            <span className={bossPhase === "round2" ? "text-amber-300" : bossPhase === "result" ? "text-emerald-400" : "text-slate-400"}>
              V2 Giải Sao ★: {sScore}/10
            </span>
          </div>
        )}
      </div>

      {/* FULL-WIDTH BODY (no nested squeeze for Flashcards!) */}
      {isReviewBlocked ? (
        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          {renderMandatoryReview()}
        </div>
      ) : node.kind === "stage" && stageTab === "lesson" ? (
        <div className="space-y-3">
          <GrammarFlashcardSRS
            key={flashcardKey}
            grammarPoints={targetPoints}
            allGrammar={allGrammarPoints}
            grammarGroups={[[node.groupId || 1, node.groupName || `Nhóm ${node.groupId || 1}`]]}
            srsMap={srsMap}
            onRateSrs={onRateSrs}
            onOpenDetail={() => {}}
            onEditGrammar={onEditGrammar}
            lockedGroupMode
            onAllDone={() => {
              if (node.groupId != null) {
                onCompleteLesson(level, node.groupId);
              }
            }}
          />
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-slate-200 dark:border-slate-800 p-4 sm:p-5">
          {node.kind === "stage" && stageTab === "quiz" ? (
            /* ========== STEP 2: STAGE QUIZ ========== */
            !qFinished ? (
              renderMcqQuestion()
            ) : (
              <div className="p-4 text-center space-y-4">
                {(() => {
                  const pct = Math.round((qScore / Math.max(1, quizQuestions.length)) * 100);
                  const ok = pct >= STRICT_PASS_STAGE_PCT;
                  return (
                    <>
                      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800">
                        {ok ? (
                          <Award className="w-8 h-8 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="w-8 h-8 text-rose-500" />
                        )}
                      </div>
                      <div>
                        <div className="text-lg font-black text-slate-900 dark:text-white">
                          Kiểm tra kiến thức: {qScore}/{quizQuestions.length} ({pct}%)
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {ok
                            ? "Đạt yêu cầu (≥ 80%)! Hãy hoàn thành tiếp phần Giải Sao ★ để qua ải."
                            : `Chưa đạt mức tối thiểu ${STRICT_PASS_STAGE_PCT}%. Hãy ôn câu sai rồi thi lại nhé!`}
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        {ok ? (
                          <button
                            type="button"
                            onClick={() => {
                              setStageTab("practice");
                              resetStar();
                            }}
                            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-extrabold cursor-pointer"
                          >
                            Sang Bước 3: Luyện Giải Sao ★ →
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={resetQuiz}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#004646] text-white text-sm font-extrabold cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Thi lại đề mới
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )
          ) : node.kind === "stage" && stageTab === "practice" ? (
            /* ========== STEP 3: STAGE STAR PRACTICE ========== */
            !sFinished ? (
              renderStarQuestion()
            ) : (
              <div className="p-4 text-center space-y-4">
                {(() => {
                  const pct = Math.round((sScore / Math.max(1, starQuestions.length)) * 100);
                  const ok = pct >= STRICT_PASS_STAGE_PCT;
                  const stageClearedNow = ok && quizPassed;
                  return (
                    <>
                      <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800">
                        {stageClearedNow ? (
                          <Crown className="w-8 h-8 text-amber-500" />
                        ) : ok ? (
                          <Award className="w-8 h-8 text-emerald-500" />
                        ) : (
                          <AlertTriangle className="w-8 h-8 text-rose-500" />
                        )}
                      </div>
                      <div>
                        <div className="text-lg font-black text-slate-900 dark:text-white">
                          Luyện tập Giải Sao ★: {sScore}/{starQuestions.length} ({pct}%)
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {stageClearedNow
                            ? "🎉 CHÚC MỪNG QUA ẢI! Mario Nấm Lá đã cắm cờ và mở khóa ải tiếp theo!"
                            : ok
                            ? "Đạt Giải Sao ★ (≥ 80%)! Hoàn thành thêm Bước 2 (Kiểm tra ≥ 80%) để qua ải."
                            : `Chưa đạt ${STRICT_PASS_STAGE_PCT}%. Hãy ôn lại câu sai rồi làm lại nhé!`}
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        {stageClearedNow ? (
                          <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer"
                          >
                            Về bản đồ Mario →
                          </button>
                        ) : ok ? (
                          <button
                            type="button"
                            onClick={() => {
                              setStageTab("quiz");
                              resetQuiz();
                            }}
                            className="px-5 py-2.5 rounded-xl bg-[#004646] text-white text-sm font-extrabold cursor-pointer"
                          >
                            Sang Bước 2: Kiểm tra kiến thức
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={resetStar}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-sm font-extrabold cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Làm lại Giải Sao ★
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )
          ) : /* ========== WEEKLY BOSS ARENA ========== */
          bossPhase === "round1" ? (
            renderMcqQuestion()
          ) : bossPhase === "round2" ? (
            renderStarQuestion()
          ) : (
            <div className="p-4 text-center space-y-4">
              {(() => {
                const total = qScore + sScore;
                const won =
                  total >= STRICT_BOSS_TOTAL_MIN &&
                  qScore >= STRICT_BOSS_ROUND_MIN &&
                  sScore >= STRICT_BOSS_ROUND_MIN;
                return (
                  <>
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40">
                      {won ? (
                        <Crown className="w-9 h-9 text-amber-500" />
                      ) : (
                        <ShieldAlert className="w-9 h-9 text-rose-500" />
                      )}
                    </div>
                    <div>
                      <div className="text-xl font-black text-slate-900 dark:text-white">
                        {won ? "👑 HẠ GỤC BOSS THÀNH CÔNG!" : "⚔️ CHƯA HẠ ĐƯỢC BOSS"}
                      </div>
                      <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">
                        Tổng điểm: {total}/20 · Vòng 1 (Ngữ pháp): {qScore}/10 · Vòng 2 (Giải Sao ★):{" "}
                        {sScore}/10
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {won
                          ? node.isFinalBoss
                            ? `Chúc mừng phá đảo ${level}! World tiếp theo đã được mở khóa!`
                            : "Tuần học tiếp theo trên bản đồ Mario đã mở khóa!"
                          : `Cần tổng ≥ ${STRICT_BOSS_TOTAL_MIN}/20 VÀ mỗi vòng ≥ ${STRICT_BOSS_ROUND_MIN}/10. Các câu sai đã được lưu vào danh sách ôn tập.`}
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                      {won ? (
                        <button
                          type="button"
                          onClick={onClose}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer"
                        >
                          Về bản đồ Mario →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={resetBossAttempt}
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-extrabold cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" />
                          Ôn câu sai &amp; Đấu lại Boss
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
