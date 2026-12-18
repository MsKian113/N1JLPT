"use client";

import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { RubyToken } from "@/lib/types";
import { autoTokenizeKanji, useKanjiDict } from "@/lib/kanji-dict";
import { findGrammarHighlightRanges } from "@/lib/highlight-grammar";
import { openMaziiDict } from "./MaziiDictModal";

interface RubyTextProps {
  text: string;
  ruby?: RubyToken[];
  disabled?: boolean;
  className?: string;
  highlightPattern?: string;
  inline?: boolean;
}

const HIGHLIGHT_CLS =
  "font-extrabold text-[#004646] dark:text-[#27c4b5] bg-[#ccfbf1]/80 dark:bg-teal-500/25 px-0.5 rounded-xs";

function renderPlainWithHighlights(
  segment: string,
  segStart: number,
  ranges: Array<[number, number]>,
  keyPrefix: string
): React.ReactNode {
  if (ranges.length === 0) return segment;
  const segEnd = segStart + segment.length;
  const nodes: React.ReactNode[] = [];
  let cursor = segStart;

  for (const [hs, he] of ranges) {
    if (he <= cursor || hs >= segEnd) continue;
    const overlapStart = Math.max(cursor, hs);
    const overlapEnd = Math.min(segEnd, he);
    if (overlapStart > cursor) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-p-${cursor}`}>
          {segment.slice(cursor - segStart, overlapStart - segStart)}
        </React.Fragment>
      );
    }
    nodes.push(
      <strong key={`${keyPrefix}-h-${overlapStart}`} className={HIGHLIGHT_CLS}>
        {segment.slice(overlapStart - segStart, overlapEnd - segStart)}
      </strong>
    );
    cursor = overlapEnd;
  }

  if (cursor < segEnd) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-e-${cursor}`}>
        {segment.slice(cursor - segStart)}
      </React.Fragment>
    );
  }
  return nodes.length > 0 ? nodes : segment;
}

/**
 * Universal tap-to-reveal Kanji helper across the entire app:
 * - Uses pre-computed `ruby` tokens when provided, or auto-tokenizes ANY Japanese text
 *   using the global Kanji Furigana + Hán Việt dictionary.
 * - Kanji words have a subtle dotted underline; tapping any Kanji word reveals its
 *   Furigana reading and Hán Việt.
 * - Optionally bolds/highlights `highlightPattern` inside the sentence.
 */
export default function RubyText({
  text,
  ruby,
  disabled = false,
  className = "",
  highlightPattern,
  inline = false,
}: RubyTextProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const dict = useKanjiDict();

  const tokens = useMemo(() => {
    if (disabled) return null;
    if (ruby && ruby.length > 0) return ruby;
    if (!dict) return null;
    return autoTokenizeKanji(text, dict);
  }, [text, ruby, dict, disabled]);

  const fullText = useMemo(
    () => (tokens && tokens.length > 0 ? tokens.map((t) => t.t).join("") : text),
    [tokens, text]
  );

  const highlightRanges = useMemo(
    () => findGrammarHighlightRanges(fullText, highlightPattern),
    [fullText, highlightPattern]
  );

  if (!tokens || tokens.length === 0) {
    return (
      <span className={`${className} leading-relaxed`}>
        {renderPlainWithHighlights(text, 0, highlightRanges, "raw")}
      </span>
    );
  }

  const activeTok = selectedIdx !== null ? tokens[selectedIdx] : null;
  let offset = 0;

  return (
    <span className={inline ? "inline" : "inline-block w-full"}>
      <span className={`${className} leading-relaxed`}>
        {tokens.map((tok, i) => {
          const tokStart = offset;
          const tokEnd = offset + tok.t.length;
          offset = tokEnd;

          const hasInfo = Boolean(tok.r || tok.hv);
          if (!hasInfo) {
            return (
              <React.Fragment key={i}>
                {renderPlainWithHighlights(tok.t, tokStart, highlightRanges, `t${i}`)}
              </React.Fragment>
            );
          }

          const isSelected = selectedIdx === i;
          const isHighlighted = highlightRanges.some(
            ([hs, he]) => Math.max(tokStart, hs) < Math.min(tokEnd, he)
          );

          return (
            <span
              key={i}
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIdx(isSelected ? null : i);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedIdx(isSelected ? null : i);
                }
              }}
              className={`cursor-pointer rounded-xs px-[1px] transition ${
                isSelected
                  ? "bg-[#004646] text-[#27c4b5] border-b-2 border-[#27c4b5] font-extrabold"
                  : isHighlighted
                  ? `${HIGHLIGHT_CLS} border-b border-dotted border-[#0f766e] dark:border-[#27c4b5]`
                  : "border-b border-dotted border-[#27c4b5] hover:bg-[#27c4b5]/15"
              }`}
              title="Chạm để xem Furigana & Hán Việt"
            >
              {tok.t}
            </span>
          );
        })}
      </span>

      {activeTok && (
        <span
          onClick={(e) => e.stopPropagation()}
          className="mt-1.5 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-[#004646] text-white text-xs shadow-xs border border-[#27c4b5]/40 font-sans font-normal"
        >
          <span className="font-jp font-bold text-sm text-[#27c4b5]">{activeTok.t}</span>
          {activeTok.r && (
            <span className="font-jp-sans font-semibold text-white">
              {activeTok.r}
            </span>
          )}
          {activeTok.hv && (
            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-200 font-bold text-[11px] tracking-wide">
              {activeTok.hv}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openMaziiDict(activeTok.t);
            }}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#27c4b5] text-[#003838] font-extrabold text-[11px] hover:bg-[#1fb3a4] cursor-pointer transition"
            title="Tra từ này trong từ điển Nhật–Việt"
          >
            <Search className="w-3 h-3" />
            Tra từ
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIdx(null);
            }}
            className="p-0.5 rounded-full hover:bg-white/15 cursor-pointer"
            title="Đóng"
          >
            <X className="w-3.5 h-3.5 text-white/80" />
          </button>
        </span>
      )}
    </span>
  );
}
