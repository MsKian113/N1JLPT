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
import type { GrammarPoint, StarQuestionItem } from "@/lib/types";
import RubyText from "./RubyText";
import {
  STRICT_BOSS_ROUND_MIN,
  STRICT_BOSS_TOTAL_MIN,
  STRICT_PASS_STAGE_PCT,
  generateGrammarQuiz,
  generateStarPractice,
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
  allStarQuestions: StarQuestionItem[];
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
  allStarQuestions,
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

  // ==================== STEP 1: FLASHCARD REVIEW STATE ====================
  const [lessonIdx, setLessonIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [rememberedSet, setRememberedSet] = useState<Set<number>>(() => new Set());
  const allRemembered =
    targetPoints.length === 0 || rememberedSet.size >= targetPoints.length;

  const goFlashcard = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(targetPoints.length - 1, nextIdx));
    setLessonIdx(clamped);
    setFlipped(false);
  };

  const handleRateFlashcard = (remembered: boolean) => {
    onRecordAction?.(1);
    let nextRemembered = rememberedSet;
    if (remembered) {
      nextRemembered = new Set(rememberedSet);
      nextRemembered.add(lessonIdx);
      setRememberedSet(nextRemembered);
    }
    // Find next unremembered card (wrap around)
    const total = targetPoints.length;
    if (nextRemembered.size >= total) {
      setFlipped(false);
      return;
    }
    for (let step = 1; step <= total; step++) {
      const cand = (lessonIdx + step) % total;
      if (!nextRemembered.has(cand)) {
        setLessonIdx(cand);
        setFlipped(false);
        return;
      }
    }
  };

  // ==================== QUIZ (MCQ) STATE ====================
  const [quizSeed, setQuizSeed] = useState(0);
  const stageQuizCount = Math.min(10, Math.max(5, targetPoints.length));
  const quizQuestions: StrictGrammarQuestion[] = useMemo(() => {
    void quizSeed;
    if (targetPoints.length === 0) return [];
    const cnt = node.kind === "boss" ? 10 : stageQuizCount;
    return generateGrammarQuiz(targetPoints, reviewPool, levelGrammar, cnt);
  }, [targetPoints, reviewPool, levelGrammar, node.kind, stageQuizCount, quizSeed]);

  const [qIdx, setQIdx] = useState(0);
  const [qSelected, setQSelected] = useState<number | null>(null);
  const [qScore, setQScore] = useState(0);
  const [qWrongIds, setQWrongIds] = useState<number[]>([]);
  const [qFinished, setQFinished] = useState(false);

  const resetQuiz = () => {
    setQuizSeed((s) => s + 1);
    setQIdx(0);
    setQSelected(null);
    setQScore(0);
    setQWrongIds([]);
    setQFinished(false);
  };

  // ==================== STAR PRACTICE STATE ====================
  const [starSeed, setStarSeed] = useState(0);
  const starCount = node.kind === "boss" ? 10 : 5;
  const starQuestions = useMemo(() => {
    void starSeed;
    return generateStarPractice(targetPoints, levelStars, wrongStarIds, starCount);
  }, [targetPoints, levelStars, wrongStarIds, starCount, starSeed]);

  const [sIdx, setSIdx] = useState(0);
  const [sPicked, setSPicked] = useState<number[]>([]);
  const [sChecked, setSChecked] = useState(false);
  const [sScore, setSScore] = useState(0);
  const [sWrongIds, setSWrongIds] = useState<number[]>([]);
  const [sFinished, setSFinished] = useState(false);

  const resetStar = () => {
    setStarSeed((s) => s + 1);
    setSIdx(0);
    setSPicked([]);
    setSChecked(false);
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
  const handleSelectMcq = (choiceIdx: number) => {
    if (qSelected !== null) return;
    const cur = quizQuestions[qIdx];
    if (!cur) return;
    setQSelected(choiceIdx);
    const ok = choiceIdx === cur.correctIndex;
    if (ok) {
      setQScore((prev) => prev + 1);
    } else {
      setQWrongIds((prev) => (prev.includes(cur.grammarId) ? prev : [...prev, cur.grammarId]));
    }
    onRecordAction?.(1);
  };

  const handleNextMcq = () => {
    if (qIdx + 1 < quizQuestions.length) {
      setQIdx((i) => i + 1);
      setQSelected(null);
    } else {
      setQFinished(true);
      if (node.kind === "stage" && node.groupId != null) {
        const pct = Math.round((qScore / Math.max(1, quizQuestions.length)) * 100);
        onFinishStageQuiz(level, node.groupId, pct, qWrongIds);
      } else if (node.kind === "boss") {
        // Move to Round 2 (Star Boss)
        setBossPhase("round2");
      }
    }
  };

  const handleToggleStarPiece = (choiceIdx: number) => {
    if (sChecked) return;
    setSPicked((prev) => {
      if (prev.includes(choiceIdx)) {
        return prev.filter((x) => x !== choiceIdx);
      }
      if (prev.length >= 4) return prev;
      return [...prev, choiceIdx];
    });
  };

  const handleCheckStar = () => {
    const cur = starQuestions[sIdx]?.item;
    if (!cur || sPicked.length !== 4 || sChecked) return;
    setSChecked(true);
    // Check both exact order OR correct choice placed at ★ position (star is 1-indexed)
    const starPos = Math.max(0, (cur.star || 3) - 1);
    const pickedAtStar = sPicked[starPos];
    const ok = pickedAtStar === cur.answer;
    if (ok) {
      setSScore((prev) => prev + 1);
    } else {
      setSWrongIds((prev) => (prev.includes(cur.id) ? prev : [...prev, cur.id]));
    }
    onRecordAction?.(1);
  };

  const handleNextStar = () => {
    if (sIdx + 1 < starQuestions.length) {
      setSIdx((i) => i + 1);
      setSPicked([]);
      setSChecked(false);
    } else {
      setSFinished(true);
      if (node.kind === "stage" && node.groupId != null) {
        const pct = Math.round((sScore / Math.max(1, starQuestions.length)) * 100);
        onFinishStagePractice(level, node.groupId, pct, sWrongIds);
      } else if (node.kind === "boss") {
        setBossPhase("result");
        onFinishBoss(level, node.weekNum, qScore, sScore, qWrongIds, sWrongIds);
      }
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

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              Câu {qIdx + 1}/{quizQuestions.length}
            </span>
            {cur.isReview && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10.5px] font-extrabold">
                🔄 Ôn ngắt quãng (bài cũ)
              </span>
            )}
          </div>
          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
            Đúng: {qScore}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-teal-500 transition-all"
            style={{ width: `${((qIdx + (answered ? 1 : 0)) / quizQuestions.length) * 100}%` }}
          />
        </div>

        {/* Prompt box */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-teal-700 dark:text-teal-300">
            {cur.promptType === "cloze"
              ? "Chọn mẫu ngữ pháp điền vào chỗ trống:"
              : "Chọn ý nghĩa đúng của mẫu ngữ pháp:"}
          </div>
          <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-relaxed">
            <RubyText text={cur.promptMain} />
          </div>
          {cur.promptSub && (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {cur.promptType === "cloze" ? `Nghĩa: ${cur.promptSub}` : `Cấu trúc: ${cur.promptSub}`}
            </div>
          )}
        </div>

        {/* 4 choices */}
        <div className="grid grid-cols-1 gap-2">
          {cur.choices.map((ch, idx) => {
            let cls =
              "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] hover:border-teal-500";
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
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelectMcq(idx)}
                className={`w-full text-left px-3.5 py-3 rounded-xl border-2 text-sm font-bold transition cursor-pointer flex items-center gap-2.5 ${cls}`}
              >
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1">{ch}</span>
              </button>
            );
          })}
        </div>

        {/* Explanation after answering */}
        {answered && (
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
                  <span className="text-emerald-700 dark:text-emerald-300">Chính xác!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span className="text-rose-700 dark:text-rose-300">
                    Chưa đúng — Đáp án: {cur.pattern}
                  </span>
                </>
              )}
            </div>
            <div className="text-slate-700 dark:text-slate-200">
              <strong>{cur.pattern}</strong> ({cur.structure}): {cur.meaning}
            </div>
            {cur.exampleJp && (
              <div className="text-slate-600 dark:text-slate-300 pt-0.5">
                <RubyText text={cur.exampleJp} />
                {cur.exampleVi && <span className="block opacity-85">→ {cur.exampleVi}</span>}
              </div>
            )}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNextMcq}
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
    const isCorrect = sChecked && sPicked[starPos] === cur.answer;

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span>
              Giải Sao ★ {sIdx + 1}/{starQuestions.length}
            </span>
            {entry.isReview && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 text-[10.5px] font-extrabold">
                🔄 Ôn câu sai cũ
              </span>
            )}
          </div>
          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">
            Đúng: {sScore}
          </span>
        </div>

        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all"
            style={{ width: `${((sIdx + (sChecked ? 1 : 0)) / starQuestions.length) * 100}%` }}
          />
        </div>

        {/* Sentence with 4 slots & ★ */}
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="text-[11px] font-extrabold uppercase tracking-wide text-amber-700 dark:text-amber-300">
            Chạm 4 mảnh theo đúng thứ tự câu (chú ý vị trí ★):
          </div>
          <div className="text-base font-bold text-slate-900 dark:text-white leading-loose flex flex-wrap items-center gap-1.5">
            {cur.prefix && <RubyText text={cur.prefix} />}
            {[0, 1, 2, 3].map((slot) => {
              const pickedChoiceIdx = sPicked[slot];
              const isStarSlot = slot === starPos;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={sChecked || pickedChoiceIdx == null}
                  onClick={() => {
                    if (pickedChoiceIdx != null) handleToggleStarPiece(pickedChoiceIdx);
                  }}
                  className={`inline-flex items-center justify-center min-w-[68px] px-2.5 py-1 rounded-lg border-2 text-sm font-extrabold transition ${
                    isStarSlot
                      ? "border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200"
                      : "border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0b1215] text-slate-800 dark:text-slate-100"
                  }`}
                >
                  {pickedChoiceIdx != null
                    ? cur.choices[pickedChoiceIdx]
                    : isStarSlot
                    ? "★"
                    : "___"}
                </button>
              );
            })}
            {cur.suffix && <RubyText text={cur.suffix} />}
          </div>
        </div>

        {/* 4 Choice chips */}
        <div className="grid grid-cols-2 gap-2">
          {cur.choices.map((ch, idx) => {
            const chosenPos = sPicked.indexOf(idx);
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
              onClick={() => setSPicked([])}
              disabled={sPicked.length === 0}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 disabled:opacity-40 cursor-pointer"
            >
              Xếp lại
            </button>
            <button
              type="button"
              onClick={handleCheckStar}
              disabled={sPicked.length !== 4}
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
                    Chính xác! (★ = {cur.choices[cur.answer]})
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <span className="text-rose-700 dark:text-rose-300">
                    Chưa đúng — Vị trí ★ là: {cur.choices[cur.answer]}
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
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNextStar}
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
          {reviewStarItems.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] p-3 text-xs space-y-1"
            >
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                <RubyText text={s.full_sentence || ""} />
              </div>
              <div className="text-amber-700 dark:text-amber-300 font-bold">
                Đáp án ★: {s.choices[s.answer]}
              </div>
              {s.meaning && <div className="text-slate-600 dark:text-slate-300">→ {s.meaning}</div>}
              {s.explanation && (
                <div className="text-slate-500 dark:text-slate-400">{s.explanation}</div>
              )}
            </div>
          ))}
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-[740px] max-h-[92vh] rounded-2xl bg-white dark:bg-[#111c20] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
        {/* HEADER */}
        <div
          className={`px-4 py-3 text-white flex items-center justify-between gap-2 ${
            node.kind === "boss"
              ? "bg-gradient-to-r from-purple-700 via-rose-700 to-amber-600"
              : "bg-gradient-to-r from-[#004646] to-[#0f766e]"
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
              {node.kind === "boss" ? (
                <>
                  <Crown className="w-3.5 h-3.5" />
                  <span>{node.bossTitle}</span>
                </>
              ) : (
                <>
                  <span>
                    STRICT MODE · {level} · Ải {node.stageNum} (Tuần {node.weekNum})
                  </span>
                </>
              )}
            </div>
            <div className="text-sm sm:text-base font-extrabold truncate">
              {node.kind === "boss"
                ? `Thắng khi đạt ≥ ${STRICT_BOSS_TOTAL_MIN}/20 & mỗi vòng ≥ ${STRICT_BOSS_ROUND_MIN}/10`
                : node.groupName}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STAGE 3-STEP BAR */}
        {node.kind === "stage" && stageProg && (
          <div className="px-3 py-2 bg-slate-50 dark:bg-[#0b1215] border-b border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setStageTab("lesson")}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                stageTab === "lesson"
                  ? "bg-[#004646] text-white border-[#004646]"
                  : stageProg.lessonCompleted
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                  : "bg-white dark:bg-slate-900 text-slate-600 border-slate-200 dark:border-slate-700"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="truncate">1. Ôn Flashcard</span>
              {stageProg.lessonCompleted && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
            </button>

            <button
              type="button"
              disabled={!stageProg.lessonCompleted}
              onClick={() => {
                setStageTab("quiz");
                resetQuiz();
              }}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition ${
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
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span className="truncate">
                2. Kiểm tra ({stageProg.quizBestPct}%)
              </span>
            </button>

            <button
              type="button"
              disabled={!stageProg.lessonCompleted}
              onClick={() => {
                setStageTab("practice");
                resetStar();
              }}
              className={`px-2 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 border transition ${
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
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Swords className="w-3.5 h-3.5" />
              )}
              <span className="truncate">
                3. Giải Sao ({stageProg.practiceBestPct}%)
              </span>
            </button>
          </div>
        )}

        {/* BOSS ROUND INDICATOR */}
        {node.kind === "boss" && !bossProg?.reviewRequired && (
          <div className="px-4 py-2 bg-slate-900 text-white flex items-center justify-between text-xs font-extrabold">
            <span className={bossPhase === "round1" ? "text-amber-300" : "text-emerald-400"}>
              Vòng 1 · Ngữ pháp tuần: {qScore}/10
            </span>
            <span className={bossPhase === "round2" ? "text-amber-300" : bossPhase === "result" ? "text-emerald-400" : "text-slate-400"}>
              Vòng 2 · Giải Sao ★: {sScore}/10
            </span>
          </div>
        )}

        {/* BODY */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {isReviewBlocked ? (
            renderMandatoryReview()
          ) : node.kind === "stage" && stageTab === "lesson" ? (
            /* ========== STEP 1: FLASHCARD FLIP REVIEW ========== */
            <div className="space-y-4">
              {targetPoints[lessonIdx] ? (
                (() => {
                  const card = targetPoints[lessonIdx];
                  const hasTwoSenses =
                    /(?:^|\s|\/)(?:2\)|②)|\s\/\s/.test(card.meaning || "") &&
                    (card.examples?.length || 0) >= 2;
                  const shownExamples = (card.examples || []).slice(0, hasTwoSenses ? 2 : 1);

                  return (
                    <>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                        <span>
                          Thẻ {lessonIdx + 1}/{targetPoints.length} · Đã nhớ{" "}
                          <strong className="text-emerald-600">
                            {rememberedSet.size}/{targetPoints.length}
                          </strong>
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={lessonIdx === 0}
                            onClick={() => goFlashcard(lessonIdx - 1)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={lessonIdx >= targetPoints.length - 1}
                            onClick={() => goFlashcard(lessonIdx + 1)}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{
                            width: `${(rememberedSet.size / Math.max(1, targetPoints.length)) * 100}%`,
                          }}
                        />
                      </div>

                      {/* FLASHCARD */}
                      <div className="rounded-2xl border-2 border-teal-200 dark:border-teal-800 bg-gradient-to-b from-teal-50/50 to-white dark:from-teal-950/20 dark:to-[#0b1215] p-5 space-y-4 shadow-xs">
                        {/* FRONT: Pattern + Japanese example(s) only */}
                        <div className="text-center space-y-2">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 text-[10.5px] font-extrabold">
                            {flipped ? "MẶT SAU · ĐÁP ÁN" : "MẶT TRƯỚC · TỰ NHỚ NGHĨA"}
                          </span>
                          <div className="text-2xl sm:text-3xl font-black text-[#004646] dark:text-teal-300">
                            {card.pattern}
                          </div>
                        </div>

                        {/* Front Examples (Japanese only before flip) */}
                        {shownExamples.length > 0 && (
                          <div className="space-y-2">
                            {shownExamples.map((ex, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111c20] p-3 text-sm space-y-1"
                              >
                                <div className="font-bold text-slate-900 dark:text-white leading-relaxed">
                                  {hasTwoSenses && (
                                    <span className="mr-1.5 text-teal-600 font-black">
                                      {i === 0 ? "①" : "②"}
                                    </span>
                                  )}
                                  <RubyText text={ex.jp} />
                                </div>
                                {flipped && (
                                  <div className="text-xs text-slate-600 dark:text-slate-300 pt-0.5">
                                    → {ex.vi}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* BACK: Revealed Meaning, Structure, Explanation */}
                        {flipped ? (
                          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3.5 space-y-2">
                            <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                              {card.meaning}
                            </div>
                            {card.structure && (
                              <div className="inline-block px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-teal-700 dark:text-teal-300">
                                {card.structure}
                              </div>
                            )}
                            {card.explanation && (
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                {card.explanation}
                              </p>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setFlipped(true)}
                            className="w-full py-3 rounded-xl bg-[#004646] hover:bg-[#005f5f] text-white text-sm font-extrabold shadow-xs cursor-pointer"
                          >
                            👁️ Lật thẻ xem nghĩa &amp; cấu trúc
                          </button>
                        )}

                        {/* Rate buttons after flip */}
                        {flipped && (
                          <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handleRateFlashcard(false)}
                              className="py-2.5 rounded-xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 text-xs sm:text-sm font-extrabold cursor-pointer"
                            >
                              🔄 Chưa nhớ (lặp lại)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRateFlashcard(true)}
                              className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer"
                            >
                              ✓ Đã nhớ →
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Pattern Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {targetPoints.map((g, idx) => (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => goFlashcard(idx)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                              idx === lessonIdx
                                ? "bg-[#004646] text-white border-[#004646]"
                                : rememberedSet.has(idx)
                                ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                                : "bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {rememberedSet.has(idx) ? "✓ " : `${idx + 1}. `}
                            {g.pattern.slice(0, 10)}
                          </button>
                        ))}
                      </div>

                      {/* Unlock Step 2 & 3 CTA */}
                      {(allRemembered || stageProg?.lessonCompleted) && (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              if (node.groupId != null) {
                                onCompleteLesson(level, node.groupId);
                                setStageTab("quiz");
                                resetQuiz();
                              }
                            }}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow-sm cursor-pointer"
                          >
                            ✓ Đã ôn xong toàn bộ Flashcard → Mở Kiểm tra &amp; Giải Sao ★
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()
              ) : (
                <div className="p-6 text-center text-sm text-slate-500">Không có mẫu ngữ pháp.</div>
              )}
            </div>
          ) : node.kind === "stage" && stageTab === "quiz" ? (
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
      </div>
    </div>
  );
}
