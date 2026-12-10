import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import type { DokkaiPassage } from "@/lib/types";

// Prerendered statically on Vercel CDN for instant (<50ms) load and 0 Function CPU
export const dynamic = "force-static";

function readDokkai(filename: string): DokkaiPassage[] {
  const filePath = path.join(process.cwd(), "data", filename);
  return JSON.parse(fs.readFileSync(filePath, "utf-8")) as DokkaiPassage[];
}

export async function GET() {
  const n1TongHop = readDokkai("dokkai_n1_tonghop.json");
  const n1Tettei = readDokkai("dokkai_n1_tettei.json");
  const n2Shinkanzen = readDokkai("dokkai_n2.json");

  return NextResponse.json({
    passages: [...n1TongHop, ...n1Tettei, ...n2Shinkanzen],
  });
}
