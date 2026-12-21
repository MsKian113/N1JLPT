"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  ExternalLink,
  GraduationCap,
  Layers,
  Pencil,
  XCircle,
} from "lucide-react";
import type { GrammarPoint, GrammarQuizItem } from "@/lib/types";
import { findCrossLevelRelatedGrammar, findGrammar2hongoSource } from "@/lib/related-grammar";
import { findCooccurringAdverbs } from "@/lib/grammar-adverbs";
import { splitPatternLines } from "@/lib/highlight-grammar";
import RubyText from "./RubyText";

interface Props {
  grammar: GrammarPoint;
  allGrammar?: GrammarPoint[];
  prevGrammar?: GrammarPoint;
  nextGrammar?: GrammarPoint;
  isMastered: boolean;
  relatedQuiz?: GrammarQuizItem;
  onBack: () => void;
  onSelectGrammar: (id: number) => void;
  onToggleMastered: (id: number) => void;
  onPracticeGroup: (groupId: number) => void;
  onRecordQuizAnswer?: (quizId: number, isCorrect: boolean) => void;
  onEditGrammar?: (grammar: GrammarPoint) => void;
}

export default function GrammarDetailView({
  grammar,
  allGrammar = [],
  prevGrammar,
  nextGrammar,
  isMastered,
  relatedQuiz,
  onBack,
  onSelectGrammar,
  onToggleMastered,
  onPracticeGroup,
  onRecordQuizAnswer,
  onEditGrammar,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [microPicked, setMicroPicked] = useState<number | null>(null);
  const crossLevelRelated = useMemo(
    () => findCrossLevelRelatedGrammar(grammar, allGrammar),
    [grammar, allGrammar]
  );

  const current2hongoSource = useMemo(
    () => findGrammar2hongoSource(grammar, allGrammar),
    [grammar, allGrammar]
  );

  const cooccurringAdverbs = useMemo(() => findCooccurringAdverbs(grammar), [grammar]);

  const structureLines = (grammar.structure || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const handleCopy = async () => {
    const text = `${grammar.pattern}\nNghĩa: ${grammar.meaning}\nCấu trúc:\n${grammar.structure || ""}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6">
      {/* Deep Forest-Teal Editorial Hero Banner */}
      <section className="rounded-2xl bg-[#004646] text-white p-5 sm:p-7 shadow-md overflow-hidden relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex flex-col items-center justify-center shrink-0">
              <span className="text-5xl font-extrabold tracking-tight text-[#27c4b5] leading-none">
                {grammar.level || "N1"}
              </span>
              <span className="text-[11px] font-semibold text-white/70 mt-1">
                #{String(grammar.id % 1000 || grammar.id).padStart(3, "0")}
              </span>
            </div>

            <div className="space-y-1.5">
              <button
                onClick={onBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#27c4b5] hover:text-white transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {grammar.level || "N1"} · Nhóm {grammar.group_id} — Quay lại danh sách
              </button>

              {(() => {
                const pLines = splitPatternLines(grammar.pattern);
                if (pLines.length >= 3) {
                  return (
                    <div className="space-y-2">
                      <h2 className="font-jp text-2xl sm:text-4xl font-bold tracking-tight text-white leading-snug">
                        {pLines[0]}
                      </h2>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {pLines.slice(1).map((variant, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-lg bg-white/15 border border-white/20 font-jp font-bold text-sm sm:text-base text-white/95"
                          >
                            {variant}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                }
                return (
                  <h2
                    className={`font-jp font-bold tracking-tight text-white leading-snug space-y-1 ${
                      pLines.length === 2 ? "text-2xl sm:text-4xl" : "text-3xl sm:text-5xl"
                    }`}
                  >
                    {pLines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </h2>
                );
              })()}

              <p className="text-sm sm:text-base text-white/90 font-medium">
                {grammar.meaning}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 border-t sm:border-t-0 border-white/15 pt-3 sm:pt-0">
            <div className="sm:text-right">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#27c4b5] leading-none">
                {grammar.examples?.length ?? 0}
              </div>
              <div className="text-xs text-white/75 mt-1">câu ví dụ</div>
            </div>
            {onEditGrammar && (
              <button
                onClick={() => onEditGrammar(grammar)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white cursor-pointer transition"
              >
                <Pencil className="w-3.5 h-3.5 text-[#27c4b5]" />
                Sửa dữ liệu
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Asymmetric 2-Column Editorial Layout (Left 1fr + Right Sticky 240px Rail) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_240px] gap-6 items-start">
        {/* LEFT COLUMN */}
        <article className="space-y-5 min-w-0">
          {/* Taxonomy Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-[#004646] text-white">
              {grammar.level || "N1"}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#e6f0f2] dark:bg-[#112a2b] text-[#004646] dark:text-[#7ee2d7]">
              Nhóm {grammar.group_id}: {grammar.group_name}
            </span>
            <span className="px-3 py-1 rounded-full bg-[#f7f4ed] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-[#d9e3e4] dark:border-slate-700">
              Mẫu #{grammar.id % 1000 || grammar.id}
            </span>
          </div>

          {/* ★ Cốt lõi Coral Callout */}
          {grammar.core && (
            <div className="rounded-xl border-l-4 border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] p-4 space-y-1">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#ed3838] dark:text-[#ff8585]">
                ★ Cốt lõi
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                {grammar.core}
              </p>
            </div>
          )}

          {/* Cấu trúc (Formation Card with Warm Cream Rows) */}
          {structureLines.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                Cấu trúc
              </h3>
              <ul className="space-y-2">
                {structureLines.map((line, i) => (
                  <li
                    key={i}
                    className="font-jp-sans text-sm sm:text-base font-semibold px-3.5 py-2.5 rounded-lg bg-[#f7f4ed] dark:bg-[#18262b] text-slate-900 dark:text-slate-100"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Giải thích */}
          {grammar.explanation && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                Giải thích
              </h3>
              <p className="text-[15px] leading-7 text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {grammar.explanation}
              </p>
            </section>
          )}

          {/* Ví dụ (Numbered 2-col rows with dashed hairlines + tap-to-reveal Kanji) */}
          {grammar.examples && grammar.examples.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                Ví dụ
              </h3>
              <div className="divide-y divide-dashed divide-[#d9e3e4] dark:divide-slate-800">
                {grammar.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 first:pt-1 last:pb-1 grid grid-cols-[24px_1fr] gap-3 items-start"
                  >
                    <span className="text-xs font-bold text-[#667279] pt-1.5">{idx + 1}</span>
                    <div className="space-y-1 min-w-0">
                      <RubyText
                        text={ex.jp}
                        ruby={ex.ruby}
                        className="font-jp text-lg sm:text-[19px] font-semibold text-slate-900 dark:text-white"
                      />
                      <p className="text-sm text-[#667279] dark:text-slate-400 leading-relaxed">
                        {ex.vi}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Đối chiếu với ngữ pháp dễ nhầm */}
          {grammar.comparison && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                Đối chiếu với ngữ pháp dễ nhầm
              </h3>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {grammar.comparison}
              </p>
            </section>
          )}

          {/* Phó từ cố định hay đi kèm (呼応の副詞) */}
          {cooccurringAdverbs.length > 0 && (
            <section className="rounded-2xl bg-violet-50/70 dark:bg-violet-950/20 border border-violet-200 dark:border-violet-800/60 p-5 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-violet-800 dark:text-violet-300">
                ⚡ Phó từ hay đi kèm (呼応の副詞)
              </h3>
              <div className="space-y-2">
                {cooccurringAdverbs.map((adv) => (
                  <div
                    key={adv.id}
                    className="rounded-xl bg-white dark:bg-[#111c20] border border-violet-100 dark:border-violet-900/50 p-3 space-y-1"
                  >
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-jp font-extrabold text-sm text-violet-800 dark:text-violet-200">
                        {adv.adverb}
                      </span>
                      <span className="font-jp text-xs font-bold text-slate-500 dark:text-slate-400">
                        ＋ {adv.ending}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      → {adv.meaning}
                    </p>
                    <div className="text-xs font-jp text-slate-900 dark:text-slate-100 pt-0.5">
                      <RubyText text={adv.exampleJp} />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {adv.exampleVi}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Mẫu cùng nghĩa (N1 → N5) */}
          {(crossLevelRelated.length > 0 || current2hongoSource) && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#004646] dark:text-[#27c4b5] whitespace-nowrap">
                  <Layers className="w-4 h-4 shrink-0" />
                  <span>
                    Mẫu cùng nghĩa
                    {crossLevelRelated.length > 0 ? ` (${crossLevelRelated.length})` : ""}
                  </span>
                </h3>
                {current2hongoSource && (
                  <a
                    href={current2hongoSource}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition shrink-0"
                    title="Mở trang gốc để đối chiếu"
                    aria-label="Mở trang gốc"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
              {crossLevelRelated.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {crossLevelRelated.map((item) => {
                  const lv = item.level;
                  const rel = item.grammar;
                  const badgeCls =
                    lv === "N1"
                      ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                      : lv === "N2"
                      ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                      : lv === "N3"
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : lv === "N4"
                      ? "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                      : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

                  if (rel) {
                    return (
                      <div
                        key={item.key}
                        onClick={() => onSelectGrammar(rel.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSelectGrammar(rel.id);
                          }
                        }}
                        className="text-left p-3.5 rounded-xl bg-[#f8fbfa] dark:bg-[#152227] border border-[#d9e3e4] dark:border-slate-700/80 hover:border-[#27c4b5] transition cursor-pointer space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-jp font-extrabold text-base text-[#004646] dark:text-[#27c4b5] leading-snug">
                            {rel.pattern}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.source && (
                              <a
                                href={item.source}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-0.5 text-sky-600 dark:text-sky-400 hover:opacity-80"
                                title="Mở trang gốc để đối chiếu"
                                aria-label="Mở trang gốc"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}`}>
                              {lv}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">
                          {rel.meaning}
                        </p>
                        {rel.structure && (
                          <p className="text-[11px] font-jp-sans text-slate-500 dark:text-slate-400 truncate">
                            {rel.structure.split("\n")[0]}
                          </p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={item.key}
                      className="text-left p-3.5 rounded-xl bg-[#f8fbfa]/70 dark:bg-[#152227]/60 border border-[#e2e8f0] dark:border-slate-800 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-jp font-extrabold text-base text-slate-800 dark:text-slate-100 leading-snug">
                          {item.pattern}
                        </span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.source && (
                            <a
                              href={item.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-0.5 text-sky-600 dark:text-sky-400 hover:opacity-80"
                              title="Mở trang gốc để đối chiếu"
                              aria-label="Mở trang gốc"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeCls}`}>
                            {lv}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </section>
          )}

          {/* Lưu ý khi sử dụng (Left 5px Mint Accent Stripe) */}
          {grammar.notes && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 border-l-4 border-l-[#27c4b5] p-5 space-y-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                Lưu ý khi sử dụng
              </h3>
              <p className="text-sm leading-7 text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {grammar.notes}
              </p>
            </section>
          )}

          {/* Thử ngay mẫu này (Warm Cream Micro-Quiz Card) */}
          {relatedQuiz && (
            <section className="rounded-2xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                  Thử ngay mẫu nhóm {grammar.group_id}
                </h3>
                {microPicked !== null && (
                  <button
                    onClick={() => setMicroPicked(null)}
                    className="text-xs font-semibold text-[#004646] dark:text-[#27c4b5] underline cursor-pointer"
                  >
                    Làm lại
                  </button>
                )}
              </div>

              <div className="p-4 rounded-xl bg-white dark:bg-[#0f171a] border border-[#d9e3e4] dark:border-slate-800 font-jp text-lg font-semibold leading-relaxed">
                {relatedQuiz.question}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {relatedQuiz.options.map((opt, idx) => {
                  const optNum = idx + 1;
                  const isPicked = microPicked === optNum;
                  const isRight = relatedQuiz.correct_option === optNum;
                  let cls =
                    "bg-white dark:bg-[#0f171a] border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5]";
                  if (microPicked !== null) {
                    if (isRight) {
                      cls =
                        "bg-[#e6f7f5] dark:bg-[#0d3b37] border-[#27c4b5] text-[#004646] dark:text-[#7ee2d7]";
                    } else if (isPicked) {
                      cls =
                        "bg-[#ffebeb] dark:bg-[#3a1618] border-[#ed3838] text-[#9b1c1c] dark:text-[#ff9c9c]";
                    }
                  }
                  return (
                    <button
                      key={idx}
                      disabled={microPicked !== null}
                      onClick={() => {
                        setMicroPicked(optNum);
                        onRecordQuizAnswer?.(relatedQuiz.id, isRight);
                      }}
                      className={`p-3 rounded-xl border text-left font-jp-sans text-sm font-semibold flex items-center gap-2.5 transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="w-6 h-6 rounded-full bg-[#f7f4ed] dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                        {optNum}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {microPicked !== null && (
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0f171a] border border-[#d9e3e4] dark:border-slate-800 space-y-1.5 text-sm">
                  {microPicked === relatedQuiz.correct_option ? (
                    <div className="font-bold text-[#004646] dark:text-[#27c4b5] flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Chuẩn rồi! · 完璧！
                    </div>
                  ) : (
                    <div className="font-bold text-[#ed3838] flex items-center gap-1.5">
                      <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án là số{" "}
                      {relatedQuiz.correct_option}
                    </div>
                  )}
                  {relatedQuiz.translation && (
                    <p className="text-slate-600 dark:text-slate-400">
                      <strong>Dịch:</strong> {relatedQuiz.translation}
                    </p>
                  )}
                  {relatedQuiz.explanation && (
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {relatedQuiz.explanation}
                    </p>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Sequential Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between pt-3 border-t border-[#d9e3e4] dark:border-slate-800 gap-3">
            {prevGrammar ? (
              <button
                onClick={() => {
                  setMicroPicked(null);
                  onSelectGrammar(prevGrammar.id);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#d9e3e4] dark:border-slate-700 bg-white dark:bg-[#111c20] hover:border-[#27c4b5] text-xs sm:text-sm font-bold text-[#004646] dark:text-[#27c4b5] cursor-pointer transition"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="font-jp truncate max-w-[160px] sm:max-w-[240px]">
                  {prevGrammar.pattern}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextGrammar && (
              <button
                onClick={() => {
                  setMicroPicked(null);
                  onSelectGrammar(nextGrammar.id);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#004646] hover:bg-[#003838] text-white text-xs sm:text-sm font-bold cursor-pointer transition text-right"
              >
                <span className="font-jp truncate max-w-[160px] sm:max-w-[240px]">
                  {nextGrammar.pattern}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        </article>

        {/* RIGHT STICKY ACTION RAIL */}
        <aside className="lg:sticky lg:top-28 grid grid-cols-3 lg:grid-cols-1 gap-2">
          <button
            onClick={() => onToggleMastered(grammar.id)}
            className={`w-full px-2 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer border whitespace-nowrap ${
              isMastered
                ? "bg-[#004646] text-white border-[#004646]"
                : "bg-white dark:bg-[#111c20] text-[#004646] dark:text-[#27c4b5] border-[#d9e3e4] dark:border-slate-800 hover:bg-[#e6f0f2]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{isMastered ? "Đã thuộc" : "Đã học"}</span>
          </button>

          <button
            onClick={() => onPracticeGroup(grammar.group_id)}
            className="w-full px-2 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 bg-[#004646] hover:bg-[#003838] text-white transition cursor-pointer shadow-xs whitespace-nowrap"
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>Luyện N{grammar.group_id}</span>
          </button>

          <button
            onClick={handleCopy}
            className="w-full px-2 sm:px-4 py-2.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 transition cursor-pointer whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5 shrink-0 text-[#004646] dark:text-[#27c4b5]" />
            <span>{copied ? "Đã chép" : "Chép mẫu"}</span>
          </button>
        </aside>
      </div>
    </div>
  );
}
