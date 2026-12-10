"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen, Lightbulb, RotateCcw, Shuffle, Volume2 } from "lucide-react";
import type { GrammarPoint } from "@/lib/types";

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

import { speakJapaneseTTS } from "@/lib/tts";
import RubyText from "./RubyText";

function speakJapanese(text: string) {
  const cleaned = text.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\d.\s～〜]+/, "").trim();
  speakJapaneseTTS(cleaned, `fc-${cleaned.slice(0, 20)}`, 0.95);
}

export default function GrammarFlashcardSRS({
  grammarPoints,
  grammarGroups,
  srsMap,
  onRateSrs,
  onOpenDetail,
}: Props) {
  const [groupFilter, setGroupFilter] = useState<number>(0);
  const [dueOnly, setDueOnly] = useState<boolean>(true);
  const [queue, setQueue] = useState<number[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showHanViet, setShowHanViet] = useState(true);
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
    setFlipped(false);
    setShowHint(false);
    setSessionDone(0);
    setSessionLearning(new Set());
    setToastMsg("");
  };

  useEffect(() => {
    buildQueue(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grammarPoints, groupFilter, dueOnly]);

  const currentCard = useMemo(() => {
    if (queue.length === 0) return undefined;
    return grammarPoints.find((g) => g.id === queue[0]);
  }, [grammarPoints, queue]);

  const handleRate = (level: "again" | "hard" | "good" | "easy") => {
    if (!currentCard) return;
    const id = currentCard.id;
    onRateSrs(id, level);

    setQueue((prev) => {
      const rest = prev.slice(1);
      if (level === "again") {
        rest.push(id);
      } else if (level === "hard") {
        rest.splice(Math.min(3, rest.length), 0, id);
      }
      return rest;
    });

    if (level === "again") {
      setSessionLearning((prev) => new Set(prev).add(id));
      setToastMsg(`↺ Đã đẩy "${currentCard.pattern}" về cuối hàng đợi để ôn lại sau 1 phút.`);
    } else if (level === "hard") {
      setSessionLearning((prev) => new Set(prev).add(id));
      setToastMsg(`⏳ "${currentCard.pattern}" sẽ xuất hiện lại sớm trong phiên này.`);
    } else if (level === "good") {
      setSessionLearning((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setSessionDone((n) => n + 1);
      setToastMsg(`✓ Đã nhớ "${currentCard.pattern}" — SRS tự xếp lịch ôn lại!`);
    } else {
      setSessionLearning((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      setSessionDone((n) => n + 1);
      setToastMsg(`⚡ Quá dễ! "${currentCard.pattern}" — SRS giãn lịch ôn dài hơn.`);
    }

    setFlipped(false);
    setShowHint(false);
  };

  // Keyboard shortcuts: Space to flip, 1-4 to rate
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1") {
        handleRate("again");
      } else if (e.key === "2") {
        handleRate("hard");
      } else if (e.key === "3") {
        handleRate("good");
      } else if (e.key === "4") {
        handleRate("easy");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCard]);

  const totalSession = sessionDone + queue.length;
  const pct = totalSession > 0 ? Math.round((sessionDone / totalSession) * 100) : 100;
  const firstExample = currentCard?.examples?.[0];

  return (
    <div className="space-y-3">
      {/* Compact 1-Line SRS Stats + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white dark:bg-[#111c20] px-3 py-2 rounded-xl border border-[#d9e3e4] dark:border-slate-800">
        <div className="flex items-center gap-3 font-bold">
          <span className="text-[#004646] dark:text-[#27c4b5]">
            Mới: {Math.max(0, queue.length - sessionLearning.size)}
          </span>
          <span className="text-amber-600 dark:text-amber-400">
            Học lại: {sessionLearning.size}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">
            Nhớ: {sessionDone}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(Number(e.target.value))}
            className="px-2 py-1 rounded-lg bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 font-semibold max-w-[175px] truncate"
          >
            <option value={0}>Tất cả ({grammarPoints.length} mẫu)</option>
            {grammarGroups.map(([id, name]) => (
              <option key={id} value={id}>
                Nhóm {id}: {name}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1 font-semibold cursor-pointer select-none px-1.5 text-[#004646] dark:text-[#27c4b5]">
            <input
              type="checkbox"
              checked={dueOnly}
              onChange={(e) => setDueOnly(e.target.checked)}
            />
            Đến hạn
          </label>

          <button
            onClick={() => buildQueue(true)}
            title="Xáo trộn"
            className="p-1.5 rounded-lg border border-[#d9e3e4] dark:border-slate-800 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => buildQueue(false)}
            title="Học lại"
            className="p-1.5 rounded-lg border border-[#d9e3e4] dark:border-slate-800 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 overflow-hidden">
        <div
          className="h-full bg-[#27c4b5] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Flashcard Stage */}
      {!currentCard ? (
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-center space-y-3">
          <div className="text-xl font-extrabold text-[#004646] dark:text-[#27c4b5]">
            🎉 お疲れ様でした！
          </div>
          <p className="text-xs text-[#667279] dark:text-slate-400">
            Bạn đã ôn hết tất cả thẻ ngữ pháp đến hạn trong nhóm này!
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              onClick={() => setDueOnly(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white cursor-pointer"
            >
              Ôn tự do toàn bộ thẻ
            </button>
            <button
              onClick={() => buildQueue(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold border border-[#d9e3e4] dark:border-slate-700 cursor-pointer"
            >
              Xáo trộn học lại
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Auto-sizing 3D Flip Card (grid-stacked faces -> ZERO internal scrollbar!) */}
          <div className="perspective-1000 max-w-2xl mx-auto">
            <div
              onClick={() => setFlipped((f) => !f)}
              className={`grid grid-cols-1 transition-transform duration-500 preserve-3d cursor-pointer ${
                flipped ? "rotate-y-180" : ""
              }`}
            >
              {/* FRONT FACE */}
              <div className="[grid-area:1/1] backface-hidden rounded-2xl bg-white dark:bg-[#111c20] border-2 border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] shadow-sm p-4 sm:p-6 flex flex-col justify-between min-h-[250px] sm:min-h-[280px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#004646] text-[#27c4b5]">
                    {currentCard.level || "N1"} · #{String(currentCard.id % 1000 || currentCard.id).padStart(3, "0")} · Nhóm {currentCard.group_id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHint((h) => !h);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-[#d9e3e4] dark:border-slate-700 hover:bg-[#f7f4ed] dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Gợi ý
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakJapanese(currentCard.pattern);
                      }}
                      className="w-7 h-7 rounded-full border border-[#d9e3e4] dark:border-slate-700 flex items-center justify-center text-[#004646] dark:text-[#27c4b5] hover:bg-[#e6f0f2] dark:hover:bg-slate-800 cursor-pointer"
                      title="Nghe phát âm mẫu"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-center space-y-2.5 my-auto py-4">
                  <div className="font-jp text-3xl sm:text-5xl font-bold tracking-tight text-[#004646] dark:text-white leading-snug">
                    {currentCard.pattern}
                  </div>
                  {showHint && currentCard.structure && (
                    <div className="inline-block px-3 py-1.5 rounded-lg bg-[#f7f4ed] dark:bg-[#18262b] border border-[#e3dec9] dark:border-slate-700 font-jp-sans text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-pre-line">
                      {currentCard.structure}
                    </div>
                  )}
                </div>

                <div className="text-center text-[11px] text-[#667279] dark:text-slate-400 pt-2 border-t border-dashed border-[#d9e3e4] dark:border-slate-800">
                  Chạm vào thẻ (hoặc phím Space) để lật xem nghĩa
                </div>
              </div>

              {/* BACK FACE */}
              <div className="[grid-area:1/1] backface-hidden rotate-y-180 rounded-2xl bg-white dark:bg-[#111c20] border-2 border-[#27c4b5] shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#d9e3e4] dark:border-slate-800">
                  <span className="font-jp font-bold text-base sm:text-lg text-[#004646] dark:text-[#27c4b5]">
                    {currentCard.pattern}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {firstExample && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakJapanese(firstExample.jp);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold border border-[#d9e3e4] dark:border-slate-700 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Nghe
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenDetail(currentCard.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#e6f0f2] dark:bg-[#133133] text-[#004646] dark:text-[#27c4b5] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Chi tiết
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                    {currentCard.meaning}
                  </div>

                  {currentCard.core && (
                    <div className="px-3 py-2 rounded-xl border-l-4 border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-xs leading-relaxed">
                      <strong className="text-[#ed3838] dark:text-[#ff8585]">★ Cốt lõi: </strong>
                      <span className="text-slate-900 dark:text-slate-100">{currentCard.core}</span>
                    </div>
                  )}

                  <div className="px-3 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#18262b] border border-[#e3dec9] dark:border-slate-700 space-y-1.5">
                    {currentCard.structure && (
                      <div className="font-jp-sans text-xs font-bold text-[#004646] dark:text-[#27c4b5]">
                        {currentCard.structure.split("\n").filter(Boolean).join("  ／  ")}
                      </div>
                    )}
                    {firstExample && (
                      <div className="space-y-1.5 pt-1.5 border-t border-dashed border-[#e3dec9] dark:border-slate-700">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#667279]">
                            Ví dụ
                          </span>
                          <div
                            className="flex items-center gap-1"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={() => setShowFurigana((v) => !v)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition ${
                                showFurigana
                                  ? "bg-[#004646] text-[#27c4b5] border-[#004646]"
                                  : "bg-white dark:bg-[#0b1215] text-[#667279] border-[#d9e3e4] dark:border-slate-700"
                              }`}
                            >
                              あ Furigana
                            </button>
                            <button
                              onClick={() => setShowHanViet((v) => !v)}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer transition ${
                                showHanViet
                                  ? "bg-amber-600 text-white border-amber-600"
                                  : "bg-white dark:bg-[#0b1215] text-[#667279] border-[#d9e3e4] dark:border-slate-700"
                              }`}
                            >
                              越 Hán Việt
                            </button>
                          </div>
                        </div>
                        <RubyText
                          text={firstExample.jp}
                          ruby={firstExample.ruby}
                          showFurigana={showFurigana}
                          showHanViet={showHanViet}
                          className="font-jp text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white"
                        />
                        <div className="text-xs text-[#667279] dark:text-slate-400">
                          → {firstExample.vi}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compact 4 SRS Rating Buttons */}
          <div className="max-w-2xl mx-auto space-y-1.5">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
              <button
                onClick={() => handleRate("again")}
                className="py-2.5 px-1.5 sm:p-3 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-white dark:bg-[#111c20] hover:border-[#ed3838] transition text-center cursor-pointer"
              >
                <div className="text-xs font-extrabold text-[#ed3838]">Quên</div>
                <div className="text-[10px] text-[#667279] dark:text-slate-400">1 phút</div>
              </button>
              <button
                onClick={() => handleRate("hard")}
                className="py-2.5 px-1.5 sm:p-3 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-white dark:bg-[#111c20] hover:border-amber-500 transition text-center cursor-pointer"
              >
                <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">Khó</div>
                <div className="text-[10px] text-[#667279] dark:text-slate-400">10 phút</div>
              </button>
              <button
                onClick={() => handleRate("good")}
                className="py-2.5 px-1.5 sm:p-3 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-white dark:bg-[#111c20] hover:border-[#27c4b5] transition text-center cursor-pointer"
              >
                <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">Nhớ</div>
                <div className="text-[10px] text-[#667279] dark:text-slate-400">1–7 ngày</div>
              </button>
              <button
                onClick={() => handleRate("easy")}
                className="py-2.5 px-1.5 sm:p-3 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-white dark:bg-[#111c20] hover:border-[#004646] transition text-center cursor-pointer"
              >
                <div className="text-xs font-extrabold text-[#004646] dark:text-[#27c4b5]">Dễ</div>
                <div className="text-[10px] text-[#667279] dark:text-slate-400">4–30 ngày</div>
              </button>
            </div>
            {toastMsg && (
              <p className="text-center text-xs font-semibold text-[#004646] dark:text-[#27c4b5]">
                {toastMsg}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
