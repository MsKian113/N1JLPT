"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Languages,
  Loader2,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import type {
  DictExampleEntry,
  DictKanjiEntry,
  DictWordEntry,
} from "@/app/api/dict/route";

type DictTab = "word" | "kanji" | "grammar" | "example";

interface Props {
  open: boolean;
  initialQuery?: string;
  allGrammar: GrammarPoint[];
  onClose: () => void;
  onSelectGrammar?: (grammarId: number, level: "N1" | "N2" | "N3") => void;
}

const HISTORY_KEY = "jlpt_mazii_dict_history_v1";
const MAX_HISTORY = 12;

export function openMaziiDict(query: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("jlpt-dict-lookup", { detail: { query } }));
  }
}

function levelBadgeCls(lv?: string): string {
  if (lv === "N3") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
  if (lv === "N2") return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
  return "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300";
}

export default function MaziiDictModal({
  open,
  initialQuery = "",
  allGrammar,
  onClose,
  onSelectGrammar,
}: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [tab, setTab] = useState<DictTab>("word");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<string>("");

  const [words, setWords] = useState<DictWordEntry[]>([]);
  const [kanjis, setKanjis] = useState<DictKanjiEntry[]>([]);
  const [examples, setExamples] = useState<DictExampleEntry[]>([]);
  const [kanjiChars, setKanjiChars] = useState<Array<{ kanji: string; hanViet: string }>>([]);
  const [history, setHistory] = useState<string[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // Load history once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed.filter((s) => typeof s === "string").slice(0, MAX_HISTORY));
      }
    } catch {
      // ignore
    }
  }, []);

  const pushHistory = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setHistory((prev) => {
      const next = [clean, ...prev.filter((x) => x !== clean)].slice(0, MAX_HISTORY);
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const runSearch = useCallback(
    async (rawTerm: string, targetTab: DictTab) => {
      const term = rawTerm.trim();
      if (!term) return;
      setSubmittedQuery(term);
      pushHistory(term);
      setError(null);

      if (targetTab === "grammar") {
        // Local instant search across 383 N3/N2/N1 grammar points
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `/api/dict?q=${encodeURIComponent(term)}&type=${encodeURIComponent(targetTab)}`
        );
        const data = (await res.json()) as {
          error?: string;
          provider?: string;
          kanjiChars?: Array<{ kanji: string; hanViet: string }>;
          words?: DictWordEntry[];
          kanjis?: DictKanjiEntry[];
          examples?: DictExampleEntry[];
        };
        if (!res.ok) {
          setError(data.error || "Không thể tra cứu lúc này.");
          return;
        }
        setProvider(data.provider || "");
        setKanjiChars(data.kanjiChars || []);
        if (targetTab === "word") setWords(data.words || []);
        if (targetTab === "kanji") setKanjis(data.kanjis || []);
        if (targetTab === "example") setExamples(data.examples || []);
      } catch {
        setError("Lỗi kết nối khi tra từ điển. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    },
    [pushHistory]
  );

  // Sync when modal opens with initialQuery
  useEffect(() => {
    if (!open) return;
    if (initialQuery && initialQuery.trim()) {
      setQuery(initialQuery.trim());
      setTab("word");
      void runSearch(initialQuery.trim(), "word");
    } else {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open, initialQuery, runSearch]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleTabChange = (nextTab: DictTab) => {
    setTab(nextTab);
    const term = (query || submittedQuery).trim();
    if (term && nextTab !== "grammar") {
      void runSearch(term, nextTab);
    } else if (term) {
      setSubmittedQuery(term);
    }
  };

  // Local N3–N2–N1 grammar matches
  const matchedGrammar = useMemo(() => {
    const q = (query || submittedQuery).trim().toLowerCase();
    if (!q) return [];
    const stripped = q.replace(/[～〜~\s]/g, "");
    return allGrammar
      .filter((g) => {
        const pat = (g.pattern || "").toLowerCase().replace(/[～〜~\s]/g, "");
        const mean = (g.meaning || "").toLowerCase();
        const core = (g.core || "").toLowerCase();
        return pat.includes(stripped) || mean.includes(q) || core.includes(q);
      })
      .slice(0, 20);
  }, [allGrammar, query, submittedQuery]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl h-[90dvh] sm:h-[85vh] bg-[#f8fbfa] dark:bg-[#0d1619] rounded-t-3xl sm:rounded-3xl border border-[#d9e3e4] dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar (Mazii teal header) */}
        <div className="bg-[#004646] text-white px-4 pt-3.5 pb-3 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#27c4b5] text-[#003838] flex items-center justify-center font-extrabold text-sm">
                辞
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                  Từ điển Nhật–Việt
                </h2>
                <p className="text-[11px] text-[#5eead4]">
                  Tra từ vựng · Hán tự · Ngữ pháp N3–N1 · Ví dụ
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer transition"
              title="Đóng từ điển"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSearch(query, tab);
            }}
            className="flex items-center gap-1.5"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập Kanji, Hiragana, Romaji hoặc tiếng Việt..."
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-[#0b1215] text-slate-900 dark:text-white text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#27c4b5]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#27c4b5] hover:bg-[#1fb3a4] disabled:opacity-50 text-[#003838] font-extrabold text-xs sm:text-sm cursor-pointer transition shrink-0"
            >
              Tra
            </button>
          </form>

          {/* 4 Mazii-style Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#003838]">
            {(
              [
                { key: "word", label: "Từ vựng", icon: Languages },
                { key: "kanji", label: "Hán tự", icon: Sparkles },
                { key: "grammar", label: "Ngữ pháp", icon: BookOpen },
                { key: "example", label: "Ví dụ", icon: FileText },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleTabChange(t.key)}
                  className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#27c4b5] text-[#003838]"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 hidden xs:inline sm:inline" />
                  <span>{t.label}</span>
                  {t.key === "grammar" && matchedGrammar.length > 0 && (
                    <span className="ml-0.5 px-1 rounded-full bg-black/15 text-[10px]">
                      {matchedGrammar.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Quick Kanji Han-Viet Pills */}
          {kanjiChars.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                Hán tự:
              </span>
              {kanjiChars.map((kc) => (
                <button
                  key={kc.kanji}
                  type="button"
                  onClick={() => {
                    setQuery(kc.kanji);
                    setTab("kanji");
                    void runSearch(kc.kanji, "kanji");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 hover:border-[#27c4b5] text-xs cursor-pointer transition"
                  title={`Tra chi tiết Hán tự ${kc.kanji}`}
                >
                  <span className="font-jp font-bold text-sm text-[#004646] dark:text-[#27c4b5]">
                    {kc.kanji}
                  </span>
                  {kc.hanViet && (
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                      {kc.hanViet}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Empty state with History */}
          {!submittedQuery && !loading && (
            <div className="space-y-4 py-4">
              <div className="text-center space-y-1.5">
                <div className="text-3xl">📖</div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  Nhập từ cần tra cứu (Nhật–Việt, Việt–Nhật, Hán tự)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mẹo: Bạn cũng có thể chạm bất kỳ chữ Kanji nào trong bài học rồi bấm &ldquo;Tra từ&rdquo;.
                </p>
              </div>
              {history.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Tra gần đây
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setHistory([]);
                        localStorage.removeItem(HISTORY_KEY);
                      }}
                      className="text-[11px] hover:underline cursor-pointer"
                    >
                      Xóa lịch sử
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {history.map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => {
                          setQuery(h);
                          void runSearch(h, tab);
                        }}
                        className="px-2.5 py-1 rounded-full bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 hover:border-[#27c4b5] text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer transition"
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#27c4b5]" />
              <span className="text-xs font-semibold">Đang tra từ điển...</span>
            </div>
          )}

          {/* Error */}
          {error && !loading && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* TAB 1: WORD */}
          {!loading && tab === "word" && submittedQuery && (
            <div className="space-y-3">
              {words.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Không tìm thấy từ &ldquo;{submittedQuery}&rdquo;.
                  </p>
                  <a
                    href={`https://mazii.net/vi-VN/search/word/javi/${encodeURIComponent(submittedQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#004646] dark:text-[#27c4b5] underline"
                  >
                    Mở trên Mazii.net <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <>
                  {words.map((w, idx) => (
                    <div
                      key={`${w.word}-${idx}`}
                      className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 space-y-2.5 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-jp text-2xl font-extrabold text-[#004646] dark:text-[#27c4b5]">
                            {w.word}
                          </span>
                          {w.phonetic && w.phonetic !== w.word && (
                            <span className="font-jp-sans text-sm font-semibold text-slate-600 dark:text-slate-300">
                              【{w.phonetic}】
                            </span>
                          )}
                          {w.hanViet && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 text-[11px] font-extrabold uppercase tracking-wide">
                              {w.hanViet}
                            </span>
                          )}
                        </div>
                        {w.jlpt && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${levelBadgeCls(w.jlpt)}`}>
                            {w.jlpt}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        {w.means.map((m, mi) => (
                          <div key={mi} className="space-y-1">
                            <div className="flex items-start gap-2 text-sm">
                              <span className="text-[#27c4b5] font-extrabold shrink-0">◆</span>
                              <div className="space-y-0.5">
                                {m.kind && (
                                  <span className="inline-block mr-1.5 px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                    {m.kind}
                                  </span>
                                )}
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {m.mean}
                                </span>
                              </div>
                            </div>
                            {m.examples && m.examples.length > 0 && (
                              <div className="ml-5 pl-2.5 border-l-2 border-[#27c4b5]/40 space-y-1">
                                {m.examples.map((ex, ei) => (
                                  <div key={ei} className="text-xs space-y-0.5">
                                    <p className="font-jp font-semibold text-slate-800 dark:text-slate-200">
                                      {ex.content}
                                    </p>
                                    {ex.mean && (
                                      <p className="text-slate-500 dark:text-slate-400">{ex.mean}</p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                    <span>Nguồn: {provider === "mazii" ? "Mazii Nhật–Việt" : provider === "jisho" ? "Jisho + Dịch Việt" : "Từ điển nội bộ"}</span>
                    <a
                      href={`https://mazii.net/vi-VN/search/word/javi/${encodeURIComponent(submittedQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#27c4b5] font-semibold"
                    >
                      Xem thêm trên Mazii <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 2: KANJI */}
          {!loading && tab === "kanji" && submittedQuery && (
            <div className="space-y-3">
              {kanjis.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  Không tìm thấy Hán tự cho &ldquo;{submittedQuery}&rdquo;. Hãy nhập chữ Kanji cụ thể.
                </div>
              ) : (
                kanjis.map((k, idx) => (
                  <div
                    key={`${k.kanji}-${idx}`}
                    className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 space-y-3 shadow-2xs"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#004646] text-[#27c4b5] flex items-center justify-center font-jp text-4xl font-extrabold shrink-0 shadow-xs">
                        {k.kanji}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {k.hanViet && (
                            <span className="text-base font-extrabold text-amber-700 dark:text-amber-300 uppercase">
                              {k.hanViet}
                            </span>
                          )}
                          {k.level && (
                            <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 text-[10px] font-extrabold">
                              JLPT {k.level}
                            </span>
                          )}
                          {k.strokeCount && (
                            <span className="text-[11px] font-semibold text-slate-500">
                              {k.strokeCount} nét
                            </span>
                          )}
                        </div>
                        {k.on && (
                          <div className="text-xs">
                            <span className="font-bold text-slate-500">Âm On: </span>
                            <span className="font-jp font-semibold text-slate-800 dark:text-slate-200">{k.on}</span>
                          </div>
                        )}
                        {k.kun && (
                          <div className="text-xs">
                            <span className="font-bold text-slate-500">Âm Kun: </span>
                            <span className="font-jp font-semibold text-slate-800 dark:text-slate-200">{k.kun}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {k.components && k.components.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="font-bold text-slate-500">Bộ thành phần:</span>
                        {k.components.map((c, ci) => (
                          <span
                            key={ci}
                            className="px-2 py-0.5 rounded-md bg-[#f7f4ed] dark:bg-slate-800 font-jp font-semibold text-slate-700 dark:text-slate-200"
                          >
                            {c.w} {c.h ? `(${c.h})` : ""}
                          </span>
                        ))}
                      </div>
                    )}

                    {k.detail && (
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line bg-[#f8fbfa] dark:bg-[#0b1215] p-3 rounded-xl border border-[#d9e3e4] dark:border-slate-800">
                        {k.detail.replace(/##/g, "\n• ")}
                      </p>
                    )}

                    {k.examples && k.examples.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-extrabold uppercase text-slate-500">
                          Từ ghép tiêu biểu
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {k.examples.map((ex, ei) => (
                            <button
                              key={ei}
                              type="button"
                              onClick={() => {
                                setQuery(ex.w);
                                setTab("word");
                                void runSearch(ex.w, "word");
                              }}
                              className="text-left p-2 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] hover:ring-1 hover:ring-[#27c4b5] transition cursor-pointer"
                            >
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-jp font-bold text-sm text-[#004646] dark:text-[#27c4b5]">
                                  {ex.w}
                                </span>
                                {ex.p && (
                                  <span className="font-jp-sans text-[11px] text-slate-500">
                                    {ex.p}
                                  </span>
                                )}
                              </div>
                              {ex.m && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                                  {ex.m}
                                </p>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: GRAMMAR (N3–N2–N1 local instant search) */}
          {tab === "grammar" && (
            <div className="space-y-2.5">
              {matchedGrammar.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  Không tìm thấy mẫu ngữ pháp khớp &ldquo;{query || submittedQuery}&rdquo; trong kho N3–N2–N1.
                </div>
              ) : (
                matchedGrammar.map((g) => {
                  const lv = (g.level || "N1") as "N1" | "N2" | "N3";
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onSelectGrammar?.(g.id, lv);
                        onClose();
                      }}
                      className="w-full text-left rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-3.5 space-y-1 transition cursor-pointer shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-jp font-extrabold text-base text-[#004646] dark:text-[#27c4b5]">
                          {g.pattern}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${levelBadgeCls(lv)}`}>
                          {lv} · Nhóm {g.group_id}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {g.meaning}
                      </p>
                      {g.structure && (
                        <p className="text-[11px] font-jp-sans text-slate-500 dark:text-slate-400 truncate">
                          {g.structure.split("\n")[0]}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 4: EXAMPLES */}
          {!loading && tab === "example" && submittedQuery && (
            <div className="space-y-2.5">
              {examples.length === 0 ? (
                <div className="text-center py-8 text-sm text-slate-500">
                  Chưa có câu ví dụ cho &ldquo;{submittedQuery}&rdquo;.
                </div>
              ) : (
                examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-3.5 space-y-1 shadow-2xs"
                  >
                    <p className="font-jp text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      {ex.content}
                    </p>
                    {ex.transcription && (
                      <p className="font-jp-sans text-xs text-slate-400">{ex.transcription}</p>
                    )}
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {ex.mean}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
