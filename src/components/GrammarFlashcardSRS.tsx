"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, Layers, Lightbulb, Pencil, RotateCcw, Shuffle } from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import {
  formatDurationVi,
  getSrsBadge,
  previewNextSrs,
  type SrsCardState,
  type SrsRating,
} from "@/lib/srs";
import { findCrossLevelRelatedGrammar, findGrammar2hongoSource } from "@/lib/related-grammar";
import { findCooccurringAdverbs } from "@/lib/grammar-adverbs";
import { splitPatternLines } from "@/lib/highlight-grammar";
import RubyText from "./RubyText";

export type { SrsCardState };

interface Props {
  grammarPoints: GrammarPoint[];
  allGrammar?: GrammarPoint[];
  grammarGroups: [number, string][];
  srsMap: Record<number, SrsCardState>;
  onRateSrs: (grammarId: number, rating: SrsRating) => void;
  onOpenDetail: (grammarId: number) => void;
  onEditGrammar?: (grammar: GrammarPoint) => void;
  initialGroupFilter?: number;
  lockedGroupMode?: boolean;
  onAllDone?: () => void;
}

export default function GrammarFlashcardSRS({
  grammarPoints,
  allGrammar = [],
  grammarGroups,
  srsMap,
  onRateSrs,
  onOpenDetail,
  onEditGrammar,
  initialGroupFilter = 0,
  lockedGroupMode = false,
  onAllDone,
}: Props) {
  const [groupFilter, setGroupFilter] = useState<number>(initialGroupFilter);
  useEffect(() => {
    setGroupFilter(initialGroupFilter);
  }, [initialGroupFilter]);
  // Chuẩn Anki: mặc định bật "Đến hạn" ở tab Ngữ pháp, còn trong ải Strict Mode ôn toàn bộ thẻ của nhóm
  const [dueOnly, setDueOnly] = useState<boolean>(!lockedGroupMode);
  const [queue, setQueue] = useState<number[]>([]);
  const [cardPos, setCardPos] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showRelated, setShowRelated] = useState(false);
  const [expandedRelId, setExpandedRelId] = useState<number | null>(null);
  const [sessionDone, setSessionDone] = useState(0);
  const [sessionLearning, setSessionLearning] = useState<Set<number>>(new Set());
  const [toastMsg, setToastMsg] = useState("");

  const buildQueue = (shuffle = false, forceAll = false) => {
    const now = Date.now();
    const useDueFilter = forceAll ? false : dueOnly;
    const filtered = grammarPoints.filter((g) => {
      if (groupFilter !== 0 && g.group_id !== groupFilter) return false;
      if (useDueFilter) {
        const st = srsMap[g.id];
        // Giữ thẻ mới (!st || reps === 0) hoặc thẻ đã đến hạn (dueAt <= now)
        if (st && st.reps > 0 && st.dueAt > now) return false;
      }
      return true;
    });

    let ordered: GrammarPoint[];
    if (shuffle) {
      ordered = [...filtered].sort(() => Math.random() - 0.5);
    } else if (lockedGroupMode || !useDueFilter) {
      // Giữ nguyên thứ tự gốc của nhóm trong dữ liệu (không tự ý xáo vị trí theo dueAt)
      ordered = [...filtered].sort((a, b) => a.id - b.id);
    } else {
      // Chế độ "Đến hạn" ở tab Ngữ pháp: ưu tiên thẻ đến hạn ôn cũ nhất -> thẻ mới
      ordered = [...filtered].sort((a, b) => {
        const sa = srsMap[a.id];
        const sb = srsMap[b.id];
        const rank = (st: SrsCardState | undefined) => {
          if (st && st.reps > 0 && st.dueAt <= now) return 0; // Đến hạn ôn
          if (!st || st.reps === 0) return 1; // Thẻ mới
          return 2; // Chưa đến hạn
        };
        const ra = rank(sa);
        const rb = rank(sb);
        if (ra !== rb) return ra - rb;
        if (ra === 0 || ra === 2) {
          return (sa?.dueAt ?? 0) - (sb?.dueAt ?? 0);
        }
        return a.id - b.id;
      });
    }

    setQueue(ordered.map((g) => g.id));
    setCardPos(0);
    setRevealed(false);
    setShowHint(false);
  };

  useEffect(() => {
    buildQueue(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grammarPoints, groupFilter, dueOnly]);

  const safeCardPos = queue.length > 0 ? Math.min(cardPos, queue.length - 1) : 0;

  const currentCard = useMemo(() => {
    if (queue.length === 0) return undefined;
    return grammarPoints.find((g) => g.id === queue[safeCardPos]);
  }, [queue, safeCardPos, grammarPoints]);

  const crossLevelRelated = useMemo(() => {
    if (!currentCard || allGrammar.length === 0) return [];
    return findCrossLevelRelatedGrammar(currentCard, allGrammar);
  }, [currentCard, allGrammar]);

  const current2hongoSource = useMemo(() => {
    if (!currentCard || allGrammar.length === 0) return undefined;
    return findGrammar2hongoSource(currentCard, allGrammar);
  }, [currentCard, allGrammar]);

  const cooccurringAdverbs = useMemo(
    () => (currentCard ? findCooccurringAdverbs(currentCard) : []),
    [currentCard]
  );

  useEffect(() => {
    setExpandedRelId(null);
    setShowRelated(false);
  }, [currentCard?.id]);

  const stats = useMemo(() => {
    const now = Date.now();
    let dueCnt = 0;
    let newCnt = 0;
    let learningCnt = 0;
    let masteredCnt = 0;
    let nearestFutureDue: number | null = null;

    for (const g of grammarPoints) {
      if (groupFilter !== 0 && g.group_id !== groupFilter) continue;
      const st = srsMap[g.id];
      if (!st || st.reps === 0) {
        newCnt++;
      } else {
        if (st.dueAt <= now) {
          dueCnt++;
        } else if (nearestFutureDue === null || st.dueAt < nearestFutureDue) {
          nearestFutureDue = st.dueAt;
        }
        if (st.box >= 3) {
          masteredCnt++;
        } else {
          learningCnt++;
        }
      }
    }
    return {
      dueCnt,
      newCnt,
      learningCnt: Math.max(learningCnt, sessionLearning.size),
      masteredCnt,
      nearestFutureDue,
    };
  }, [grammarPoints, groupFilter, srsMap, sessionLearning]);

  const currentSrsState = currentCard ? srsMap[currentCard.id] : undefined;
  const currentBadge = useMemo(
    () => getSrsBadge(currentSrsState),
    [currentSrsState]
  );

  const nextIntervals = useMemo(
    () => ({
      again: previewNextSrs(currentSrsState, "again").label,
      hard: previewNextSrs(currentSrsState, "hard").label,
      good: previewNextSrs(currentSrsState, "good").label,
      easy: previewNextSrs(currentSrsState, "easy").label,
    }),
    [currentSrsState]
  );

  const handlePrevCard = () => {
    if (queue.length <= 1) return;
    setCardPos((p) => (p - 1 + queue.length) % queue.length);
    setRevealed(false);
    setShowHint(false);
  };

  const handleNextCard = () => {
    if (queue.length <= 1) return;
    setCardPos((p) => (p + 1) % queue.length);
    setRevealed(false);
    setShowHint(false);
  };

  const handleRate = (rating: SrsRating) => {
    if (!currentCard || !revealed) return;
    const preview = previewNextSrs(srsMap[currentCard.id], rating);
    onRateSrs(currentCard.id, rating);

    const labels: Record<SrsRating, string> = {
      again: `Lại · Gặp lại sau 2 thẻ (${preview.label})`,
      hard: `Khó · Hẹn ôn lại sau ${preview.label}`,
      good: `Tốt · Lên hộp ${preview.nextBox}/5 — hẹn sau ${preview.label}`,
      easy: `Dễ · Lên hộp ${preview.nextBox}/5 — hẹn sau ${preview.label}`,
    };
    setToastMsg(labels[rating]);
    setTimeout(() => setToastMsg(""), 2200);

    setQueue((prev) => {
      const idx = Math.min(cardPos, Math.max(0, prev.length - 1));
      const rest = [...prev.slice(0, idx), ...prev.slice(idx + 1)];
      if (rating === "again") {
        const insertAt = Math.min(idx + 2, rest.length);
        const next = [...rest];
        next.splice(insertAt, 0, currentCard.id);
        return next;
      }
      if (rating === "hard" && preview.delayMs < 3_600_000) {
        const insertAt = Math.min(idx + 5, rest.length);
        const next = [...rest];
        next.splice(insertAt, 0, currentCard.id);
        return next;
      }
      if (rest.length === 0 && onAllDone) {
        setTimeout(() => onAllDone(), 0);
      }
      if (idx >= rest.length) {
        setCardPos(0);
      }
      return rest;
    });

    if (rating === "again" || (rating === "hard" && preview.delayMs < 3_600_000)) {
      setSessionLearning((prev) => new Set(prev).add(currentCard.id));
    } else {
      setSessionLearning((prev) => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
      setSessionDone((c) => c + 1);
    }

    setRevealed(false);
    setShowHint(false);
  };

  // Keyboard shortcuts (ngầm): Space/Enter lật thẻ, ←/→ đổi thẻ, chấm 1-4 sau khi đã lật
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevCard();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNextCard();
      } else if (revealed) {
        if (e.key === "1") handleRate("again");
        if (e.key === "2") handleRate("hard");
        if (e.key === "3") handleRate("good");
        if (e.key === "4") handleRate("easy");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, currentCard, queue, cardPos]);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) handlePrevCard();
      else handleNextCard();
    }
  };

  void sessionDone;
  const totalInSession = Math.max(1, queue.length);
  const progressPct = Math.min(100, Math.round(((safeCardPos + 1) / totalInSession) * 100));
  const firstExample = currentCard?.examples?.[0];
  const nuanceText =
    currentCard?.comparison || currentCard?.notes || currentCard?.core || "";

  return (
    <div className="max-w-[820px] mx-auto space-y-2.5">
      {/* Compact Single-Row Control Bar */}
      <div className="bg-white dark:bg-[#1e293b] px-3 py-2 rounded-xl border border-[#e2e8f0] dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {lockedGroupMode ? (
            <div className="text-xs font-extrabold text-[#004646] dark:text-teal-300 truncate">
              {grammarGroups[0]?.[1] || "Ôn tập Flashcard"} ({grammarPoints.length})
            </div>
          ) : (
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(Number(e.target.value))}
              className="min-w-0 max-w-[260px] flex-1 px-2 py-1 text-xs font-semibold rounded-lg bg-[#f8fafc] dark:bg-[#0b1120] border border-[#e2e8f0] dark:border-slate-700 text-slate-800 dark:text-slate-100"
            >
              <option value={0}>Tất cả ({grammarPoints.length} mẫu)</option>
              {grammarGroups.map(([id, name]) => (
                <option key={id} value={id}>
                  Nhóm {id}: {name}
                </option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-1 text-[11px] font-semibold text-[#64748b] dark:text-slate-300 cursor-pointer select-none shrink-0 whitespace-nowrap">
            <input
              type="checkbox"
              checked={dueOnly}
              onChange={(e) => setDueOnly(e.target.checked)}
              className="accent-[#0f766e]"
            />
            Đến hạn
          </label>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1 text-[10.5px] font-bold">
            {stats.dueCnt > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#fef2f2] dark:bg-rose-500/15 text-[#dc2626] dark:text-rose-300 border border-[#fecaca] dark:border-rose-500/30 whitespace-nowrap">
                Hạn {stats.dueCnt}
              </span>
            )}
            <span className="px-1.5 py-0.5 rounded-full bg-[#eff6ff] dark:bg-blue-500/15 text-[#1d4ed8] dark:text-blue-300 border border-[#dbeafe] dark:border-blue-500/30 whitespace-nowrap">
              Mới {stats.newCnt}
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#fff7ed] dark:bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border border-[#ffedd5] dark:border-orange-500/30 whitespace-nowrap">
              Học {stats.learningCnt}
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#f0fdf4] dark:bg-emerald-500/15 text-[#15803d] dark:text-emerald-300 border border-[#dcfce7] dark:border-emerald-500/30 whitespace-nowrap">
              Thuộc {stats.masteredCnt}
            </span>
          </div>
          <button
            onClick={() => buildQueue(true)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-[#e2e8f0] dark:border-slate-700 bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 hover:bg-[#ccfbf1]/60 cursor-pointer transition whitespace-nowrap"
            title="Xáo trộn thứ tự thẻ"
          >
            <Shuffle className="w-3 h-3" />
            <span>Trộn</span>
          </button>
        </div>
      </div>

      {/* Main Flashcard Stage with Stacked-Card Illusion */}
      {!currentCard ? (
        <div className="rounded-[20px] bg-white dark:bg-[#1e293b] border border-[#e2e8f0] dark:border-slate-700 p-6 text-center space-y-3 shadow-sm">
          <div className="text-2xl">🎉</div>
          <h3 className="text-base font-extrabold text-[#0d5c56] dark:text-teal-300">
            Đã ôn xong toàn bộ thẻ!
          </h3>
          {!lockedGroupMode && stats.nearestFutureDue && (
            <p className="text-xs text-[#64748b] dark:text-slate-400">
              Lượt ôn tiếp theo sau{" "}
              {formatDurationVi(Math.max(60_000, stats.nearestFutureDue - Date.now()))}.
            </p>
          )}
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setDueOnly(false);
                buildQueue(false, true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0f766e] hover:bg-[#0d5c56] text-white cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Học lại Flashcard
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Card Stage with 2 stacked background layers */}
          <div className="relative pb-3">
            <div
              aria-hidden
              className="absolute left-1/2 -translate-x-1/2 bottom-1.5 w-[96%] h-7 rounded-[20px] bg-white dark:bg-[#1e293b] border border-[#e2e8f0] dark:border-slate-700 shadow-xs"
            />
            <div
              aria-hidden
              className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[92%] h-7 rounded-[20px] bg-white/70 dark:bg-[#1e293b]/70 border border-[#e2e8f0] dark:border-slate-700"
            />

            <section
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative z-10 rounded-[20px] bg-white dark:bg-[#1e293b] border border-[#e2e8f0] dark:border-slate-700 shadow-[0_12px_32px_-4px_rgba(15,23,42,0.08),0_4px_12px_-2px_rgba(15,23,42,0.04)] min-h-[340px] flex flex-col overflow-hidden"
            >
              {/* Thin Progress Bar */}
              <div className="h-[5px] w-full bg-[#e2e8f0] dark:bg-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-[#0d9488] to-[#14b8a6] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Card Top Header (gọn 1 dòng trên mobile) */}
              <div className="px-4 sm:px-6 pt-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0d5c56] text-white whitespace-nowrap">
                    {currentCard.level || "N1"} #{String(currentCard.id % 1000 || currentCard.id).padStart(3, "0")}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold border whitespace-nowrap ${
                      currentBadge.kind === "due"
                        ? "bg-[#fef2f2] dark:bg-rose-500/15 text-[#dc2626] dark:text-rose-300 border-[#fecaca] dark:border-rose-500/30"
                        : currentBadge.kind === "new"
                        ? "bg-[#eff6ff] dark:bg-blue-500/15 text-[#1d4ed8] dark:text-blue-300 border-[#dbeafe] dark:border-blue-500/30"
                        : currentBadge.kind === "learning"
                        ? "bg-[#fff7ed] dark:bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border-[#ffedd5] dark:border-orange-500/30"
                        : "bg-[#f0fdf4] dark:bg-emerald-500/15 text-[#15803d] dark:text-emerald-300 border-[#dcfce7] dark:border-emerald-500/30"
                    }`}
                  >
                    {currentBadge.label}
                  </span>
                  <div className="inline-flex items-center gap-0.5 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-[#f8fafc] dark:bg-slate-800/80 px-1 py-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevCard();
                      }}
                      disabled={queue.length <= 1}
                      className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer transition"
                      title="Thẻ trước (← hoặc quẹt trái)"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-1 text-[11px] font-bold text-[#475569] dark:text-slate-300 whitespace-nowrap tabular-nums">
                      {safeCardPos + 1}/{totalInSession}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextCard();
                      }}
                      disabled={queue.length <= 1}
                      className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer transition"
                      title="Thẻ tiếp (→ hoặc quẹt phải)"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!revealed && currentCard.structure && (
                    <button
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#f0fdfa] hover:border-[#0f766e] text-[11px] font-semibold text-slate-800 dark:text-slate-200 cursor-pointer transition whitespace-nowrap"
                      title="Gợi ý công thức"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      <span className="hidden sm:inline">Gợi ý</span>
                    </button>
                  )}
                  {onEditGrammar && (
                    <button
                      onClick={() => onEditGrammar(currentCard)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#f0fdfa] hover:border-[#0f766e] text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer transition whitespace-nowrap"
                      title="Sửa mẫu ngữ pháp này trong DB"
                    >
                      <Pencil className="w-3 h-3" />
                      <span className="hidden sm:inline">Sửa</span>
                    </button>
                  )}
                  {!lockedGroupMode && (
                    <button
                      onClick={() => onOpenDetail(currentCard.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#f0fdfa] hover:border-[#0f766e] text-[11px] font-semibold text-[#0f766e] dark:text-teal-300 cursor-pointer transition whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Chi tiết</span>
                    </button>
                  )}
                </div>
              </div>

              {/* FRONT (Pattern + Typical Japanese Example with bolded grammar; Tap to flip) */}
              <div
                onClick={() => setRevealed((r) => !r)}
                className={
                  revealed
                    ? "px-5 sm:px-7 pt-3.5 pb-1 text-center cursor-pointer select-none"
                    : "flex-1 flex flex-col items-center justify-center px-4 sm:px-7 py-6 sm:py-8 text-center cursor-pointer select-none"
                }
              >
                {(() => {
                  const pLines = splitPatternLines(currentCard.pattern);
                  if (pLines.length >= 3) {
                    return (
                      <div className="space-y-2 transition-all">
                        <div
                          className={`font-jp font-extrabold text-[#0f766e] dark:text-teal-300 tracking-wide leading-tight ${
                            revealed ? "text-xl sm:text-3xl" : "text-2xl sm:text-4xl"
                          }`}
                        >
                          {pLines[0]}
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[560px] mx-auto">
                          {pLines.slice(1).map((variant, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 rounded-lg bg-[#f0fdfa] dark:bg-teal-950/60 border border-[#ccfbf1] dark:border-teal-800/70 font-jp font-bold text-sm sm:text-base text-[#0f766e] dark:text-teal-300"
                            >
                              {variant}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div
                      className={`font-jp font-extrabold text-[#0f766e] dark:text-teal-300 tracking-wide leading-tight space-y-1 transition-all ${
                        revealed
                          ? "text-xl sm:text-3xl"
                          : pLines.length === 2
                          ? "text-2xl sm:text-4xl"
                          : "text-3xl sm:text-5xl"
                      }`}
                    >
                      {pLines.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  );
                })()}

                {!revealed && firstExample && (() => {
                  const hasTwoMeanings =
                    (currentCard.examples?.length || 0) >= 2 &&
                    /(?:^|\s|\/)(?:2\)|②)|\s\/\s/.test(currentCard.meaning || "");
                  const shownExamples = hasTwoMeanings
                    ? currentCard.examples.slice(0, 2)
                    : [firstExample];
                  return (
                    <div className="mt-4 w-full max-w-[600px] rounded-xl bg-[#f8fafc] dark:bg-[#0b1120] border border-[#e2e8f0] dark:border-slate-700 px-4 py-3 text-left sm:text-center space-y-2">
                      {shownExamples.map((ex, idx) => (
                        <div key={`front-${currentCard.id}-${idx}`} className="flex items-start sm:justify-center gap-1.5">
                          {shownExamples.length > 1 && (
                            <span className="shrink-0 mt-0.5 text-[11px] font-extrabold text-[#0f766e] dark:text-teal-400">
                              {idx === 0 ? "①" : "②"}
                            </span>
                          )}
                          <RubyText
                            text={ex.jp.replace(/^[①②③④⑤]\s*/, "")}
                            ruby={/^[①②③④⑤]\s*/.test(ex.jp) ? undefined : ex.ruby}
                            highlightPattern={currentCard.pattern}
                            className="font-jp text-[15px] sm:text-[17px] font-medium text-[#1e293b] dark:text-slate-100"
                          />
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {!revealed && showHint && currentCard.structure && (
                  <div className="mt-3 inline-block px-4 py-2 rounded-xl bg-[#fefce8] dark:bg-yellow-500/15 border border-[#fef08a] dark:border-yellow-500/35 text-[#854d0e] dark:text-yellow-200 text-xs sm:text-sm font-semibold font-jp-sans whitespace-pre-line">
                    Công thức: {currentCard.structure.split("\n").filter(Boolean).join(" ／ ")}
                  </div>
                )}

                {!revealed && (
                  <div className="mt-5 text-xs font-medium text-[#94a3b8] dark:text-slate-500">
                    Chạm vào thẻ để lật xem nghĩa &amp; kiểm tra
                  </div>
                )}
              </div>

              {/* BACK (3-Tier Anki Layout after Flip — giữ nguyên cấu trúc) */}
              {revealed && (
                <div className="px-4 sm:px-7 pt-1.5 pb-4 flex-1 flex flex-col gap-2.5">
                  {/* Tier 1: Core Meaning + Formula Chip */}
                  <div className="bg-[#f0fdfa] dark:bg-teal-500/12 border-l-4 border-[#0f766e] dark:border-teal-400 px-3.5 py-2.5 rounded-xl space-y-1">
                    {currentCard.structure && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block px-2 py-0.5 rounded-lg bg-white dark:bg-[#0b1120] border border-[#5eead4] dark:border-teal-500/40 text-[#0f766e] dark:text-teal-300 text-[11px] sm:text-xs font-bold font-jp-sans">
                          {currentCard.structure.split("\n").filter(Boolean).join(" ／ ")}
                        </span>
                      </div>
                    )}
                    <div className="text-[15px] sm:text-lg font-extrabold text-[#0f172a] dark:text-slate-100 leading-snug">
                      {currentCard.meaning}
                    </div>
                  </div>

                  {/* Tier 2: Example Card (hiện 2 ví dụ tương ứng nếu mẫu có 2 nghĩa) */}
                  {firstExample && (() => {
                    const hasTwoMeanings =
                      (currentCard.examples?.length || 0) >= 2 &&
                      /(?:^|\s|\/)(?:2\)|②)|\s\/\s/.test(currentCard.meaning || "");
                    const shownExamples = hasTwoMeanings
                      ? currentCard.examples.slice(0, 2)
                      : [firstExample];
                    return (
                      <div>
                        <div className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1">
                          {shownExamples.length > 1 ? "Ví dụ (2 nghĩa)" : "Ví dụ"}
                        </div>
                        <div className="space-y-2">
                          {shownExamples.map((ex, idx) => (
                            <div
                              key={`back-${currentCard.id}-${idx}`}
                              className="bg-[#f8fafc] dark:bg-[#0b1120] border border-[#e2e8f0] dark:border-slate-700 rounded-xl px-3.5 py-2.5 space-y-1"
                            >
                              <div className="flex items-start gap-1.5">
                                {shownExamples.length > 1 && (
                                  <span className="shrink-0 mt-0.5 text-xs font-extrabold text-[#0f766e] dark:text-teal-400">
                                    {idx === 0 ? "①" : "②"}
                                  </span>
                                )}
                                <RubyText
                                  text={ex.jp.replace(/^[①②③④⑤]\s*/, "")}
                                  ruby={/^[①②③④⑤]\s*/.test(ex.jp) ? undefined : ex.ruby}
                                  highlightPattern={currentCard.pattern}
                                  className="font-jp text-[14.5px] sm:text-base font-medium text-[#1e293b] dark:text-slate-100"
                                />
                              </div>
                              <div className="text-xs sm:text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
                                {ex.vi}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Tier 3: Nuance / Comparison / Core Note */}
                  {nuanceText && (
                    <div className="bg-[#fffbeb] dark:bg-amber-500/12 border border-[#fde68a] dark:border-amber-500/35 rounded-xl px-3.5 py-2 text-xs sm:text-[13px] text-[#78350f] dark:text-amber-200 leading-relaxed whitespace-pre-line max-h-36 overflow-y-auto">
                      <strong>💡 Sắc thái / Lưu ý:</strong> {nuanceText}
                    </div>
                  )}

                  {/* Phó từ cố định hay đi kèm (呼応の副詞) */}
                  {cooccurringAdverbs.length > 0 && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl bg-violet-50/80 dark:bg-violet-950/25 border border-violet-200 dark:border-violet-800/60 px-3 py-2.5 space-y-1.5"
                    >
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                        ⚡ Phó từ hay đi kèm (呼応の副詞)
                      </div>
                      <div className="space-y-1.5">
                        {cooccurringAdverbs.map((adv) => (
                          <div
                            key={adv.id}
                            className="rounded-lg bg-white/90 dark:bg-[#111c20]/90 border border-violet-100 dark:border-violet-900/50 px-2.5 py-1.5 space-y-0.5"
                          >
                            <div className="flex flex-wrap items-baseline gap-1.5 text-xs">
                              <span className="font-jp font-extrabold text-violet-800 dark:text-violet-200">
                                {adv.adverb}
                              </span>
                              <span className="font-jp text-[11px] font-bold text-slate-500 dark:text-slate-400">
                                ＋ {adv.ending}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-300">
                              → {adv.meaning}
                            </div>
                            <div className="text-[11.5px] font-jp text-slate-800 dark:text-slate-200 pt-0.5">
                              <RubyText text={adv.exampleJp} />
                              <span className="font-sans text-[10.5px] text-slate-500 dark:text-slate-400 ml-1.5">
                                ({adv.exampleVi})
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tier 4: Mẫu cùng nghĩa (N1 → N5) — gom gọn 1 hàng, click để mở */}
                  {(crossLevelRelated.length > 0 || current2hongoSource) && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-xl bg-[#f1f5f9] dark:bg-[#0b151a] border border-[#cbd5e1] dark:border-slate-700/80 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => crossLevelRelated.length > 0 && setShowRelated((v) => !v)}
                          className={`flex-1 min-w-0 flex items-center gap-1.5 text-left text-xs font-extrabold text-[#0f766e] dark:text-teal-400 whitespace-nowrap ${
                            crossLevelRelated.length > 0 ? "cursor-pointer" : "cursor-default"
                          }`}
                        >
                          <Layers className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            Mẫu cùng nghĩa
                            {crossLevelRelated.length > 0 ? ` (${crossLevelRelated.length})` : ""}
                          </span>
                        </button>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {current2hongoSource && (
                            <a
                              href={current2hongoSource}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="p-1 rounded-md text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition"
                              title="Mở trang gốc để đối chiếu"
                              aria-label="Mở trang gốc"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {crossLevelRelated.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setShowRelated((v) => !v)}
                              className="p-1 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition cursor-pointer"
                              title={showRelated ? "Thu gọn" : "Mở rộng"}
                              aria-label={showRelated ? "Thu gọn" : "Mở rộng"}
                            >
                              <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                  showRelated ? "rotate-180" : ""
                                }`}
                              />
                            </button>
                          )}
                        </div>
                      </div>
                      {showRelated && crossLevelRelated.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        {crossLevelRelated.map((item) => {
                          const lv = item.level;
                          const rel = item.grammar;
                          const isExp = rel ? expandedRelId === rel.id : false;
                          const badgeCls =
                            lv === "N1"
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300"
                              : lv === "N2"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                              : lv === "N3"
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                              : lv === "N4"
                              ? "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300"
                              : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
                          const relEx = rel?.examples?.[0];

                          if (!rel) {
                            return (
                              <div
                                key={item.key}
                                className="rounded-lg bg-white/80 dark:bg-[#111c20]/80 border border-[#e2e8f0] dark:border-slate-700/60 px-2.5 py-2 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0 flex items-center gap-1.5">
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${badgeCls}`}>
                                    {lv}
                                  </span>
                                  <span className="font-jp font-extrabold text-xs sm:text-sm text-slate-700 dark:text-slate-200 truncate">
                                    {item.pattern}
                                  </span>
                                </div>
                                {item.source && (
                                  <a
                                    href={item.source}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="p-0.5 text-sky-600 dark:text-sky-400 hover:opacity-80 shrink-0"
                                    title="Mở trang gốc để đối chiếu"
                                    aria-label="Mở trang gốc"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            );
                          }

                          return (
                            <div
                              key={item.key}
                              className="rounded-lg bg-white dark:bg-[#111c20] border border-[#e2e8f0] dark:border-slate-700/70 overflow-hidden"
                            >
                              <div className="flex items-center justify-between gap-1 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                                <button
                                  type="button"
                                  onClick={() => setExpandedRelId(isExp ? null : rel.id)}
                                  className="flex-1 min-w-0 px-2.5 py-2 flex items-center justify-between gap-2 text-left cursor-pointer"
                                >
                                  <div className="min-w-0 flex items-center gap-1.5">
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${badgeCls}`}>
                                      {lv}
                                    </span>
                                    <span className="font-jp font-extrabold text-xs sm:text-sm text-[#004646] dark:text-[#27c4b5] shrink-0">
                                      {rel.pattern}
                                    </span>
                                    <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                                      — {rel.meaning}
                                    </span>
                                  </div>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${
                                      isExp ? "rotate-180" : ""
                                    }`}
                                  />
                                </button>
                                {item.source && (
                                  <a
                                    href={item.source}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="pr-2.5 py-2 inline-flex items-center text-sky-600 dark:text-sky-400 hover:opacity-80 shrink-0"
                                    title="Mở trang gốc để đối chiếu"
                                    aria-label="Mở trang gốc"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                              {isExp && (
                                <div className="px-3 pb-2.5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                                  <p className="font-semibold text-slate-800 dark:text-slate-100">
                                    {rel.meaning}
                                  </p>
                                  {rel.structure && (
                                    <div className="font-jp-sans text-[11px] px-2 py-1 rounded bg-[#f7f4ed] dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                                      {rel.structure.split("\n").filter(Boolean).join(" ／ ")}
                                    </div>
                                  )}
                                  {relEx && (
                                    <div className="pt-0.5 space-y-0.5">
                                      <RubyText
                                        text={relEx.jp}
                                        ruby={relEx.ruby}
                                        highlightPattern={rel.pattern}
                                        className="font-jp text-[13px] font-medium text-slate-900 dark:text-slate-100"
                                      />
                                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        {relEx.vi}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* 4 Dynamic Anki SRS Rating Buttons (chỉ hiện sau khi lật thẻ để tránh bấm nhầm) */}
          {revealed && (
            <div className="sticky bottom-2 z-30 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md p-2 rounded-2xl border border-[#e2e8f0] dark:border-slate-700 shadow-lg sm:static sm:bg-transparent sm:backdrop-blur-none sm:p-0 sm:border-0 sm:shadow-none">
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
                <button
                  onClick={() => handleRate("again")}
                  className="bg-white dark:bg-[#1e293b] border-[1.5px] border-[#fda4af] hover:-translate-y-0.5 rounded-xl sm:rounded-[14px] py-2 sm:py-3 px-1 sm:px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <div className="text-xs sm:text-[15px] font-extrabold text-[#e11d48]">Lại</div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#64748b] dark:text-slate-400 whitespace-nowrap">
                    {nextIntervals.again}
                  </div>
                </button>
                <button
                  onClick={() => handleRate("hard")}
                  className="bg-white dark:bg-[#1e293b] border-[1.5px] border-[#fdba74] hover:-translate-y-0.5 rounded-xl sm:rounded-[14px] py-2 sm:py-3 px-1 sm:px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <div className="text-xs sm:text-[15px] font-extrabold text-[#ea580c]">Khó</div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#64748b] dark:text-slate-400 whitespace-nowrap">
                    {nextIntervals.hard}
                  </div>
                </button>
                <button
                  onClick={() => handleRate("good")}
                  className="bg-white dark:bg-[#1e293b] border-[1.5px] border-[#5eead4] hover:-translate-y-0.5 rounded-xl sm:rounded-[14px] py-2 sm:py-3 px-1 sm:px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <div className="text-xs sm:text-[15px] font-extrabold text-[#0f766e] dark:text-teal-300">
                    Tốt
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#64748b] dark:text-slate-400 whitespace-nowrap">
                    {nextIntervals.good}
                  </div>
                </button>
                <button
                  onClick={() => handleRate("easy")}
                  className="bg-white dark:bg-[#1e293b] border-[1.5px] border-[#93c5fd] hover:-translate-y-0.5 rounded-xl sm:rounded-[14px] py-2 sm:py-3 px-1 sm:px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <div className="text-xs sm:text-[15px] font-extrabold text-[#2563eb] dark:text-blue-400">
                    Dễ
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-semibold text-[#64748b] dark:text-slate-400 whitespace-nowrap">
                    {nextIntervals.easy}
                  </div>
                </button>
              </div>
            </div>
          )}

          {toastMsg && (
            <p className="text-center text-xs font-bold text-[#0f766e] dark:text-teal-300">
              {toastMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
