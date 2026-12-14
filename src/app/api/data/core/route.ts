import { NextResponse } from "next/server";
import { hasDatabaseUrl } from "@/lib/db";
import { loadFallbackData } from "@/lib/fallback-data";

export const dynamic = "force-static";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
};

/**
 * Trả nhẹ chỉ danh sách Ngữ pháp N3/N2/N1 (~110KB gzipped) để trang Tổng quan & Học ngữ pháp mở tức thì.
 */
export async function GET() {
  const base = loadFallbackData();
  return NextResponse.json(
    {
      storageMode: hasDatabaseUrl() ? "neon" : "json_fallback",
      grammarPoints: base.grammarPoints,
    },
    { headers: CACHE_HEADERS }
  );
}
