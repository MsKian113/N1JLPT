import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/lib/db";
import { loadFallbackData } from "@/lib/fallback-data";
import type { AppDataPayload } from "@/lib/types";

export const dynamic = "force-static";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
};

/**
 * Trả toàn bộ bộ đề N1 trực tiếp từ data/*.json (không chờ Neon DB -> tốc độ < 20ms).
 * Tiến độ học (user_progress, study_logs) được đồng bộ nền qua /api/progress trên Neon PostgreSQL.
 */
export async function GET() {
  const base = loadFallbackData();
  const payload: AppDataPayload = {
    storageMode: hasDatabaseUrl() ? "neon" : "json_fallback",
    starQuestions: base.starQuestions,
    grammarPoints: base.grammarPoints,
    grammarQuiz: base.grammarQuiz,
    readingPassages: base.readingPassages,
    tapReadings: base.tapReadings,
    vocabQuiz: base.vocabQuiz,
    mimikaraDrills: base.mimikaraDrills,
  };
  return NextResponse.json(payload, { headers: CACHE_HEADERS });
}
