"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  GraduationCap,
  Volume2,
  XCircle,
} from "lucide-react";
import type { GrammarPoint, GrammarQuizItem } from "@/lib/types";

interface Props {
  grammar: GrammarPoint;
  prevGrammar?: GrammarPoint;
  nextGrammar?: GrammarPoint;
  isMastered: boolean;
  relatedQuiz?: GrammarQuizItem;
  onBack: () => void;
  onSelectGrammar: (id: number) => void;
  onToggleMastered: (id: number) => void;
  onPracticeGroup: (groupId: number) => void;
  onRecordQuizAnswer?: (quizId: number, isCorrect: boolean) => void;
}

import { speakJapaneseTTS } from "@/lib/tts";
import RubyText from "./RubyText";

function speakJapanese(text: string) {
  const cleaned = text.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\d.\s]+/, "").trim();
  speakJapaneseTTS(cleaned, `gd-${cleaned.slice(0, 20)}`, 0.95);
}

export default function GrammarDetailView({
  grammar,
  prevGrammar,
  nextGrammar,
  isMastered,
  relatedQuiz,
  onBack,
  onSelectGrammar,
  onToggleMastered,
  onPracticeGroup,
  onRecordQuizAnswer,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [microPicked, setMicroPicked] = useState<number | null>(null);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showHanViet, setShowHanViet] = useState(true);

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

  const handlePlayAll = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    (grammar.examples || []).forEach((ex) => {
      const cleaned = ex.jp.replace(/^[①②③④⑤⑥⑦⑧⑨⑩\d.\s]+/, "").trim();
      const utter = new SpeechSynthesisUtterance(cleaned);
      utter.lang = "ja-JP";
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    });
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

              <h2 className="font-jp text-3xl sm:text-5xl font-bold tracking-tight text-white leading-snug">
                {grammar.pattern}
              </h2>

              <p className="text-sm sm:text-base text-white/90 font-medium">
                {grammar.meaning}
              </p>
            </div>
          </div>

          <div className="sm:text-right shrink-0 border-t sm:border-t-0 border-white/15 pt-3 sm:pt-0">
            <div className="text-3xl font-extrabold text-[#27c4b5] leading-none">
              {grammar.examples?.length ?? 0}
            </div>
            <div className="text-xs text-white/75 mt-1">câu ví dụ có audio</div>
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

          {/* Ví dụ (Numbered 3-col rows with dashed hairlines + Furigana/Hán Việt + Japanese Audio) */}
          {grammar.examples && grammar.examples.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
                  Ví dụ
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setShowFurigana((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      showFurigana
                        ? "bg-[#004646] text-[#27c4b5] border-[#004646]"
                        : "bg-[#f8fbfa] dark:bg-[#0b1215] text-[#667279] border-[#d9e3e4] dark:border-slate-700"
                    }`}
                  >
                    あ Furigana
                  </button>
                  <button
                    onClick={() => setShowHanViet((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      showHanViet
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-[#f8fbfa] dark:bg-[#0b1215] text-[#667279] border-[#d9e3e4] dark:border-slate-700"
                    }`}
                  >
                    越 Hán Việt
                  </button>
                </div>
              </div>
              <div className="divide-y divide-dashed divide-[#d9e3e4] dark:divide-slate-800">
                {grammar.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 first:pt-1 last:pb-1 grid grid-cols-[24px_1fr_38px] gap-3 items-start"
                  >
                    <span className="text-xs font-bold text-[#667279] pt-2">{idx + 1}</span>
                    <div className="space-y-1.5 min-w-0">
                      <RubyText
                        text={ex.jp}
                        ruby={ex.ruby}
                        showFurigana={showFurigana}
                        showHanViet={showHanViet}
                        className="font-jp text-lg sm:text-[19px] font-semibold text-slate-900 dark:text-white"
                      />
                      <p className="text-sm text-[#667279] dark:text-slate-400 leading-relaxed">
                        {ex.vi}
                      </p>
                    </div>
                    <button
                      onClick={() => speakJapanese(ex.jp)}
                      title="Nghe / Dừng câu ví dụ"
                      className="w-9 h-9 rounded-full border border-[#d9e3e4] dark:border-slate-700 flex items-center justify-center text-[#004646] dark:text-[#27c4b5] hover:bg-[#e6f0f2] dark:hover:bg-[#163133] transition cursor-pointer shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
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
          <div className="flex items-center justify-between pt-2 border-t border-[#d9e3e4] dark:border-slate-800 gap-3">
            {prevGrammar ? (
              <button
                onClick={() => {
                  setMicroPicked(null);
                  onSelectGrammar(prevGrammar.id);
                }}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004646] dark:text-[#27c4b5] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="font-jp">{prevGrammar.pattern}</span>
              </button>
            ) : (
              <div />
            )}

            {nextGrammar && (
              <button
                onClick={() => {
                  setMicroPicked(null);
                  onSelectGrammar(nextGrammar.id);
                }}
                className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004646] dark:text-[#27c4b5] hover:underline cursor-pointer text-right"
              >
                <span className="font-jp">{nextGrammar.pattern}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </article>

        {/* RIGHT STICKY ACTION RAIL */}
        <aside className="lg:sticky lg:top-28 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          <button
            onClick={() => onToggleMastered(grammar.id)}
            className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer border ${
              isMastered
                ? "bg-[#004646] text-white border-[#004646]"
                : "bg-white dark:bg-[#111c20] text-[#004646] dark:text-[#27c4b5] border-[#d9e3e4] dark:border-slate-800 hover:bg-[#e6f0f2]"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isMastered ? "✓ Đã thuộc mẫu này" : "Đánh dấu đã học"}
          </button>

          <button
            onClick={() => onPracticeGroup(grammar.group_id)}
            className="w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-[#004646] hover:bg-[#003838] text-white transition cursor-pointer shadow-xs"
          >
            <GraduationCap className="w-4 h-4" />
            Luyện cả nhóm {grammar.group_id}
          </button>

          <button
            onClick={handlePlayAll}
            className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#004646] dark:text-[#27c4b5]" />
            Nghe tất cả ví dụ
          </button>

          <button
            onClick={handleCopy}
            className="w-full px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#e6f0f2] dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <Copy className="w-4 h-4 text-[#004646] dark:text-[#27c4b5]" />
            {copied ? "✓ Đã chép cấu trúc" : "Chép cấu trúc"}
          </button>
        </aside>
      </div>
    </div>
  );
}
