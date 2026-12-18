"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Compass, Lightbulb, Sparkles } from "lucide-react";
import { buildGrammarStepHint } from "@/lib/grammar-quiz-hints";

const QUICK_SIGNALS = [
  { jp: "かえって", vi: "trái mong đợi" },
  { jp: "せっかく", vi: "cất công (→ のに)" },
  { jp: "いくら／たとえ", vi: "dù… (→ ても)" },
  { jp: "必ずしも", vi: "không hẳn (→ とは限らない)" },
  { jp: "決して／めったに", vi: "tuyệt đối / hiếm (→ ない)" },
  { jp: "まるで", vi: "như thể (→ ようだ)" },
  { jp: "ますます／次第に", vi: "ngày càng (→ につれて)" },
];

export function GrammarQuizStrategyGuide({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-teal-200 dark:border-teal-800/70 bg-teal-50/70 dark:bg-teal-950/25 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-teal-100/50 dark:hover:bg-teal-900/30 transition ${
          compact ? "px-3 py-2" : "px-4 py-2.5"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Compass className="w-4 h-4 text-[#004646] dark:text-[#27c4b5] shrink-0" />
          <span className="text-xs sm:text-[13px] font-extrabold text-[#004646] dark:text-[#7ee2d7] truncate">
            Mẹo giải Ngữ pháp (4 bước · không dịch ngay cả câu)
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 dark:text-teal-300 shrink-0">
          {open ? "Thu gọn" : "Xem mẹo"}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-teal-200/70 dark:border-teal-800/50 space-y-3 text-xs">
          {/* 4 Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#0f1a1e] border border-teal-100 dark:border-slate-800">
              <div className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                1. Soi tiếp nối sát (　) · 3 giây
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Nhìn ngay trước &amp; sau chỗ trống (Vる / Vた / Vて / N / Nの) để loại ngay 1–2 đáp án sai cấu trúc.
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#0f1a1e] border border-teal-100 dark:border-slate-800">
              <div className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                2. Nhìn đuôi vế sau (Kết quả)
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Đuôi câu là kết quả đã xảy ra (～た), phủ định (～ない), suy đoán hay khuyên bảo?
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#0f1a1e] border border-teal-100 dark:border-slate-800">
              <div className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                3. Bắt từ khóa tín hiệu
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Tìm phó từ hô ứng (かえって, せっかく, いくら, 決して, 必ずしも…) để chốt sắc thái câu.
              </p>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#0f1a1e] border border-teal-100 dark:border-slate-800">
              <div className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                4. Gạch loại (✕) → Chốt đáp án
              </div>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
                Bấm nút <strong>✕</strong> ở cuối mỗi đáp án để gạch mờ các mẫu lệch giả định / nhượng bộ / thời gian.
              </p>
            </div>
          </div>

          {/* Signal keywords quick strip */}
          <div className="space-y-1">
            <div className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
              Từ khóa hay gặp:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_SIGNALS.map((s) => (
                <span
                  key={s.jp}
                  className="px-2 py-0.5 rounded-md bg-white dark:bg-[#111c20] border border-teal-200/80 dark:border-slate-700 text-[11px]"
                >
                  <strong className="font-jp text-[#004646] dark:text-[#27c4b5]">{s.jp}</strong>{" "}
                  <span className="text-slate-500 dark:text-slate-400">= {s.vi}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Worked mini-example */}
          <div className="p-2.5 rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-1 text-[11.5px]">
            <div className="font-extrabold text-amber-800 dark:text-amber-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Ví dụ áp dụng nhanh:
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
              Nhìn vế sau thấy kết quả đã xảy ra + từ khóa <strong className="font-jp">かえって</strong> (trái mong đợi) → Loại ngay mẫu giả định / nhượng bộ / khoảng thời gian → Chọn <strong className="font-jp text-[#004646] dark:text-[#27c4b5]">～たら</strong> (sau khi làm A thì phát hiện kết quả B).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

interface StepHintProps {
  question: string;
  options: string[];
  questionKey: string | number;
  allGrammar?: import("@/lib/types").GrammarPoint[];
  promptType?: "meaning" | "cloze" | "book_mcq";
  structure?: string;
  exampleJp?: string;
  includeStrategy?: boolean;
}

export function GrammarQuizStepHint({
  question,
  options,
  questionKey,
  allGrammar = [],
  promptType,
  structure,
  exampleJp,
  includeStrategy = false,
}: StepHintProps) {
  const [openKey, setOpenKey] = useState<string | number | null>(null);
  const isOpen = openKey === questionKey;

  const hint = useMemo(
    () =>
      buildGrammarStepHint(question, options, allGrammar, {
        promptType,
        structure,
        exampleJp,
      }),
    [question, options, allGrammar, promptType, structure, exampleJp]
  );

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpenKey(isOpen ? null : questionKey)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800/70 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition cursor-pointer"
      >
        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
        <span>
          {isOpen
            ? includeStrategy
              ? "Ẩn mẹo & gợi ý"
              : "Ẩn gợi ý"
            : includeStrategy
            ? "Mẹo giải & Gợi ý 3 bước"
            : hint.mode === "meaning"
            ? "Gợi ý ngữ cảnh (không lộ đáp án)"
            : "Gợi ý 3 bước cho câu này"}
        </span>
      </button>

      {isOpen && (
        <div className="rounded-xl bg-amber-50/85 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/60 p-3 space-y-2.5 text-xs">
          {hint.mode === "meaning" ? (
            <div className="space-y-2 leading-relaxed text-slate-700 dark:text-slate-200">
              <div>
                <span className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                  ① Cấu trúc:{" "}
                </span>
                <span className="font-jp font-semibold">{hint.connectionClue}</span>
              </div>
              {hint.patternExampleJp && (
                <div className="p-2.5 rounded-lg bg-white/85 dark:bg-[#0f171a] border border-amber-200/70 dark:border-slate-700 space-y-1">
                  <div className="text-[11px] font-extrabold text-[#004646] dark:text-[#27c4b5]">
                    ② Tự đoán nghĩa qua câu ví dụ:
                  </div>
                  <div className="font-jp text-sm font-semibold text-slate-900 dark:text-white">
                    {hint.patternExampleJp}
                  </div>
                </div>
              )}
              <div className="text-[11.5px] font-semibold text-amber-900 dark:text-amber-200">
                → <span className="font-extrabold">Loại đáp án:</span> {hint.eliminationTip}
              </div>
            </div>
          ) : (
            <>
              {(hint.beforeSnippet || hint.afterSnippet) && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-jp bg-white/85 dark:bg-[#0f171a] px-2.5 py-1.5 rounded-lg border border-amber-200/60 dark:border-slate-700">
                  {hint.beforeSnippet && (
                    <span className="text-slate-600 dark:text-slate-300">{hint.beforeSnippet}</span>
                  )}
                  <span className="px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-900/60 text-[#004646] dark:text-[#27c4b5] font-extrabold">
                    ( ？ )
                  </span>
                  {hint.afterSnippet && (
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {hint.afterSnippet}
                    </span>
                  )}
                </div>
              )}

              <div className="space-y-2 leading-relaxed text-slate-700 dark:text-slate-200">
                <div>
                  <span className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                    ① Soi tiếp nối:{" "}
                  </span>
                  {hint.connectionClue}
                </div>

                <div>
                  <span className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                    ② Nhìn vế sau:{" "}
                  </span>
                  {hint.afterClue}
                </div>

                {hint.keywords.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-extrabold text-[#004646] dark:text-[#27c4b5]">
                      ③ Từ khóa trong câu:{" "}
                    </span>
                    <span className="inline-flex flex-wrap gap-1 align-middle">
                      {hint.keywords.map((kw) => (
                        <span
                          key={kw.word}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-700 text-[11px]"
                        >
                          <strong className="font-jp text-rose-700 dark:text-rose-300">
                            {kw.word}
                          </strong>
                          <span>= {kw.clue}</span>
                        </span>
                      ))}
                    </span>
                  </div>
                )}

                {hint.optionHints.length > 0 && (
                  <div className="space-y-1.5 pt-0.5">
                    <div className="text-[11px] font-extrabold text-[#004646] dark:text-[#27c4b5]">
                      {hint.keywords.length > 0 ? "④" : "③"} So nhanh tiếp nối các lựa chọn (tự đối chiếu &amp; gạch ✕):
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {hint.optionHints.map((oh) => (
                        <div
                          key={oh.option}
                          className="px-2.5 py-1.5 rounded-lg bg-white/85 dark:bg-[#0f171a] border border-amber-200/70 dark:border-slate-700 text-[11.5px]"
                        >
                          <span className="font-jp font-extrabold text-[#004646] dark:text-[#27c4b5]">
                            {oh.option}
                          </span>
                          {oh.connection && oh.connection !== oh.option && (
                            <span className="ml-1.5 font-jp-sans text-[10.5px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {oh.connection}
                            </span>
                          )}
                          {oh.role && (
                            <span className="text-slate-600 dark:text-slate-300"> — {oh.role}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-0.5 text-[11.5px] font-semibold text-amber-900 dark:text-amber-200">
                  → <span className="font-extrabold">Cách chốt:</span> {hint.eliminationTip}
                </div>
              </div>
            </>
          )}
          {includeStrategy && (
            <div className="pt-2 border-t border-amber-200/80 dark:border-amber-800/60 text-[11px] text-teal-900 dark:text-teal-200 leading-relaxed">
              <span className="font-extrabold">🧭 Mẹo 4 bước (không dịch ngay cả câu): </span>
              <span>① Soi tiếp nối</span>
              <span className="mx-1 opacity-50">→</span>
              <span>② Nhìn vế sau</span>
              <span className="mx-1 opacity-50">→</span>
              <span>③ Bắt từ khóa</span>
              <span className="mx-1 opacity-50">→</span>
              <span>④ Bấm ✕ gạch loại</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
