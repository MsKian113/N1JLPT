import { NextResponse } from "next/server";
import { loadFallbackData } from "@/lib/fallback-data";

export const dynamic = "force-static";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
};

/**
 * Trả bộ đề Luyện tập (Star, Vocab, Grammar Quiz, Reading, Tap Reading) — tải nền sau khi Tổng quan đã hiện.
 */
export async function GET() {
  const base = loadFallbackData();
  return NextResponse.json(
    {
      starQuestions: base.starQuestions,
      grammarQuiz: base.grammarQuiz,
      readingPassages: base.readingPassages,
      tapReadings: base.tapReadings,
      vocabQuiz: base.vocabQuiz,
      mimikaraDrills: base.mimikaraDrills,
    },
    { headers: CACHE_HEADERS }
  );
}
