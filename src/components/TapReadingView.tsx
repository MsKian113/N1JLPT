"use client";

import React, { useMemo, useState } from "react";
import { Eye, EyeOff, Square, Volume2, X } from "lucide-react";
import type { TapReadingPassage, TapReadingSegment } from "@/lib/types";
import { useJapaneseTTS } from "@/lib/tts";

interface Props {
  passages: TapReadingPassage[];
}

export default function TapReadingView({ passages }: Props) {
  const { speakingKey, speakOrStop, stop } = useJapaneseTTS();
  const [levelFilter, setLevelFilter] = useState<string>("ALL");
  const [selectedId, setSelectedId] = useState<number>(passages[0]?.id ?? 0);
  const [activeSegKey, setActiveSegKey] = useState<string | null>(null);
  const [activeSeg, setActiveSeg] = useState<TapReadingSegment | null>(null);
  const [showFullTranslation, setShowFullTranslation] = useState(false);

  const filtered = useMemo(() => {
    if (levelFilter === "ALL") return passages;
    return passages.filter((p) => p.level === levelFilter);
  }, [passages, levelFilter]);

  const current = useMemo(() => {
    return filtered.find((p) => p.id === selectedId) || filtered[0];
  }, [filtered, selectedId]);

  const levels = useMemo(() => {
    const s = new Set(passages.map((p) => p.level));
    return ["ALL", ...["N1", "N2", "N3", "N4"].filter((l) => s.has(l as TapReadingPassage["level"]))];
  }, [passages]);

  if (!current) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-[#667279]">
        Chưa có bài đọc dịch nào.
      </div>
    );
  }

  const fullJpText = current.paragraphs
    .map((para) => para.map((seg) => seg.text).join(""))
    .join("。");

  return (
    <div className="space-y-4 pb-28">
      {/* Level & Article Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#111c20] p-3 rounded-2xl border border-[#d9e3e4] dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          {levels.map((lv) => {
            const cnt =
              lv === "ALL" ? passages.length : passages.filter((p) => p.level === lv).length;
            return (
              <button
                key={lv}
                onClick={() => {
                  stop();
                  setLevelFilter(lv);
                  const nextList =
                    lv === "ALL" ? passages : passages.filter((p) => p.level === lv);
                  if (nextList[0]) setSelectedId(nextList[0].id);
                  setActiveSeg(null);
                  setActiveSegKey(null);
                  setShowFullTranslation(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
                  levelFilter === lv
                    ? "bg-[#004646] text-white"
                    : "bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 text-[#667279]"
                }`}
              >
                {lv === "ALL" ? `Tất cả (${cnt})` : `${lv} (${cnt})`}
              </button>
            );
          })}
        </div>

        <select
          value={current.id}
          onChange={(e) => {
            stop();
            setSelectedId(Number(e.target.value));
            setActiveSeg(null);
            setActiveSegKey(null);
            setShowFullTranslation(false);
          }}
          className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 max-w-xs"
        >
          {filtered.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {/* Article Card */}
      <article className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#d9e3e4] dark:border-slate-800">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#004646] text-[#27c4b5]">
              {current.level} · Chạm cụm gạch chân để xem nghĩa
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-[#004646] dark:text-white">
              {current.title}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => speakOrStop(fullJpText, `tap-full-${current.id}`, 0.92)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                speakingKey === `tap-full-${current.id}`
                  ? "bg-[#ed3838] text-white border-[#ed3838]"
                  : "border-[#d9e3e4] dark:border-slate-700 hover:bg-[#e6f0f2] dark:hover:bg-slate-800"
              }`}
            >
              {speakingKey === `tap-full-${current.id}` ? (
                <>
                  <Square className="w-3 h-3 fill-current" /> Dừng
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#004646] dark:text-[#27c4b5]" /> Nghe cả bài
                </>
              )}
            </button>
            <button
              onClick={() => setShowFullTranslation((s) => !s)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] cursor-pointer"
            >
              {showFullTranslation ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Ẩn dịch
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Dịch toàn bài
                </>
              )}
            </button>
          </div>
        </div>

        {/* Japanese Passage with Underlined Tap-to-Translate Segments */}
        <div className="space-y-4 font-jp text-[18px] sm:text-[20px] leading-[2.15] text-slate-900 dark:text-slate-100 select-text">
          {current.paragraphs.map((para, pIdx) => (
            <p key={pIdx}>
              {para.map((seg, sIdx) => {
                const key = `${pIdx}-${sIdx}`;
                if (!seg.meaning) {
                  return <span key={key}>{seg.text}</span>;
                }
                const isSelected = activeSegKey === key;
                return (
                  <span
                    key={key}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      if (isSelected) {
                        setActiveSegKey(null);
                        setActiveSeg(null);
                      } else {
                        setActiveSegKey(key);
                        setActiveSeg(seg);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveSegKey(key);
                        setActiveSeg(seg);
                      }
                    }}
                    className={`cursor-pointer rounded px-0.5 transition border-b-2 ${
                      isSelected
                        ? "bg-[#e6f7f5] dark:bg-[#0d3b37] border-[#27c4b5] text-[#004646] dark:text-[#7ee2d7]"
                        : "border-[#ed3838]/75 hover:bg-[#ffebeb] dark:hover:bg-[#3a1618]"
                    }`}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </p>
          ))}
        </div>

        {/* Glossary Notes (注) */}
        {current.glossary && current.glossary.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#f7f4ed] dark:bg-[#18262b] border border-[#e3dec9] dark:border-slate-700 space-y-1 text-xs">
            <div className="font-bold text-[#004646] dark:text-[#27c4b5] mb-1">Chú thích trong bài</div>
            {current.glossary.map((line, i) => (
              <div key={i} className="font-jp-sans text-slate-700 dark:text-slate-300">
                {line}
              </div>
            ))}
          </div>
        )}

        {/* Full Reference Translation (Toggleable) */}
        {showFullTranslation && (
          <div className="p-4 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 space-y-2 text-sm">
            <div className="text-xs font-extrabold uppercase tracking-wide text-[#004646] dark:text-[#27c4b5]">
              Bản dịch tham khảo
            </div>
            <p className="whitespace-pre-line leading-7 text-slate-700 dark:text-slate-300">
              {current.fullTranslation}
            </p>
          </div>
        )}

        {/* Takeaway Box */}
        {current.takeaway && (
          <div className="px-4 py-3 rounded-xl border-l-4 border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-xs leading-relaxed">
            <strong className="text-[#ed3838] dark:text-[#ff8585]">★ Bài học rút ra: </strong>
            <span className="text-slate-900 dark:text-slate-100">{current.takeaway}</span>
          </div>
        )}
      </article>

      {/* Fixed Bottom Meaning Popup Bar when a segment is tapped */}
      {activeSeg && (
        <div className="fixed bottom-3 left-3 right-3 z-50 max-w-2xl mx-auto">
          <div className="rounded-2xl bg-[#004646] text-white shadow-xl border border-[#27c4b5]/40 p-4 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-jp text-base sm:text-lg font-bold text-[#27c4b5] leading-snug">
                  {activeSeg.text}
                </div>
                {activeSeg.reading && (
                  <div className="font-jp-sans text-xs text-white/75">{activeSeg.reading}</div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => speakOrStop(activeSeg.text, "tap-seg", 0.92)}
                  className="p-1.5 rounded-full bg-[#003838] hover:bg-white/15 transition cursor-pointer"
                  title={speakingKey === "tap-seg" ? "Dừng" : "Nghe cụm này"}
                >
                  {speakingKey === "tap-seg" ? (
                    <Square className="w-3.5 h-3.5 text-[#ff8585] fill-current" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#27c4b5]" />
                  )}
                </button>
                <button
                  onClick={() => {
                    setActiveSeg(null);
                    setActiveSegKey(null);
                  }}
                  className="p-1.5 rounded-full bg-[#003838] hover:bg-white/15 transition cursor-pointer"
                  title="Đóng"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
            <div className="text-sm sm:text-base font-bold text-white leading-snug">
              → {activeSeg.meaning}
            </div>
            {activeSeg.note && (
              <div className="text-xs text-amber-200 pt-0.5">{activeSeg.note}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
