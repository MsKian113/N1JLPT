"use client";

import { useEffect, useState } from "react";
import type { RubyToken } from "./types";

// Maps Kanji word -> [furigana, han_viet]
export type KanjiWordDict = Record<string, [string, string]>;

let globalDict: KanjiWordDict | null = null;
let fetchPromise: Promise<KanjiWordDict> | null = null;
const subscribers = new Set<(d: KanjiWordDict) => void>();

function loadKanjiDict(): Promise<KanjiWordDict> {
  if (globalDict) return Promise.resolve(globalDict);
  if (!fetchPromise) {
    fetchPromise = fetch("/api/kanji-dict?v=20260414")
      .then((res) => (res.ok ? res.json() : {}))
      .then((data: KanjiWordDict) => {
        globalDict = data || {};
        for (const fn of subscribers) fn(globalDict);
        return globalDict;
      })
      .catch(() => {
        globalDict = {};
        return globalDict;
      });
  }
  return fetchPromise;
}

export function useKanjiDict(): KanjiWordDict | null {
  const [dict, setDict] = useState<KanjiWordDict | null>(globalDict);

  useEffect(() => {
    if (globalDict) {
      setDict(globalDict);
      return;
    }
    subscribers.add(setDict);
    void loadKanjiDict();
    return () => {
      subscribers.delete(setDict);
    };
  }, []);

  return dict;
}

const KANJI_CHAR_RE = /[\u4e00-\u9fff々]/;

/**
 * Fast greedy longest-match tokenizer (<0.1ms/sentence) converting any Japanese text
 * into RubyTokens using the global Kanji word dictionary.
 */
export function autoTokenizeKanji(text: string, dict: KanjiWordDict | null): RubyToken[] {
  if (!text || !dict) return [{ t: text }];

  const tokens: RubyToken[] = [];
  let i = 0;
  const n = text.length;
  let plainBuf = "";

  const flushPlain = () => {
    if (plainBuf) {
      tokens.push({ t: plainBuf });
      plainBuf = "";
    }
  };

  while (i < n) {
    const ch = text[i];
    if (KANJI_CHAR_RE.test(ch)) {
      let matched = false;
      const maxLen = Math.min(8, n - i);
      for (let len = maxLen; len >= 1; len--) {
        const sub = text.slice(i, i + len);
        const entry = dict[sub];
        if (entry && (entry[0] || entry[1])) {
          flushPlain();
          tokens.push({
            t: sub,
            r: entry[0] || undefined,
            hv: entry[1] || undefined,
          });
          i += len;
          matched = true;
          break;
        }
      }
      if (!matched) {
        plainBuf += ch;
        i += 1;
      }
    } else {
      plainBuf += ch;
      i += 1;
    }
  }
  flushPlain();
  return tokens;
}
