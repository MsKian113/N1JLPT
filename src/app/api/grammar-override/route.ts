import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

let overrideTableReady = false;

async function ensureOverrideTable() {
  if (overrideTableReady) return;
  const sql = getSql();
  if (!sql) return;
  await sql`
    CREATE TABLE IF NOT EXISTS grammar_overrides (
      grammar_id INT PRIMARY KEY,
      pattern TEXT,
      meaning TEXT,
      core TEXT,
      structure TEXT,
      explanation TEXT,
      comparison TEXT,
      notes TEXT,
      examples_json JSONB,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  overrideTableReady = true;
}

export async function GET() {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ storageMode: "json_fallback", overrides: [] });
  }
  try {
    await ensureOverrideTable();
    const rows = await sql`
      SELECT grammar_id, pattern, meaning, core, structure, explanation,
             comparison, notes, examples_json, updated_at
      FROM grammar_overrides
      ORDER BY grammar_id ASC
    `;
    return NextResponse.json(
      { storageMode: "neon", overrides: rows },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ storageMode: "json_fallback", overrides: [], error: message });
  }
}

export async function POST(req: NextRequest) {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ ok: true, storageMode: "json_fallback" });
  }
  try {
    await ensureOverrideTable();
    const body = await req.json();
    const grammarId = Number(body.grammar_id);
    if (!Number.isInteger(grammarId) || grammarId <= 0) {
      return NextResponse.json({ ok: false, error: "Invalid grammar_id" }, { status: 400 });
    }

    const pattern = typeof body.pattern === "string" ? body.pattern.trim().slice(0, 300) : null;
    const meaning = typeof body.meaning === "string" ? body.meaning.trim().slice(0, 1000) : null;
    const core = typeof body.core === "string" ? body.core.trim().slice(0, 1000) : null;
    const structure = typeof body.structure === "string" ? body.structure.trim().slice(0, 1000) : null;
    const explanation =
      typeof body.explanation === "string" ? body.explanation.trim().slice(0, 4000) : null;
    const comparison =
      typeof body.comparison === "string" ? body.comparison.trim().slice(0, 4000) : null;
    const notes = typeof body.notes === "string" ? body.notes.trim().slice(0, 4000) : null;

    let examplesStr: string | null = null;
    if (Array.isArray(body.examples)) {
      const cleanEx = body.examples
        .filter((x: unknown) => x && typeof x === "object")
        .map((x: { jp?: unknown; vi?: unknown }) => ({
          jp: String(x.jp ?? "").trim().slice(0, 600),
          vi: String(x.vi ?? "").trim().slice(0, 600),
        }))
        .filter((x: { jp: string; vi: string }) => x.jp.length > 0);
      examplesStr = JSON.stringify(cleanEx);
    }

    await sql`
      INSERT INTO grammar_overrides (
        grammar_id, pattern, meaning, core, structure, explanation,
        comparison, notes, examples_json, updated_at
      )
      VALUES (
        ${grammarId}, ${pattern}, ${meaning}, ${core}, ${structure},
        ${explanation}, ${comparison}, ${notes}, ${examplesStr}::jsonb, NOW()
      )
      ON CONFLICT (grammar_id)
      DO UPDATE SET
        pattern = EXCLUDED.pattern,
        meaning = EXCLUDED.meaning,
        core = EXCLUDED.core,
        structure = EXCLUDED.structure,
        explanation = EXCLUDED.explanation,
        comparison = EXCLUDED.comparison,
        notes = EXCLUDED.notes,
        examples_json = EXCLUDED.examples_json,
        updated_at = NOW()
    `;

    return NextResponse.json({ ok: true, storageMode: "neon", grammar_id: grammarId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const sql = getSql();
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, error: "Invalid id" }, { status: 400 });
  }
  if (!sql) {
    return NextResponse.json({ ok: true, storageMode: "json_fallback" });
  }
  try {
    await ensureOverrideTable();
    await sql`DELETE FROM grammar_overrides WHERE grammar_id = ${id}`;
    return NextResponse.json({ ok: true, storageMode: "neon" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
