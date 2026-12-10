"use client";

import React from "react";
import type { RubyToken } from "@/lib/types";

interface RubyTextProps {
  text: string;
  ruby?: RubyToken[];
  showFurigana?: boolean;
  showHanViet?: boolean;
  className?: string;
}

/**
 * Renders Japanese text with optional <ruby> Furigana above Kanji words
 * and an optional compact Hán Việt glossary chip strip underneath.
 */
export default function RubyText({
  text,
  ruby,
  showFurigana = true,
  showHanViet = false,
  className = "",
}: RubyTextProps) {
  if (!ruby || ruby.length === 0) {
    return <span className={className}>{text}</span>;
  }

  // Deduplicated Kanji -> Hán Việt list for the compact strip
  const hvItems: Array<{ t: string; r?: string; hv: string }> = [];
  if (showHanViet) {
    const seen = new Set<string>();
    for (const tok of ruby) {
      if (tok.hv && !seen.has(tok.t)) {
        seen.add(tok.t);
        hvItems.push({ t: tok.t, r: tok.r, hv: tok.hv });
      }
    }
  }

  return (
    <div className="space-y-1.5">
      <div className={`${className} leading-[2.15]`}>
        {ruby.map((tok, i) => {
          if (showFurigana && tok.r) {
            return (
              <ruby
                key={i}
                title={tok.hv ? `${tok.r} · ${tok.hv}` : tok.r}
                className="mx-[0.5px]"
              >
                {tok.t}
                <rt className="text-[10px] font-jp-sans font-normal text-[#004646] dark:text-[#27c4b5] select-none">
                  {tok.r}
                </rt>
              </ruby>
            );
          }
          if (tok.hv) {
            return (
              <span
                key={i}
                title={tok.r ? `${tok.r} · ${tok.hv}` : tok.hv}
              >
                {tok.t}
              </span>
            );
          }
          return <React.Fragment key={i}>{tok.t}</React.Fragment>;
        })}
      </div>

      {showHanViet && hvItems.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {hvItems.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-sans bg-[#f7f4ed] dark:bg-slate-800/90 border border-[#e3dec9] dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              <span className="font-jp font-bold text-[#004646] dark:text-[#27c4b5]">
                {item.t}
              </span>
              <span className="font-bold tracking-tight text-amber-800 dark:text-amber-300">
                {item.hv}
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
