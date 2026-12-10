import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_API_KEY?.trim();
  if (!expected) return true;
  const provided = req.headers.get("x-admin-key")?.trim();
  return provided === expected;
}

function computeContentHash(question: string, options: string[]): string {
  const normalized = `${question.normalize("NFKC").replace(/\s+/g, "")}|${options
    .map((o) => o.normalize("NFKC").trim())
    .join("|")}`;
  return crypto.createHash("sha256").update(normalized).digest("hex");
}

export async function GET(req: NextRequest) {
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ storageMode: "json_fallback", items: [] });
  }

  const status = req.nextUrl.searchParams.get("status") || "draft";
  try {
    const items = await sql`
      SELECT q.id, q.question_type, q.topic_id, q.question, q.options,
             q.correct_option, q.review_status, q.source_url, q.created_at,
             e.translation_vi, e.why_correct_vi, e.why_others_wrong
      FROM questions q
      LEFT JOIN question_explanations e ON e.question_id = q.id
      WHERE q.review_status = ${status}
      ORDER BY q.created_at DESC
      LIMIT 50
    `;
    return NextResponse.json({ storageMode: "neon", items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ storageMode: "neon", items: [], error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json(
      { ok: false, error: "Cần cấu hình DATABASE_URL (Neon Postgres) để thêm câu hỏi mới." },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const questionType = String(body.question_type || "grammar_mcq");
    const topicId = Number(body.topic_id || 1);
    const question = String(body.question || "").trim();
    const options: string[] = Array.isArray(body.options)
      ? body.options.map((x: unknown) => String(x).trim()).filter(Boolean)
      : [];
    const correctOption = Number(body.correct_option || 1);
    const reviewStatus = String(body.review_status || "published");

    if (!question || options.length !== 4 || correctOption < 1 || correctOption > 4) {
      return NextResponse.json(
        { ok: false, error: "Cần nhập đủ câu hỏi, 4 đáp án và chỉ số đáp án đúng (1-4)." },
        { status: 400 }
      );
    }

    const contentHash = computeContentHash(question, options);
    const inserted = await sql`
      INSERT INTO questions (
        question_type, topic_id, question, options, correct_option,
        completed_sentence, content_hash, source_url, review_status
      )
      VALUES (
        ${questionType}, ${topicId}, ${question}, ${JSON.stringify(options)}::jsonb,
        ${correctOption}, ${body.completed_sentence || null}, ${contentHash},
        ${body.source_url || null}, ${reviewStatus}
      )
      ON CONFLICT (content_hash) DO NOTHING
      RETURNING id
    `;

    if (inserted.length === 0) {
      return NextResponse.json({ ok: false, error: "Câu hỏi này đã tồn tại (trùng lặp)." }, { status: 409 });
    }

    const questionId = inserted[0].id;
    await sql`
      INSERT INTO question_explanations (
        question_id, translation_vi, why_correct_vi, why_others_wrong,
        grammar_breakdown_vi, comparison_vi, verified_by_human
      )
      VALUES (
        ${questionId},
        ${body.translation_vi || null},
        ${body.why_correct_vi || null},
        ${JSON.stringify(body.why_others_wrong || {})}::jsonb,
        ${body.grammar_breakdown_vi || null},
        ${body.comparison_vi || null},
        ${reviewStatus === "published"}
      )
    `;

    return NextResponse.json({ ok: true, id: questionId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const sql = getSql();
  if (!sql) {
    return NextResponse.json({ ok: false, error: "Chưa kết nối DATABASE_URL." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const id = Number(body.id);
    const reviewStatus = String(body.review_status || "published");
    if (!id || !["draft", "needs_review", "verified", "published"].includes(reviewStatus)) {
      return NextResponse.json({ ok: false, error: "Invalid id or status" }, { status: 400 });
    }

    await sql`
      UPDATE questions SET review_status = ${reviewStatus}, updated_at = NOW()
      WHERE id = ${id}
    `;
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "DB error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
