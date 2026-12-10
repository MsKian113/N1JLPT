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
  X,
  XCircle,
} from "lucide-react";
import type { DokkaiHighlight, DokkaiPassage } from "@/lib/types";
import { autoTokenizeKanji, useKanjiDict } from "@/lib/kanji-dict";
import AiTranslateButton from "./AiTranslateButton";
import RubyText from "./RubyText";

const CATEGORY_LABELS: Record<DokkaiPassage["category"], string> = {
  short: "Đoản văn (短文)",
  medium: "Trung văn (中文)",
  long: "Trường văn (長文)",
  comparison: "So sánh A/B (統合理解)",
  info: "Tìm thông tin (情報検索)",
};

/**
 * Split passage text into plain spans and highlighted interactive spans
 * (longest terms matched first so e.g. それだけではない wins over だけではない).
 */
function buildHighlightedSegments(
  text: string,
  highlights: DokkaiHighlight[]
): Array<{ text: string; highlight?: DokkaiHighlight }> {
  if (!highlights || highlights.length === 0) return [{ text }];
  const sorted = [...highlights]
    .filter((h) => h.term && h.term.length >= 2)
    .sort((a, b) => b.term.length - a.term.length);
  if (sorted.length === 0) return [{ text }];

  const escaped = sorted.map((h) =>
    h.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );
  const regex = new RegExp(`(${escaped.join("|")})`, "g");
  const byTerm = new Map(sorted.map((h) => [h.term, h]));

  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((p) => {
      const h = byTerm.get(p);
      return h ? { text: p, highlight: h } : { text: p };
    });
}

export default function DokkaiPracticeView() {
  const kanjiDict = useKanjiDict();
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
  const [showGuide, setShowGuide] = useState(false);
  const [activeHighlight, setActiveHighlight] = useState<DokkaiHighlight | null>(null);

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
    setShowGuide(false);
    setActiveHighlight(null);
  }, [filteredPassages]);

  const currentPassage = useMemo(() => {
    if (order.length === 0) return undefined;
    const id = order[idx];
    return passages.find((p) => p.id === id);
  }, [passages, order, idx]);

  const highlightedSegments = useMemo(() => {
    if (!currentPassage) return [];
    return buildHighlightedSegments(
      currentPassage.passage,
      currentPassage.highlights || []
    );
  }, [currentPassage]);

  const goTo = (nextIdx: number) => {
    setIdx(nextIdx);
    setAnswers({});
    setChecked(false);
    setShowTranslation(false);
    setShowGuide(false);
    setActiveHighlight(null);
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
  const highlightCount = currentPassage?.highlights?.length || 0;

  return (
    <div className="space-y-4 pb-20">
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
              <div className="flex flex-wrap items-center gap-2">
                {currentPassage.translation && (
                  <button
                    onClick={() => setShowTranslation((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 text-[#004646] dark:text-[#27c4b5] cursor-pointer"
                  >
                    {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {showTranslation ? "Ẩn dịch" : "Xem dịch"}
                  </button>
                )}
                <button
                  onClick={() => setShowGuide((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                    showGuide
                      ? "bg-[#004646] text-[#27c4b5]"
                      : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800"
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showGuide ? "Ẩn hướng dẫn giải" : "Hướng dẫn giải"}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-[#004646] dark:text-[#27c4b5] flex items-center gap-2">
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>{currentPassage.title}</span>
              </h3>
              {highlightCount > 0 && (
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#667279] dark:text-slate-400">
                  <span>Chạm cụm gạch chân để xem nghĩa:</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-[#0284c7] inline-block" /> Ngữ pháp / Mốc nối
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-[#ed3838] inline-block" /> Từ vựng
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-3 h-0.5 bg-amber-500 inline-block" /> Chú ý thầy cô
                  </span>
                </div>
              )}
            </div>

            {/* Interactive Passage Text with Color-Coded Underlines + Universal Kanji Tap */}
            <div className="p-4 sm:p-5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1215] border border-[#e3dec9] dark:border-slate-800 font-jp text-[16px] sm:text-[17px] leading-[2.1] whitespace-pre-line text-slate-900 dark:text-slate-100">
              {highlightedSegments.map((seg, si) => {
                if (!seg.highlight) {
                  const kToks = autoTokenizeKanji(seg.text, kanjiDict);
                  return (
                    <React.Fragment key={si}>
                      {kToks.map((kt, ki) => {
                        if (!kt.r && !kt.hv) {
                          return <React.Fragment key={ki}>{kt.t}</React.Fragment>;
                        }
                        const isSel = activeHighlight?.term === kt.t;
                        return (
                          <span
                            key={ki}
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setActiveHighlight(
                                isSel
                                  ? null
                                  : {
                                      term: kt.t,
                                      reading: kt.r || "",
                                      meaning: kt.hv
                                        ? `Âm Hán Việt: ${kt.hv}`
                                        : `Cách đọc: ${kt.r}`,
                                      kind: "vocab",
                                    }
                              )
                            }
                            className={`cursor-pointer rounded-xs px-[0.5px] transition ${
                              isSel
                                ? "bg-[#004646] text-[#27c4b5] border-b-2 border-[#27c4b5]"
                                : "border-b border-dotted border-[#27c4b5]/70 hover:bg-[#27c4b5]/15"
                            }`}
                          >
                            {kt.t}
                          </span>
                        );
                      })}
                    </React.Fragment>
                  );
                }
                const h = seg.highlight;
                const isSelected = activeHighlight?.term === h.term;
                const underlineStyle =
                  h.kind === "grammar"
                    ? isSelected
                      ? "bg-[#0284c7] text-white border-b-2 border-[#0284c7]"
                      : "border-b-2 border-[#0284c7] hover:bg-[#0284c7]/12 text-[#0369a1] dark:text-[#38bdf8]"
                    : h.kind === "vocab"
                      ? isSelected
                        ? "bg-[#ed3838] text-white border-b-2 border-[#ed3838]"
                        : "border-b-2 border-[#ed3838] hover:bg-[#ed3838]/12"
                      : isSelected
                        ? "bg-amber-500 text-white border-b-2 border-amber-500"
                        : "border-b-2 border-amber-500 bg-amber-100/50 dark:bg-amber-900/20 hover:bg-amber-200/60";
                return (
                  <span
                    key={si}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveHighlight(isSelected ? null : h)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveHighlight(isSelected ? null : h);
                      }
                    }}
                    className={`cursor-pointer rounded-xs px-0.5 transition ${underlineStyle}`}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </div>

            {/* Optional Translation or AI Translate button for passages without static translation */}
            {currentPassage.translation ? (
              showTranslation && (
                <div className="p-4 rounded-xl bg-[#eefaf8] dark:bg-[#0d2424] border border-[#b9ebe4] dark:border-[#184848] space-y-1.5">
                  <div className="text-xs font-extrabold text-[#004646] dark:text-[#27c4b5] uppercase tracking-wider">
                    Dịch bài đọc
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-200">
                    {currentPassage.translation}
                  </div>
                </div>
              )
            ) : (
              <div>
                <AiTranslateButton
                  text={currentPassage.passage}
                  context={`Bài đọc hiểu JLPT ${currentPassage.level} (${currentPassage.title})`}
                  label="AI Dịch bài đọc này"
                />
              </div>
            )}

            {/* Structure & Strategy Analysis Guide (KHỐI 3 & KHỐI 5 from Shinkanzen N2) */}
            {(checked || showGuide) && currentPassage.analysis && (
              <div className="p-4 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#d9e3e4] dark:border-slate-700 space-y-1.5">
                <div className="text-xs font-extrabold text-[#004646] dark:text-[#27c4b5] uppercase tracking-wider flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" /> Hướng dẫn giải &amp; Phân tích cấu trúc bài đọc
                </div>
                <div className="text-xs sm:text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:text-slate-200">
                  {currentPassage.analysis}
                </div>
              </div>
            )}

            {/* Questions */}
            <div className="space-y-4 pt-2">
              {currentPassage.questions.map((q, qi) => {
                const chosen = answers[qi];
                const explLines = (q.explanation || "")
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean);
                return (
                  <div
                    key={qi}
                    className="p-4 rounded-xl border border-[#d9e3e4] dark:border-slate-800 bg-[#f8fbfa] dark:bg-[#0b1215] space-y-3"
                  >
                    <div className="font-jp text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                      <RubyText key={`${currentPassage.id}-${qi}`} text={q.question} />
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

                    {(checked || showGuide) && (
                      <div className="pt-2 space-y-2 text-xs">
                        {checked ? (
                          chosen === q.correct_option ? (
                            <div className="text-[#004646] dark:text-[#27c4b5] font-bold flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> Chính xác! (Đáp án {q.correct_option})
                            </div>
                          ) : (
                            <div className="text-[#ed3838] font-bold flex items-center gap-1.5">
                              <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là {q.correct_option}
                            </div>
                          )
                        ) : (
                          <div className="text-[#004646] dark:text-[#27c4b5] font-bold">
                            Đáp án đúng: {q.correct_option}
                          </div>
                        )}
                        {explLines.length > 0 && (
                          <div className="p-3 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-700 space-y-1.5 leading-relaxed">
                            {explLines.map((line, li) => {
                              const isGood = line.includes("✅");
                              const isBad = line.includes("❌");
                              const isTip = line.startsWith("💡") || line.startsWith("※");
                              return (
                                <div
                                  key={li}
                                  className={`px-2.5 py-1.5 rounded-lg ${
                                    isGood
                                      ? "bg-[#eefaf8] dark:bg-[#0d2e2d] text-[#004646] dark:text-[#27c4b5] font-semibold"
                                      : isBad
                                        ? "bg-white/70 dark:bg-[#111c20] text-slate-700 dark:text-slate-300"
                                        : isTip
                                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-medium"
                                          : "text-slate-700 dark:text-slate-300"
                                  }`}
                                >
                                  {line}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 30-second tip (Shinkanzen N2) */}
            {(checked || showGuide) && currentPassage.tip && (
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

      {/* Floating Bottom Popup when tapping an underlined phrase */}
      {activeHighlight && (
        <div className="fixed bottom-3 left-3 right-3 z-50 max-w-2xl mx-auto">
          <div className="rounded-2xl bg-[#004646] text-white shadow-xl border border-[#27c4b5]/40 p-4 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex flex-wrap items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    activeHighlight.kind === "grammar"
                      ? "bg-[#0284c7] text-white"
                      : activeHighlight.kind === "vocab"
                        ? "bg-[#ed3838] text-white"
                        : "bg-amber-500 text-slate-950"
                  }`}
                >
                  {activeHighlight.kind === "grammar"
                    ? "Ngữ pháp / Mốc nối"
                    : activeHighlight.kind === "vocab"
                      ? "Từ vựng"
                      : "Chú ý thầy cô"}
                </span>
                <span className="font-jp text-base sm:text-lg font-bold text-[#27c4b5]">
                  {activeHighlight.term}
                </span>
                {activeHighlight.reading && (
                  <span className="font-jp-sans text-xs text-white/75">
                    ({activeHighlight.reading})
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setActiveHighlight(null)}
                  className="p-1.5 rounded-full bg-[#003838] hover:bg-white/15 transition cursor-pointer"
                  title="Đóng"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
            <div className="text-sm font-semibold text-white leading-snug">
              → {activeHighlight.meaning}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
