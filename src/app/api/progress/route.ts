import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

let progressTablesReady = false;

async function ensureProgressTables() {
  if (progressTablesReady) return;
  const sql = getSql();
  if (!sql) return;
  await sql`
    CREATE TABLE IF NOT EXISTS user_progress (
      user_key TEXT NOT NULL,
      item_type TEXT NOT NULL CHECK (item_type IN ('grammar_point', 'grammar_mcq', 'vocab_mcq', 'star_order')),
      item_id TEXT NOT NULL,
      box INT NOT NULL DEFAULT 0,
      attempts INT NOT NULL DEFAULT 0,
      correct_count INT NOT NULL DEFAULT 0,
      wrong_count INT NOT NULL DEFAULT 0,
      is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
      is_wrong BOOLEAN NOT NULL DEFAULT FALSE,
      next_review_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_key, item_type, item_id)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS study_logs (
      user_key TEXT NOT NULL,
      study_date DATE NOT NULL,
      total_answered INT NOT NULL DEFAULT 0,
      total_correct INT NOT NULL DEFAULT 0,
      PRIMARY KEY (user_key, study_date)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS user_app_state (
      user_key TEXT PRIMARY KEY,
      srs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      activity_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      strict_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    ALTER TABLE user_app_state
    ADD COLUMN IF NOT EXISTS strict_json JSONB NOT NULL DEFAULT '{}'::jsonb
  `;
  progressTablesReady = true;
}

export async function GET(req: NextRequest) {
  const userKey = req.nextUrl.searchParams.get("userKey")?.trim() || "default";
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({
      storageMode: "json_fallback",
      progress: [],
      logs: [],
      appState: null,
    });
  }

  try {
    await ensureProgressTables();
    const [progress, logs, stateRows] = await Promise.all([
      sql`
        SELECT item_type, item_id, box, attempts, correct_count, wrong_count,
               is_mastered, is_wrong, next_review_at
        FROM user_progress
        WHERE user_key = ${userKey}
      `,
      sql`
        SELECT study_date::text AS study_date, total_answered, total_correct
        FROM study_logs
        WHERE user_key = ${userKey}
        ORDER BY study_date DESC
        LIMIT 30
      `,
      sql`
        SELECT srs_json, activity_json, strict_json, updated_at
        FROM user_app_state
        WHERE user_key = ${userKey}
        LIMIT 1
      `,
    ]);
    const stateRow = stateRows[0] as
      | {
          srs_json?: Record<string, unknown>;
          activity_json?: Record<string, unknown>;
          strict_json?: Record<string, unknown>;
        }
      | undefined;
    return NextResponse.json({
      storageMode: "neon",
      progress,
      logs,
      appState: stateRow
        ? {
            srsMap: stateRow.srs_json || {},
            activity: stateRow.activity_json || null,
            strictState: stateRow.strict_json || null,
          }
        : null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({
      storageMode: "json_fallback",
      progress: [],
      logs: [],
      appState: null,
      error: message,
    });
  }
}

export async function POST(req: NextRequest) {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ ok: true, storageMode: "json_fallback" });
  }

  try {
    await ensureProgressTables();
    const body = await req.json();
    const userKey = String(body.userKey || "default").slice(0, 120);

    // Đồng bộ toàn bộ trạng thái Flashcard SRS + Cây học tập giữa điện thoại và máy tính
    if (body.action === "sync_state") {
      const hasSrs = body.srsMap && typeof body.srsMap === "object";
      const hasActivity = body.activity && typeof body.activity === "object";
      const hasStrict = body.strictState && typeof body.strictState === "object";
      if (!hasSrs && !hasActivity && !hasStrict) {
        return NextResponse.json({ ok: false, error: "Nothing to sync" }, { status: 400 });
      }
      const srsStr = hasSrs ? JSON.stringify(body.srsMap) : null;
      const actStr = hasActivity ? JSON.stringify(body.activity) : null;
      const strictStr = hasStrict ? JSON.stringify(body.strictState) : null;
      await sql`
        INSERT INTO user_app_state (user_key, srs_json, activity_json, strict_json, updated_at)
        VALUES (
          ${userKey},
          COALESCE(${srsStr}::jsonb, '{}'::jsonb),
          COALESCE(${actStr}::jsonb, '{}'::jsonb),
          COALESCE(${strictStr}::jsonb, '{}'::jsonb),
          NOW()
        )
        ON CONFLICT (user_key)
        DO UPDATE SET
          srs_json = CASE WHEN ${srsStr}::text IS NOT NULL THEN ${srsStr}::jsonb ELSE user_app_state.srs_json END,
          activity_json = CASE WHEN ${actStr}::text IS NOT NULL THEN ${actStr}::jsonb ELSE user_app_state.activity_json END,
          strict_json = CASE WHEN ${strictStr}::text IS NOT NULL THEN ${strictStr}::jsonb ELSE user_app_state.strict_json END,
          updated_at = NOW()
      `;
      return NextResponse.json({ ok: true, storageMode: "neon" });
    }

    const itemType = String(body.item_type || "");
    const itemId = String(body.item_id || "");
    const isCorrect = typeof body.is_correct === "boolean" ? body.is_correct : null;
    const isMastered = typeof body.is_mastered === "boolean" ? body.is_mastered : null;

    if (!["grammar_point", "grammar_mcq", "vocab_mcq", "star_order"].includes(itemType) || !itemId) {
      return NextResponse.json({ ok: false, error: "Invalid item_type or item_id" }, { status: 400 });
    }

    if (itemType === "grammar_point" && isMastered !== null) {
      await sql`
        INSERT INTO user_progress (user_key, item_type, item_id, is_mastered, updated_at)
        VALUES (${userKey}, ${itemType}, ${itemId}, ${isMastered}, NOW())
        ON CONFLICT (user_key, item_type, item_id)
        DO UPDATE SET is_mastered = EXCLUDED.is_mastered, updated_at = NOW()
      `;
    } else if (isCorrect !== null) {
      const boxDelta = isCorrect ? 1 : -1;
      const nextDays = isCorrect ? 3 : 1;
      await sql`
        INSERT INTO user_progress (
          user_key, item_type, item_id, box, attempts, correct_count, wrong_count,
          is_wrong, next_review_at, updated_at
        )
        VALUES (
          ${userKey}, ${itemType}, ${itemId},
          ${isCorrect ? 1 : 0}, 1,
          ${isCorrect ? 1 : 0}, ${isCorrect ? 0 : 1},
          ${!isCorrect},
          NOW() + (${nextDays} || ' days')::interval,
          NOW()
        )
        ON CONFLICT (user_key, item_type, item_id)
        DO UPDATE SET
          box = GREATEST(0, LEAST(5, user_progress.box + ${boxDelta})),
          attempts = user_progress.attempts + 1,
          correct_count = user_progress.correct_count + ${isCorrect ? 1 : 0},
          wrong_count = user_progress.wrong_count + ${isCorrect ? 0 : 1},
          is_wrong = ${!isCorrect},
          next_review_at = NOW() + (${nextDays} || ' days')::interval,
          updated_at = NOW()
      `;

      await sql`
        INSERT INTO study_logs (user_key, study_date, total_answered, total_correct)
        VALUES (${userKey}, CURRENT_DATE, 1, ${isCorrect ? 1 : 0})
        ON CONFLICT (user_key, study_date)
        DO UPDATE SET
          total_answered = study_logs.total_answered + 1,
          total_correct = study_logs.total_correct + ${isCorrect ? 1 : 0}
      `;
    }

    return NextResponse.json({ ok: true, storageMode: "neon" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
