import { NextResponse } from "next/server";
import { getSql, hasDatabaseUrl } from "@/lib/db";

export async function GET() {
  if (!hasDatabaseUrl()) {
    return NextResponse.json({
      ok: true,
      storageMode: "json_fallback",
      message: "Chưa cấu hình DATABASE_URL — đang dùng dữ liệu từ thư mục data/*.json và localStorage.",
    });
  }

  try {
    const sql = getSql()!;
    const rows = await sql`SELECT NOW() AS server_time`;
    return NextResponse.json({
      ok: true,
      storageMode: "neon",
      serverTime: rows[0]?.server_time ?? null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    return NextResponse.json(
      { ok: false, storageMode: "json_fallback", error: message },
      { status: 500 }
    );
  }
}
