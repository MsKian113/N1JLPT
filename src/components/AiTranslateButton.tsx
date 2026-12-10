"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";

interface AiTranslateButtonProps {
  text: string;
  context?: string;
  label?: string;
  compact?: boolean;
}

interface CachedTranslation {
  translation: string;
  note?: string;
  provider?: string;
}

const LS_KEY = "jlpt_ai_tr_v1";

function readLocalCache(key: string): CachedTranslation | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, CachedTranslation>;
    return map[key] || null;
  } catch {
    return null;
  }
}

function writeLocalCache(key: string, val: CachedTranslation) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, CachedTranslation>) : {};
    map[key] = val;
    // Cap local cache size to 300 entries
    const keys = Object.keys(map);
    if (keys.length > 300) {
      delete map[keys[0]];
    }
    window.localStorage.setItem(LS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

export default function AiTranslateButton({
  text,
  context,
  label = "AI Dịch",
  compact = false,
}: AiTranslateButtonProps) {
  const cacheKey = text.trim().slice(0, 120);
  const [result, setResult] = useState<CachedTranslation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    setLoading(false);
    setResult(readLocalCache(cacheKey));
  }, [cacheKey]);

  const handleTranslate = async (forceRefresh = false) => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, context, forceRefresh }),
      });
      const json = (await res.json()) as CachedTranslation & { error?: string };
      if (!res.ok || json.error) {
        setError(json.error || "Không thể dịch lúc này.");
      } else {
        const entry: CachedTranslation = {
          translation: json.translation,
          note: json.note,
          provider: json.provider,
        };
        setResult(entry);
        writeLocalCache(cacheKey, entry);
      }
    } catch {
      setError("Lỗi kết nối khi dịch.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    const badge = result.provider?.startsWith("openai:")
      ? "ChatGPT"
      : result.provider?.startsWith("gemini")
        ? "Gemini AI"
        : result.provider === "vercel-ai-gateway"
          ? "AI Gateway"
          : "Dịch tự động";
    return (
      <div className="p-3.5 rounded-xl bg-[#eefaf8] dark:bg-[#0d2424] border border-[#b9ebe4] dark:border-[#184848] space-y-1.5 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-[#004646] dark:text-[#27c4b5] uppercase tracking-wider inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Bản dịch ({badge})
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleTranslate(true)}
              disabled={loading}
              className="text-[11px] font-semibold text-[#004646] dark:text-[#27c4b5] hover:underline cursor-pointer disabled:opacity-50"
            >
              {loading ? "Đang dịch..." : "Dịch lại"}
            </button>
            <button
              onClick={() => setResult(null)}
              className="text-[11px] text-[#667279] hover:underline cursor-pointer"
            >
              Ẩn
            </button>
          </div>
        </div>
        <div className="whitespace-pre-line leading-relaxed text-slate-800 dark:text-slate-200">
          {result.translation}
        </div>
        {result.note && (
          <div className="text-xs text-[#004646] dark:text-[#27c4b5] pt-1 border-t border-[#b9ebe4]/60 dark:border-[#184848] whitespace-pre-line">
            💡 {result.note}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        onClick={() => handleTranslate(false)}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 rounded-xl font-bold bg-[#eefaf8] dark:bg-[#0d2424] text-[#004646] dark:text-[#27c4b5] border border-[#27c4b5]/60 hover:bg-[#d8f5f0] dark:hover:bg-[#133636] disabled:opacity-50 cursor-pointer transition ${
          compact ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-xs"
        }`}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Sparkles className="w-3.5 h-3.5" />
        )}
        {loading ? "Đang dịch..." : label}
      </button>
      {error && <span className="text-[11px] text-[#ed3838]">{error}</span>}
    </div>
  );
}
