"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Lightbulb, RotateCcw, Shuffle } from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import RubyText from "./RubyText";

export interface SrsCardState {
  box: number; // 0..5
  dueAt: number; // epoch ms
  reps: number;
}

interface Props {
  grammarPoints: GrammarPoint[];
  grammarGroups: [number, string][];
  srsMap: Record<number, SrsCardState>;
  onRateSrs: (grammarId: number, rating: "again" | "hard" | "good" | "easy") => void;
  onOpenDetail: (grammarId: number) => void;
}

export default function GrammarFlashcardSRS({
  grammarPoints,
  grammarGroups,
  srsMap,
  onRateSrs,
  onOpenDetail,
}: Props) {
  const [groupFilter, setGroupFilter] = useState<number>(0);
  const [dueOnly, setDueOnly] = useState<boolean>(false);
  const [queue, setQueue] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);
  const [sessionLearning, setSessionLearning] = useState<Set<number>>(new Set());
  const [toastMsg, setToastMsg] = useState("");

  const buildQueue = (shuffle = false) => {
    const now = Date.now();
    let pool = grammarPoints.filter((g) => {
      if (groupFilter !== 0 && g.group_id !== groupFilter) return false;
      if (dueOnly) {
        const st = srsMap[g.id];
        if (st && st.dueAt > now) return false;
      }
      return true;
    });
    if (shuffle) {
      pool = [...pool].sort(() => Math.random() - 0.5);
    }
    setQueue(pool.map((g) => g.id));
    setRevealed(false);
    setShowHint(false);
  };

  useEffect(() => {
    buildQueue(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grammarPoints, groupFilter, dueOnly]);

  const currentCard = useMemo(() => {
    if (queue.length === 0) return undefined;
    return grammarPoints.find((g) => g.id === queue[0]);
  }, [queue, grammarPoints]);

  const stats = useMemo(() => {
    let newCnt = 0;
    let learningCnt = 0;
    let masteredCnt = 0;
    for (const g of grammarPoints) {
      if (groupFilter !== 0 && g.group_id !== groupFilter) continue;
      const st = srsMap[g.id];
      if (!st || st.reps === 0) {
        newCnt++;
      } else if (st.box >= 3) {
        masteredCnt++;
      } else {
        learningCnt++;
      }
    }
    return { newCnt, learningCnt: learningCnt + sessionLearning.size, masteredCnt };
  }, [grammarPoints, groupFilter, srsMap, sessionLearning]);

  const handleRate = (rating: "again" | "hard" | "good" | "easy") => {
    if (!currentCard || !revealed) return;
    onRateSrs(currentCard.id, rating);

    const labels: Record<typeof rating, string> = {
      again: "Lại · Sẽ gặp lại ngay trong phiên này",
      hard: "Khó · Ôn lại sau 10 phút",
      good: "Tốt · Hẹn ôn lại sau 1 ngày",
      easy: "Dễ · Đã thuộc — hẹn ôn sau 4–30 ngày",
    };
    setToastMsg(labels[rating]);
    setTimeout(() => setToastMsg(""), 2000);

    setQueue((prev) => {
      const rest = prev.slice(1);
      if (rating === "again") {
        const insertAt = Math.min(2, rest.length);
        const next = [...rest];
        next.splice(insertAt, 0, currentCard.id);
        return next;
      }
      if (rating === "hard") {
        const insertAt = Math.min(5, rest.length);
        const next = [...rest];
        next.splice(insertAt, 0, currentCard.id);
        return next;
      }
      return rest;
    });

    if (rating === "again" || rating === "hard") {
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

  // Keyboard shortcuts: Space / Enter -> Reveal, 1-4 -> Rate SRS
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
        if (!revealed) {
          e.preventDefault();
          setRevealed(true);
        }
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
  }, [revealed, currentCard]);

  const totalInSession = Math.max(1, sessionDone + queue.length);
  const progressPct = Math.min(100, Math.round(((sessionDone + 1) / totalInSession) * 100));
  const firstExample = currentCard?.examples?.[0];
  const nuanceText =
    currentCard?.comparison || currentCard?.notes || currentCard?.core || "";

  return (
    <div className="max-w-[820px] mx-auto space-y-4">
      {/* Compact 1-row Control Bar matching Mockup */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-[#1e293b] px-3.5 py-2.5 rounded-xl border border-[#e2e8f0] dark:border-slate-700">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(Number(e.target.value))}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#f8fafc] dark:bg-[#0b1120] border border-[#e2e8f0] dark:border-slate-700 text-slate-800 dark:text-slate-100 max-w-[230px]"
          >
            <option value={0}>Tất cả ({grammarPoints.length} mẫu)</option>
            {grammarGroups.map(([id, name]) => (
              <option key={id} value={id}>
                Nhóm {id}: {name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 text-xs font-semibold text-[#64748b] dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dueOnly}
              onChange={(e) => setDueOnly(e.target.checked)}
              className="accent-[#0f766e]"
            />
            Đến hạn
          </label>
        </div>

        {/* Status Pills: Mới / Đang học / Đã thuộc */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-[#eff6ff] dark:bg-blue-500/15 text-[#1d4ed8] dark:text-blue-300 border border-[#dbeafe] dark:border-blue-500/30">
            Mới {stats.newCnt}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#fff7ed] dark:bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border border-[#ffedd5] dark:border-orange-500/30">
            Đang học {stats.learningCnt}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#f0fdf4] dark:bg-emerald-500/15 text-[#15803d] dark:text-emerald-300 border border-[#dcfce7] dark:border-emerald-500/30">
            Đã thuộc {stats.masteredCnt}
          </span>
        </div>

        <button
          onClick={() => buildQueue(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#e2e8f0] dark:border-slate-700 bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 hover:bg-[#ccfbf1]/60 cursor-pointer transition"
        >
          <Shuffle className="w-3.5 h-3.5" /> Xáo trộn
        </button>
      </div>

      {/* Main Flashcard Stage with Stacked-Card Illusion */}
      {!currentCard ? (
        <div className="rounded-[20px] bg-white dark:bg-[#1e293b] border border-[#e2e8f0] dark:border-slate-700 p-10 text-center space-y-4 shadow-sm">
          <div className="text-3xl">🎉</div>
          <h3 className="text-lg font-extrabold text-[#0d5c56] dark:text-teal-300">
            Hoàn thành phiên ôn Flashcard SRS!
          </h3>
          <p className="text-sm text-[#64748b] dark:text-slate-400">
            Bạn đã ôn hết tất cả thẻ đến hạn trong bộ lọc hiện tại.
          </p>
          <div className="flex justify-center gap-2.5 pt-1">
            <button
              onClick={() => {
                setDueOnly(false);
                buildQueue(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0f766e] hover:bg-[#0d5c56] text-white cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Ôn lại tất cả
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

            <section className="relative z-10 rounded-[20px] bg-white dark:bg-[#1e293b] border border-[#e2e8f0] dark:border-slate-700 shadow-[0_12px_32px_-4px_rgba(15,23,42,0.08),0_4px_12px_-2px_rgba(15,23,42,0.04)] min-h-[340px] flex flex-col overflow-hidden">
              {/* Thin Progress Bar */}
              <div className="h-[5px] w-full bg-[#e2e8f0] dark:bg-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-[#0d9488] to-[#14b8a6] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Card Top Header */}
              <div className="px-5 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0d5c56] text-white">
                    {currentCard.level || "N1"} · #{String(currentCard.id % 1000 || currentCard.id).padStart(3, "0")} · Nhóm {currentCard.group_id}
                  </span>
                  <span className="text-xs font-semibold text-[#64748b] dark:text-slate-400">
                    {sessionDone + 1} / {totalInSession}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {!revealed && currentCard.structure && (
                    <button
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#f0fdfa] hover:border-[#0f766e] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer transition"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Gợi ý
                    </button>
                  )}
                  <button
                    onClick={() => onOpenDetail(currentCard.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#e2e8f0] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-[#f0fdfa] hover:border-[#0f766e] text-xs font-semibold text-[#0f766e] dark:text-teal-300 cursor-pointer transition"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Chi tiết
                  </button>
                </div>
              </div>

              {/* FRONT (Big centered title before reveal; compact title header after reveal) */}
              <div
                onClick={() => {
                  if (!revealed) setRevealed(true);
                }}
                className={
                  revealed
                    ? "px-5 sm:px-7 pt-4 pb-1 text-center"
                    : "flex-1 flex flex-col items-center justify-center px-6 py-10 text-center cursor-pointer"
                }
              >
                <div
                  className={`font-jp font-extrabold text-[#0f766e] dark:text-teal-300 tracking-wide transition-all ${
                    revealed ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"
                  }`}
                >
                  {currentCard.pattern}
                </div>

                {!revealed && showHint && currentCard.structure && (
                  <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-[#fefce8] dark:bg-yellow-500/15 border border-[#fef08a] dark:border-yellow-500/35 text-[#854d0e] dark:text-yellow-200 text-xs sm:text-sm font-semibold font-jp-sans whitespace-pre-line">
                    Công thức: {currentCard.structure.split("\n").filter(Boolean).join(" ／ ")}
                  </div>
                )}
              </div>

              {/* BACK (3-Tier Anki Layout after Reveal) */}
              {revealed && (
                <div className="px-5 sm:px-7 pt-2 pb-6 flex-1 flex flex-col gap-3.5">
                  {/* Tier 1: Core Meaning + Formula Chip */}
                  <div className="bg-[#f0fdfa] dark:bg-teal-500/12 border-l-4 border-[#0f766e] dark:border-teal-400 px-4 py-3.5 rounded-xl space-y-1.5">
                    {currentCard.structure && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-white dark:bg-[#0b1120] border border-[#5eead4] dark:border-teal-500/40 text-[#0f766e] dark:text-teal-300 text-xs font-bold font-jp-sans">
                          {currentCard.structure.split("\n").filter(Boolean).join(" ／ ")}
                        </span>
                      </div>
                    )}
                    <div className="text-base sm:text-lg font-extrabold text-[#0f172a] dark:text-slate-100 leading-snug">
                      {currentCard.meaning}
                    </div>
                  </div>

                  {/* Tier 2: Example Card with Tap-on-Kanji Furigana + Hán Việt */}
                  {firstExample && (
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748b] dark:text-slate-400 mb-1.5">
                        Ví dụ (chạm chữ Kanji gạch chân để xem Furigana &amp; Hán Việt)
                      </div>
                      <div className="bg-[#f8fafc] dark:bg-[#0b1120] border border-[#e2e8f0] dark:border-slate-700 rounded-xl px-4 py-3 space-y-1">
                        <RubyText
                          key={currentCard.id}
                          text={firstExample.jp}
                          ruby={firstExample.ruby}
                          className="font-jp text-[15px] sm:text-base font-semibold text-[#1e293b] dark:text-slate-100"
                        />
                        <div className="text-xs sm:text-sm text-[#475569] dark:text-slate-400 leading-relaxed">
                          {firstExample.vi}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tier 3: Nuance / Comparison / Core Note */}
                  {nuanceText && (
                    <div className="bg-[#fffbeb] dark:bg-amber-500/12 border border-[#fde68a] dark:border-amber-500/35 rounded-xl px-4 py-2.5 text-xs sm:text-[13px] text-[#78350f] dark:text-amber-200 leading-relaxed whitespace-pre-line">
                      <strong>💡 Sắc thái / Lưu ý:</strong> {nuanceText}
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* 2-Step Bottom Action Area */}
          <div className="space-y-2">
            {!revealed ? (
              <button
                onClick={() => setRevealed(true)}
                className="w-full py-3.5 px-4 rounded-[14px] bg-[#0f766e] hover:bg-[#0d5c56] text-white text-sm sm:text-[15px] font-bold shadow-[0_6px_16px_rgba(15,118,110,0.25)] cursor-pointer transition"
              >
                Hiện đáp án (Phím Space)
              </button>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => handleRate("again")}
                  className="relative bg-white dark:bg-[#1e293b] border-[1.5px] border-[#fda4af] hover:-translate-y-0.5 rounded-[14px] py-3 px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <span className="absolute top-1.5 right-2 text-[10px] font-bold text-[#64748b] border border-[#e2e8f0] dark:border-slate-600 rounded px-1">
                    1
                  </span>
                  <div className="text-[15px] font-extrabold text-[#e11d48] mt-0.5">Lại</div>
                  <div className="text-[11px] font-semibold text-[#64748b] dark:text-slate-400">
                    &lt; 1 phút
                  </div>
                </button>
                <button
                  onClick={() => handleRate("hard")}
                  className="relative bg-white dark:bg-[#1e293b] border-[1.5px] border-[#fdba74] hover:-translate-y-0.5 rounded-[14px] py-3 px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <span className="absolute top-1.5 right-2 text-[10px] font-bold text-[#64748b] border border-[#e2e8f0] dark:border-slate-600 rounded px-1">
                    2
                  </span>
                  <div className="text-[15px] font-extrabold text-[#ea580c] mt-0.5">Khó</div>
                  <div className="text-[11px] font-semibold text-[#64748b] dark:text-slate-400">
                    10 phút
                  </div>
                </button>
                <button
                  onClick={() => handleRate("good")}
                  className="relative bg-white dark:bg-[#1e293b] border-[1.5px] border-[#5eead4] hover:-translate-y-0.5 rounded-[14px] py-3 px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <span className="absolute top-1.5 right-2 text-[10px] font-bold text-[#64748b] border border-[#e2e8f0] dark:border-slate-600 rounded px-1">
                    3
                  </span>
                  <div className="text-[15px] font-extrabold text-[#0f766e] dark:text-teal-300 mt-0.5">
                    Tốt
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748b] dark:text-slate-400">
                    1 ngày
                  </div>
                </button>
                <button
                  onClick={() => handleRate("easy")}
                  className="relative bg-white dark:bg-[#1e293b] border-[1.5px] border-[#93c5fd] hover:-translate-y-0.5 rounded-[14px] py-3 px-2 text-center cursor-pointer transition shadow-xs"
                >
                  <span className="absolute top-1.5 right-2 text-[10px] font-bold text-[#64748b] border border-[#e2e8f0] dark:border-slate-600 rounded px-1">
                    4
                  </span>
                  <div className="text-[15px] font-extrabold text-[#2563eb] dark:text-blue-400 mt-0.5">
                    Dễ
                  </div>
                  <div className="text-[11px] font-semibold text-[#64748b] dark:text-slate-400">
                    4–30 ngày
                  </div>
                </button>
              </div>
            )}

            <p className="text-center text-[11px] text-[#64748b] dark:text-slate-400">
              {toastMsg ? (
                <span className="font-bold text-[#0f766e] dark:text-teal-300">{toastMsg}</span>
              ) : (
                "Phím tắt: Space hiện đáp án · 1–4 chấm điểm SRS"
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
