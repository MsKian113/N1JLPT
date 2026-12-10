"use client";

import React, { useMemo, useState } from "react";
import { X } from "lucide-react";
import type { RubyToken } from "@/lib/types";
import { autoTokenizeKanji, useKanjiDict } from "@/lib/kanji-dict";

interface RubyTextProps {
  text: string;
  ruby?: RubyToken[];
  disabled?: boolean;
  className?: string;
}

/**
 * Universal tap-to-reveal Kanji helper across the entire app:
 * - Uses pre-computed `ruby` tokens when provided, or auto-tokenizes ANY Japanese text
 *   using the global 11,085-word Furigana + Hán Việt dictionary.
 * - Kanji words have a subtle dotted underline; tapping any Kanji word reveals its
 *   Furigana reading and Hán Việt.
 */
export default function RubyText({
  text,
  ruby,
  disabled = false,
  className = "",
}: RubyTextProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const dict = useKanjiDict();

  const tokens = useMemo(() => {
    if (disabled) return null;
    if (ruby && ruby.length > 0) return ruby;
    if (!dict) return null;
    return autoTokenizeKanji(text, dict);
  }, [text, ruby, dict, disabled]);

  if (!tokens || tokens.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const activeTok = selectedIdx !== null ? tokens[selectedIdx] : null;

  return (
    <span className="inline-block w-full">
      <span className={`${className} leading-relaxed`}>
        {tokens.map((tok, i) => {
          const hasInfo = Boolean(tok.r || tok.hv);
          if (!hasInfo) {
            return <React.Fragment key={i}>{tok.t}</React.Fragment>;
          }
          const isSelected = selectedIdx === i;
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
                  ? "bg-[#004646] text-[#27c4b5] border-b-2 border-[#27c4b5]"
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
            onClick={() => setSelectedIdx(null)}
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
