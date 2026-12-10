"use client";

import React, { useState } from "react";
import { Volume2, X } from "lucide-react";
import type { RubyToken } from "@/lib/types";
import { speakJapaneseTTS } from "@/lib/tts";

interface RubyTextProps {
  text: string;
  ruby?: RubyToken[];
  className?: string;
}

/**
 * Clean tap-to-reveal Kanji helper:
 * - No clutter or extra toggle buttons.
 * - Kanji words have a subtle dotted underline.
 * - Tapping any Kanji word reveals its Furigana reading, Hán Việt, and audio button.
 */
export default function RubyText({ text, ruby, className = "" }: RubyTextProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  if (!ruby || ruby.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const activeTok = selectedIdx !== null ? ruby[selectedIdx] : null;

  return (
    <div className="space-y-1.5">
      <div className={`${className} leading-relaxed`}>
        {ruby.map((tok, i) => {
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
      </div>

      {activeTok && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-xl bg-[#004646] text-white text-xs shadow-xs border border-[#27c4b5]/40"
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
            onClick={() =>
              speakJapaneseTTS(activeTok.t, `ruby-tok-${activeTok.t}`, 0.9)
            }
            className="p-1 rounded-full bg-[#003838] hover:bg-white/15 cursor-pointer"
            title="Nghe phát âm từ này"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#27c4b5]" />
          </button>
          <button
            onClick={() => setSelectedIdx(null)}
            className="p-0.5 rounded-full hover:bg-white/15 cursor-pointer"
            title="Đóng"
          >
            <X className="w-3.5 h-3.5 text-white/80" />
          </button>
        </div>
      )}
    </div>
  );
}
