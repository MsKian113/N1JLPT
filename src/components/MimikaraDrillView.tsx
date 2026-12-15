"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Keyboard,
  ListChecks,
  RotateCcw,
  Shuffle,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { MimikaraDrillItem } from "@/lib/types";
import RubyText from "./RubyText";

interface Props {
  drills: MimikaraDrillItem[];
  onRecordAction?: (count?: number) => void;
}

function shuffleArr<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function normalizeAnswer(s: string): string {
  return (s || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[／/・、,]+/g, "/")
    .replace(/[xX×✕✖]/g, "×");
}

export default function MimikaraDrillView({ drills, onRecordAction }: Props) {
  const [kindFilter, setKindFilter] = useState<"all" | "particle" | "conjugation">("all");
  const [setFilter, setSetFilter] = useState<string>("all");
  const [inputMode, setInputMode] = useState<"choice" | "type">("choice");
  const [onlyWrong, setOnlyWrong] = useState(false);

  const [wrongIds, setWrongIds] = useState<Set<number>>(new Set());
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [idx, setIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState("");
  const [typedChecked, setTypedChecked] = useState<boolean>(false);
  const [eliminated, setEliminated] = useState<Set<string>>(new Set());

  const testSets = useMemo(() => {
    const s = new Set<string>();
    for (const d of drills) s.add(d.test_set);
    return Array.from(s);
  }, [drills]);

  const pool = useMemo(() => {
    const filtered = drills.filter((d) => {
      if (kindFilter !== "all" && d.kind !== kindFilter) return false;
      if (setFilter !== "all" && d.test_set !== setFilter) return false;
      if (onlyWrong && !wrongIds.has(d.id)) return false;
      return true;
    });
    return shuffleSeed > 0 ? shuffleArr(filtered) : filtered;
  }, [drills, kindFilter, setFilter, onlyWrong, wrongIds, shuffleSeed]);

  const current = pool[idx];

  const resetCurrentAnswer = () => {
    setPickedChoice(null);
    setTypedInput("");
    setTypedChecked(false);
    setEliminated(new Set());
  };

  const applyFilterReset = () => {
    setIdx(0);
    resetCurrentAnswer();
  };

  const isAnswered = inputMode === "choice" ? pickedChoice !== null : typedChecked;
  const isCorrect = useMemo(() => {
    if (!current || !isAnswered) return false;
    if (inputMode === "choice") {
      return normalizeAnswer(pickedChoice || "") === normalizeAnswer(current.answer);
    }
    return normalizeAnswer(typedInput) === normalizeAnswer(current.answer);
  }, [current, isAnswered, inputMode, pickedChoice, typedInput]);

  const recordResult = (ok: boolean) => {
    if (!current) return;
    setAnsweredCount((c) => c + 1);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setWrongIds((prev) => {
        if (!prev.has(current.id)) return prev;
        const next = new Set(prev);
        next.delete(current.id);
        return next;
      });
    } else {
      setWrongIds((prev) => {
        const next = new Set(prev);
        next.add(current.id);
        return next;
      });
    }
    onRecordAction?.(1);
  };

  const handlePickChoice = (choice: string) => {
    if (pickedChoice !== null || !current) return;
    setPickedChoice(choice);
    const ok = normalizeAnswer(choice) === normalizeAnswer(current.answer);
    recordResult(ok);
  };

  const handleSubmitTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedChecked || !current) return;
    setTypedChecked(true);
    const ok = normalizeAnswer(typedInput) === normalizeAnswer(current.answer);
    recordResult(ok);
  };

  const particleCount = useMemo(
    () => drills.filter((d) => d.kind === "particle").length,
    [drills]
  );
  const conjCount = useMemo(
    () => drills.filter((d) => d.kind === "conjugation").length,
    [drills]
  );

  return (
    <div className="space-y-4">
      {/* Header banner */}
      <div className="rounded-2xl bg-[#004646] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#5eead4] uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Mimikara Oboeru N3 Bunpou · Luyện cấu trúc &amp; Tiếp nối
          </div>
          <h3 className="text-base sm:text-lg font-extrabold leading-tight">
            Điền trợ từ ({particleCount}) &amp; Chia thể cấu trúc ({conjCount})
          </h3>
          <p className="text-xs text-white/80">
            Rèn phản xạ nối trợ từ (の / に / を / ×) và chia đúng thể từ — xử lý tận gốc điểm yếu khi làm câu điền ngữ pháp.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <span className="px-3 py-1.5 rounded-xl bg-[#003838] border border-[#27c4b5]/40 text-[#27c4b5]">
            Đúng: {correctCount}/{answeredCount}
          </span>
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {/* Kind tabs */}
          <div className="inline-flex rounded-xl p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
            {(
              [
                { key: "all", label: `Tất cả (${drills.length})` },
                { key: "particle", label: `Điền trợ từ (${particleCount})` },
                { key: "conjugation", label: `Chia thể (${conjCount})` },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setKindFilter(t.key);
                  applyFilterReset();
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  kindFilter === t.key
                    ? "bg-[#004646] text-[#27c4b5]"
                    : "text-[#667279] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Test set select */}
          <select
            value={setFilter}
            onChange={(e) => {
              setSetFilter(e.target.value);
              applyFilterReset();
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
          >
            <option value="all">Tất cả 3 bài Tổng hợp</option>
            {testSets.map((ts) => (
              <option key={ts} value={ts}>
                {ts}
              </option>
            ))}
          </select>

          {wrongIds.size > 0 && (
            <label className="flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWrong}
                onChange={(e) => {
                  setOnlyWrong(e.target.checked);
                  applyFilterReset();
                }}
              />
              Câu sai ({wrongIds.size})
            </label>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Input mode switch */}
          <div className="inline-flex rounded-xl p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setInputMode("choice");
                resetCurrentAnswer();
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                inputMode === "choice"
                  ? "bg-[#27c4b5] text-[#003838]"
                  : "text-[#667279]"
              }`}
              title="Chạm chọn nhanh 4 đáp án"
            >
              <ListChecks className="w-3.5 h-3.5" /> Chọn
            </button>
            <button
              type="button"
              onClick={() => {
                setInputMode("type");
                resetCurrentAnswer();
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                inputMode === "type"
                  ? "bg-[#27c4b5] text-[#003838]"
                  : "text-[#667279]"
              }`}
              title="Tự gõ đáp án tiếng Nhật"
            >
              <Keyboard className="w-3.5 h-3.5" /> Tự gõ
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShuffleSeed((s) => s + 1);
              applyFilterReset();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" /> Trộn
          </button>
        </div>
      </div>

      {/* Question Card */}
      {!current ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Không có câu hỏi nào khớp bộ lọc hiện tại.
          </p>
          {onlyWrong && (
            <button
              type="button"
              onClick={() => {
                setOnlyWrong(false);
                applyFilterReset();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#004646] text-white text-xs font-bold cursor-pointer"
            >
              Quay lại toàn bộ bài tập
            </button>
          )}
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-4">
          {/* Meta row */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-extrabold text-slate-700 dark:text-slate-200">
                Câu {idx + 1} / {pool.length}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full font-extrabold text-[11px] ${
                  current.kind === "particle"
                    ? "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300"
                    : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                }`}
              >
                {current.kind === "particle"
                  ? "Phần I · Điền trợ từ (× = không cần)"
                  : "Phần II · Chia thể từ trong ngoặc"}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#667279]">
              {current.test_set} · #{current.q_num}
            </span>
          </div>

          {/* Prompt */}
          <div className="p-4 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
            <div className="font-jp text-lg sm:text-xl font-bold leading-relaxed text-slate-900 dark:text-white">
              <RubyText key={current.id} text={current.question} />
            </div>
            {current.hint_word && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100/90 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 text-xs font-extrabold">
                <span>Từ gốc cần chia:</span>
                <span className="font-jp text-sm">（{current.hint_word}）</span>
              </div>
            )}
          </div>

          {/* Choice Mode OR Typing Mode */}
          {inputMode === "choice" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {current.choices.map((ch, ci) => {
                const isPicked = pickedChoice === ch;
                const isRight = normalizeAnswer(ch) === normalizeAnswer(current.answer);
                const isElim = !isAnswered && eliminated.has(ch);

                let style =
                  "border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] bg-[#f8fbfa] dark:bg-[#0b1215]";
                if (isElim) {
                  style =
                    "border-dashed border-[#d9e3e4] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-50";
                }
                if (isAnswered) {
                  if (isRight) {
                    style =
                      "border-[#27c4b5] bg-[#e6f7f5] dark:bg-[#0d3b37] text-[#004646] dark:text-[#7ee2d7]";
                  } else if (isPicked) {
                    style =
                      "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-[#9b1c1c] dark:text-[#ff9c9c]";
                  } else {
                    style = "border-[#d9e3e4] dark:border-slate-800 opacity-55";
                  }
                }

                return (
                  <div key={`${current.id}-${ci}`} className="flex items-stretch gap-1.5">
                    <button
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePickChoice(ch)}
                      className={`flex-1 p-3.5 rounded-xl border-2 text-left font-jp text-base font-bold transition flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-[#d9e3e4] dark:border-slate-700 flex items-center justify-center text-xs font-extrabold shrink-0 font-sans">
                        {ci + 1}
                      </span>
                      <span className={isElim ? "line-through" : ""}>{ch}</span>
                    </button>
                    {!isAnswered && (
                      <button
                        type="button"
                        onClick={() => {
                          setEliminated((prev) => {
                            const next = new Set(prev);
                            if (next.has(ch)) next.delete(ch);
                            else next.add(ch);
                            return next;
                          });
                        }}
                        title={isElim ? "Bỏ gạch loại" : "Gạch loại đáp án này"}
                        className={`px-2.5 rounded-xl border text-xs font-extrabold transition cursor-pointer shrink-0 ${
                          isElim
                            ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                            : "border-[#d9e3e4] dark:border-slate-800 bg-[#f8fbfa] dark:bg-[#0b1215] text-slate-400 hover:text-rose-600 hover:border-rose-300"
                        }`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleSubmitTyped} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                disabled={isAnswered}
                value={typedInput}
                onChange={(e) => setTypedInput(e.target.value)}
                placeholder={
                  current.kind === "particle"
                    ? "Gõ trợ từ (VD: に, の, × — nếu 2 ô ngăn bằng / )"
                    : "Gõ dạng đã chia (VD: すること, なっている...)"
                }
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border-2 border-[#d9e3e4] dark:border-slate-700 font-jp text-base font-semibold focus:outline-none focus:border-[#27c4b5]"
              />
              {!isAnswered && (
                <button
                  type="submit"
                  disabled={!typedInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#004646] hover:bg-[#003838] disabled:opacity-45 text-white text-xs font-extrabold cursor-pointer shrink-0"
                >
                  Kiểm tra
                </button>
              )}
            </form>
          )}

          {/* Answer Feedback & Explanation */}
          {isAnswered && (
            <div
              className={`p-4 rounded-xl border space-y-2 text-sm ${
                isCorrect
                  ? "bg-emerald-50/75 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800"
                  : "bg-rose-50/75 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold">
                {isCorrect ? (
                  <span className="text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Chính xác! Đáp án: {current.answer}
                  </span>
                ) : (
                  <span className="text-rose-700 dark:text-rose-300 inline-flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" /> Đáp án đúng: {current.answer}
                  </span>
                )}
                {current.pattern && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#004646] text-[#27c4b5] text-xs font-jp font-bold">
                    {current.pattern}
                  </span>
                )}
              </div>

              <div className="font-jp font-semibold text-base text-slate-900 dark:text-white">
                <RubyText key={`done-${current.id}`} text={current.completed_sentence} />
              </div>

              <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                <strong>Dịch:</strong> {current.translation}
              </div>

              <div className="p-2.5 rounded-lg bg-white/80 dark:bg-black/25 border border-slate-200/80 dark:border-slate-700 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong className="text-[#004646] dark:text-[#27c4b5]">💡 Vì sao chọn: </strong>
                {current.explanation}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => {
                setIdx((i) => Math.max(0, i - 1));
                resetCurrentAnswer();
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-800 disabled:opacity-40 cursor-pointer"
            >
              ← Câu trước
            </button>

            <div className="flex items-center gap-2">
              {isAnswered && (
                <button
                  type="button"
                  onClick={resetCurrentAnswer}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                </button>
              )}
              <button
                type="button"
                disabled={idx >= pool.length - 1}
                onClick={() => {
                  setIdx((i) => Math.min(pool.length - 1, i + 1));
                  resetCurrentAnswer();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer"
              >
                Câu tiếp theo →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
