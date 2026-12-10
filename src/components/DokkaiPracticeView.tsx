"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Volume2,
  XCircle,
} from "lucide-react";
import type { DokkaiPassage } from "@/lib/types";

const CATEGORY_LABELS: Record<DokkaiPassage["category"], string> = {
  short: "Đoản văn (短文)",
  medium: "Trung văn (中文)",
  long: "Trường văn (長文)",
  comparison: "So sánh A/B (統合理解)",
  info: "Tìm thông tin (情報検索)",
};

function speakJp(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.slice(0, 600));
  u.lang = "ja-JP";
  u.rate = 0.95;
  window.speechSynthesis.speak(u);
}

export default function DokkaiPracticeView() {
  const [passages, setPassages] = useState<DokkaiPassage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [level, setLevel] = useState<"N1" | "N2">("N1");
  const [category, setCategory] = useState<"all" | DokkaiPassage["category"]>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [order, setOrder] = useState<number[]>([]);
  const [idx, setIdx] = useState(0);

  // Per-passage interactive state: question index -> selected option (1..4)
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/dokkai")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: { passages: DokkaiPassage[] }) => {
        if (!active) return;
        setPassages(json.passages || []);
        setLoading(false);
      })
      .catch((e) => {
        if (!active) return;
        setError(String(e));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const levelPassages = useMemo(
    () => passages.filter((p) => p.level === level),
    [passages, level]
  );

  const sources = useMemo(
    () => Array.from(new Set(levelPassages.map((p) => p.source))),
    [levelPassages]
  );

  const filteredPassages = useMemo(() => {
    return levelPassages.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (sourceFilter !== "all" && p.source !== sourceFilter) return false;
      return true;
    });
  }, [levelPassages, category, sourceFilter]);

  useEffect(() => {
    setOrder(filteredPassages.map((p) => p.id));
    setIdx(0);
    setAnswers({});
    setChecked(false);
    setShowTranslation(false);
  }, [filteredPassages]);

  const currentPassage = useMemo(() => {
    if (order.length === 0) return undefined;
    const id = order[idx];
    return passages.find((p) => p.id === id);
  }, [passages, order, idx]);

  const goTo = (nextIdx: number) => {
    setIdx(nextIdx);
    setAnswers({});
    setChecked(false);
    setShowTranslation(false);
  };

  if (loading) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-sm text-[#667279]">
        Đang tải kho bài Đọc Hiểu JLPT (242 bài · 327 câu)...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
        Không thể tải dữ liệu Đọc Hiểu: {error}
      </div>
    );
  }

  const totalQ = currentPassage?.questions.length || 0;
  const correctCount = currentPassage
    ? currentPassage.questions.filter((q, qi) => answers[qi] === q.correct_option).length
    : 0;

  return (
    <div className="space-y-4">
      {/* Filter toolbar */}
      <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-[#111c20] p-3 rounded-2xl border border-[#d9e3e4] dark:border-slate-800">
        <div className="flex flex-wrap gap-2 items-center">
          {/* Level switcher */}
          <div className="inline-flex rounded-lg p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
            {(["N1", "N2"] as const).map((lv) => {
              const cnt = passages.filter((p) => p.level === lv).length;
              return (
                <button
                  key={lv}
                  onClick={() => {
                    setLevel(lv);
                    setCategory("all");
                    setSourceFilter("all");
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    level === lv
                      ? "bg-[#004646] text-[#27c4b5]"
                      : "text-[#667279]"
                  }`}
                >
                  {lv} ({cnt} bài)
                </button>
              );
            })}
          </div>

          {/* Category filter */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "all" | DokkaiPassage["category"])}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
          >
            <option value="all">Tất cả dạng bài ({levelPassages.length} bài)</option>
            {(["short", "medium", "long", "comparison", "info"] as const).map((cat) => {
              const cnt = levelPassages.filter((p) => p.category === cat).length;
              if (cnt === 0) return null;
              return (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]} ({cnt})
                </option>
              );
            })}
          </select>

          {/* Source filter (when > 1 book for level) */}
          {sources.length > 1 && (
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
            >
              <option value="all">Tất cả giáo trình</option>
              {sources.map((src) => (
                <option key={src} value={src}>
                  {src}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          onClick={() => {
            const shuffled = [...order];
            for (let i = shuffled.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            setOrder(shuffled);
            goTo(0);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" /> Ngẫu nhiên
        </button>
      </div>

      {!currentPassage ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-sm text-[#667279]">
          Không có bài đọc hiểu nào khớp bộ lọc.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Reading Passage Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-full bg-[#004646] text-[#27c4b5] font-bold">
                  {currentPassage.level} · {CATEGORY_LABELS[currentPassage.category]}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#f7f4ed] dark:bg-slate-800 text-[#667279] dark:text-slate-300 font-semibold">
                  {currentPassage.source}
                </span>
                <span className="text-[#667279] font-semibold">
                  Bài {idx + 1} / {order.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => speakJp(currentPassage.passage)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-700 hover:border-[#27c4b5] cursor-pointer"
                  title="Nghe đọc đoạn văn"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#004646] dark:text-[#27c4b5]" /> Nghe
                </button>
                {currentPassage.translation && (
                  <button
                    onClick={() => setShowTranslation((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 text-[#004646] dark:text-[#27c4b5] cursor-pointer"
                  >
                    {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showTranslation ? "Ẩn dịch" : "Xem dịch"}
                  </button>
                )}
              </div>
            </div>

            <h3 className="text-base font-extrabold text-[#004646] dark:text-[#27c4b5] flex items-center gap-2">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{currentPassage.title}</span>
            </h3>

            {/* Passage text */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1215] border border-[#e3dec9] dark:border-slate-800 font-jp text-[15px] sm:text-base leading-loose whitespace-pre-line text-slate-900 dark:text-slate-100">
              {currentPassage.passage}
            </div>

            {/* Optional Translation */}
            {showTranslation && currentPassage.translation && (
              <div className="p-4 rounded-xl bg-[#eefaf8] dark:bg-[#0d2424] border border-[#b9ebe4] dark:border-[#184848] space-y-1.5">
                <div className="text-xs font-extrabold text-[#004646] dark:text-[#27c4b5] uppercase tracking-wider">
                  Dịch bài đọc
                </div>
                <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-200">
                  {currentPassage.translation}
                </div>
              </div>
            )}

            {/* Questions */}
            <div className="space-y-4 pt-2">
              {currentPassage.questions.map((q, qi) => {
                const chosen = answers[qi];
                return (
                  <div
                    key={qi}
                    className="p-4 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-[#f8fbfa] dark:bg-[#0b1215] space-y-3"
                  >
                    <div className="font-jp text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                      {q.question}
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, oi) => {
                        const optNum = oi + 1;
                        const isSelected = chosen === optNum;
                        const isCorrect = optNum === q.correct_option;
                        let cls =
                          "border-[#d9e3e4] dark:border-slate-700 bg-white dark:bg-[#111c20] hover:border-[#27c4b5]";
                        if (checked) {
                          if (isCorrect) {
                            cls =
                              "border-[#27c4b5] bg-[#eefaf8] dark:bg-[#0d2e2d] text-[#004646] dark:text-[#27c4b5] font-bold";
                          } else if (isSelected && !isCorrect) {
                            cls =
                              "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-[#ed3838]";
                          }
                        } else if (isSelected) {
                          cls =
                            "border-[#004646] dark:border-[#27c4b5] bg-[#004646]/10 dark:bg-[#27c4b5]/15 font-bold";
                        }

                        return (
                          <button
                            key={oi}
                            disabled={checked}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [qi]: optNum }))
                            }
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-sm font-jp transition cursor-pointer flex items-start gap-2.5 ${cls}`}
                          >
                            <span className="shrink-0 w-5 h-5 rounded-full border border-current flex items-center justify-center text-xs font-sans font-bold mt-0.5">
                              {optNum}
                            </span>
                            <span className="leading-relaxed">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {checked && (
                      <div className="pt-2 space-y-1.5 text-xs">
                        {chosen === q.correct_option ? (
                          <div className="text-[#004646] dark:text-[#27c4b5] font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> Chính xác! (Đáp án {q.correct_option})
                          </div>
                        ) : (
                          <div className="text-[#ed3838] font-bold flex items-center gap-1.5">
                            <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là {q.correct_option}
                          </div>
                        )}
                        {q.explanation && (
                          <div className="p-3 rounded-lg bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-700 text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 30-second tip (Shinkanzen N2) */}
            {checked && currentPassage.tip && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <strong>Phản xạ 30 giây:</strong> {currentPassage.tip}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#d9e3e4] dark:border-slate-800">
              <div className="flex flex-wrap gap-2 items-center">
                <button
                  disabled={checked || Object.keys(answers).length === 0}
                  onClick={() => {
                    setChecked(true);
                    if (currentPassage.translation) setShowTranslation(true);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer"
                >
                  Chấm bài ({Object.keys(answers).length}/{totalQ})
                </button>
                <button
                  onClick={() => {
                    setAnswers({});
                    setChecked(false);
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-700 cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                </button>
                {checked && (
                  <span className="text-xs font-extrabold text-[#004646] dark:text-[#27c4b5] px-2">
                    Kết quả: {correctCount}/{totalQ} câu đúng
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={idx === 0}
                  onClick={() => goTo(Math.max(0, idx - 1))}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-700 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Bài trước
                </button>
                <button
                  disabled={idx >= order.length - 1}
                  onClick={() => goTo(Math.min(order.length - 1, idx + 1))}
                  className="px-3 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  Bài tiếp <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
