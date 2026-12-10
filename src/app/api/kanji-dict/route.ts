import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

// Prerendered statically on Vercel CDN (~115KB gzipped, 0 Function CPU)
export const dynamic = "force-static";

export async function GET() {
  const filePath = path.join(process.cwd(), "data", "kanji_word_dict.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return new NextResponse(raw, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
