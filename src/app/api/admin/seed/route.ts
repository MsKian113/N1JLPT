import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { loadFallbackData } from "@/lib/fallback-data";

export const dynamic = "force-dynamic";

function computeHash(question: string, options: string[]): string {
  const normQ = question.normalize("NFKC").replace(/\s+/g, "");
  const normOpts = options.map((o) => o.normalize("NFKC").replace(/\s+/g, "")).join("|");
  return crypto.createHash("sha256").update(`${normQ}|${normOpts}`).digest("hex");
}

export async function POST(req: NextRequest) {
  const expectedKey = process.env.ADMIN_API_KEY?.trim();
  if (expectedKey && req.headers.get("x-admin-key")?.trim() !== expectedKey) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const sql = getSql();
  if (!sql) {
    return NextResponse.json(
      { ok: false, error: "Chưa có DATABASE_URL. Hãy kết nối Neon Postgres trên Vercel trước." },
      { status: 400 }
    );
  }

  try {
    // 1. Tạo các bảng nếu chưa có
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm`;
    await sql`
      CREATE TABLE IF NOT EXISTS sources (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        base_url TEXT,
        license_type TEXT NOT NULL DEFAULT 'personal_study',
        allowed_to_crawl BOOLEAN NOT NULL DEFAULT FALSE,
        robots_checked_at TIMESTAMPTZ,
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS topics (
        id INT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        name_vi TEXT NOT NULL,
        name_ja TEXT
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS grammar_points (
        id INT PRIMARY KEY,
        topic_id INT REFERENCES topics(id) ON DELETE SET NULL,
        group_name TEXT NOT NULL,
        pattern TEXT NOT NULL,
        meaning TEXT NOT NULL,
        core TEXT,
        structure TEXT,
        explanation TEXT,
        examples JSONB NOT NULL DEFAULT '[]'::jsonb,
        comparison TEXT,
        notes TEXT,
        source_id INT REFERENCES sources(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        external_key TEXT UNIQUE,
        question_type TEXT NOT NULL CHECK (question_type IN ('grammar_mcq', 'vocab_mcq', 'star_order')),
        topic_id INT REFERENCES topics(id) ON DELETE SET NULL,
        grammar_point_id INT REFERENCES grammar_points(id) ON DELETE SET NULL,
        mondai INT,
        exam_period TEXT,
        q_num INT,
        target_word TEXT,
        question TEXT NOT NULL,
        options JSONB NOT NULL,
        correct_option INT NOT NULL CHECK (correct_option BETWEEN 1 AND 4),
        completed_sentence TEXT,
        content_hash TEXT NOT NULL UNIQUE,
        source_id INT REFERENCES sources(id) ON DELETE SET NULL,
        source_url TEXT,
        review_status TEXT NOT NULL DEFAULT 'published' CHECK (review_status IN ('draft', 'needs_review', 'verified', 'published')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS question_explanations (
        question_id INT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
        translation_vi TEXT,
        why_correct_vi TEXT,
        why_others_wrong JSONB NOT NULL DEFAULT '{}'::jsonb,
        grammar_breakdown_vi TEXT,
        note_vi TEXT,
        comparison_vi TEXT,
        ai_model TEXT,
        verified_by_human BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS reading_passages (
        id INT PRIMARY KEY,
        title TEXT NOT NULL,
        passage TEXT NOT NULL,
        questions JSONB NOT NULL DEFAULT '[]'::jsonb,
        sentences JSONB NOT NULL DEFAULT '[]'::jsonb,
        source_id INT REFERENCES sources(id) ON DELETE SET NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS star_questions (
        id INT PRIMARY KEY,
        part INT NOT NULL DEFAULT 1,
        prefix TEXT NOT NULL DEFAULT '',
        suffix TEXT NOT NULL DEFAULT '',
        choices JSONB NOT NULL,
        "order" JSONB NOT NULL,
        star INT NOT NULL CHECK (star BETWEEN 1 AND 4),
        answer INT NOT NULL CHECK (answer BETWEEN 1 AND 4),
        full_sentence TEXT,
        meaning TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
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

    const data = loadFallbackData();

    const srcRows = await sql`
      INSERT INTO sources (name, license_type, allowed_to_crawl, notes)
      VALUES ('existing_n1_dataset', 'personal_study', FALSE, 'Dữ liệu N1 sạch từ thư mục data/*.json')
      ON CONFLICT (name) DO UPDATE SET notes = EXCLUDED.notes
      RETURNING id
    `;
    const sourceId = Number(srcRows[0].id);

    // Topics & Grammar Points
    const seenTopics = new Set<number>();
    for (const g of data.grammarPoints) {
      if (!seenTopics.has(g.group_id)) {
        seenTopics.add(g.group_id);
        await sql`
          INSERT INTO topics (id, slug, name_vi)
          VALUES (${g.group_id}, ${`topic-${g.group_id}`}, ${g.group_name})
          ON CONFLICT (id) DO UPDATE SET name_vi = EXCLUDED.name_vi
        `;
      }
      await sql`
        INSERT INTO grammar_points (
          id, topic_id, group_name, pattern, meaning, core, structure,
          explanation, examples, comparison, notes, source_id
        )
        VALUES (
          ${g.id}, ${g.group_id}, ${g.group_name}, ${g.pattern}, ${g.meaning},
          ${g.core ?? null}, ${g.structure ?? null}, ${g.explanation ?? null},
          ${JSON.stringify(g.examples ?? [])}::jsonb, ${g.comparison ?? null},
          ${g.notes ?? null}, ${sourceId}
        )
        ON CONFLICT (id) DO UPDATE SET
          pattern = EXCLUDED.pattern,
          meaning = EXCLUDED.meaning,
          core = EXCLUDED.core,
          structure = EXCLUDED.structure,
          explanation = EXCLUDED.explanation,
          examples = EXCLUDED.examples,
          comparison = EXCLUDED.comparison,
          notes = EXCLUDED.notes,
          updated_at = NOW()
      `;
    }

    // Grammar Quiz (130 clean items)
    for (const q of data.grammarQuiz) {
      const chash = computeHash(q.question, q.options);
      const extKey = `grammar_mcq:${q.id}`;
      const rows = await sql`
        INSERT INTO questions (
          external_key, question_type, topic_id, q_num, question, options,
          correct_option, completed_sentence, content_hash, source_id, review_status
        )
        VALUES (
          ${extKey}, 'grammar_mcq', ${q.group_id}, ${q.question_number ?? null},
          ${q.question}, ${JSON.stringify(q.options)}::jsonb, ${q.correct_option},
          ${q.completed_sentence ?? null}, ${chash}, ${sourceId}, 'published'
        )
        ON CONFLICT (external_key) DO UPDATE SET
          question = EXCLUDED.question,
          options = EXCLUDED.options,
          correct_option = EXCLUDED.correct_option,
          completed_sentence = EXCLUDED.completed_sentence,
          content_hash = EXCLUDED.content_hash,
          updated_at = NOW()
        RETURNING id
      `;
      const qid = Number(rows[0].id);
      await sql`
        INSERT INTO question_explanations (question_id, translation_vi, why_correct_vi, verified_by_human)
        VALUES (${qid}, ${q.translation ?? null}, ${q.explanation ?? null}, TRUE)
        ON CONFLICT (question_id) DO UPDATE SET
          translation_vi = EXCLUDED.translation_vi,
          why_correct_vi = EXCLUDED.why_correct_vi,
          updated_at = NOW()
      `;
    }

    // Reading Passages
    for (const r of data.readingPassages) {
      await sql`
        INSERT INTO reading_passages (id, title, passage, questions, sentences, source_id)
        VALUES (
          ${r.id}, ${r.title}, ${r.passage},
          ${JSON.stringify(r.questions ?? [])}::jsonb,
          ${JSON.stringify(r.sentences ?? [])}::jsonb,
          ${sourceId}
        )
        ON CONFLICT (id) DO UPDATE SET
          title = EXCLUDED.title,
          passage = EXCLUDED.passage,
          questions = EXCLUDED.questions,
          sentences = EXCLUDED.sentences
      `;
    }

    // Star Questions
    for (const s of data.starQuestions) {
      await sql`
        INSERT INTO star_questions (id, part, prefix, suffix, choices, "order", star, answer, full_sentence, meaning)
        VALUES (
          ${s.id}, ${s.part}, ${s.prefix}, ${s.suffix},
          ${JSON.stringify(s.choices)}::jsonb, ${JSON.stringify(s.order)}::jsonb,
          ${s.star}, ${s.answer}, ${s.full_sentence ?? null}, ${s.meaning ?? null}
        )
        ON CONFLICT (id) DO UPDATE SET
          prefix = EXCLUDED.prefix,
          suffix = EXCLUDED.suffix,
          choices = EXCLUDED.choices,
          "order" = EXCLUDED."order",
          star = EXCLUDED.star,
          answer = EXCLUDED.answer,
          full_sentence = EXCLUDED.full_sentence,
          meaning = EXCLUDED.meaning
      `;
    }

    // Vocab Quiz (578 clean items)
    for (const v of data.vocabQuiz) {
      const chash = computeHash(v.question, v.options);
      const extKey = `vocab_mcq:${v.id}`;
      const rows = await sql`
        INSERT INTO questions (
          external_key, question_type, mondai, exam_period, q_num, target_word,
          question, options, correct_option, content_hash, source_id, review_status
        )
        VALUES (
          ${extKey}, 'vocab_mcq', ${v.mondai}, ${v.exam_period ?? null},
          ${v.q_num ?? null}, ${v.target_word ?? null}, ${v.question},
          ${JSON.stringify(v.options)}::jsonb, ${v.correct_option},
          ${chash}, ${sourceId}, 'published'
        )
        ON CONFLICT (external_key) DO UPDATE SET
          question = EXCLUDED.question,
          options = EXCLUDED.options,
          correct_option = EXCLUDED.correct_option,
          content_hash = EXCLUDED.content_hash,
          updated_at = NOW()
        RETURNING id
      `;
      const qid = Number(rows[0].id);
      await sql`
        INSERT INTO question_explanations (
          question_id, translation_vi, why_correct_vi, grammar_breakdown_vi, note_vi, verified_by_human
        )
        VALUES (
          ${qid}, ${v.translation ?? null}, ${v.explanation ?? null},
          ${v.grammar_analysis ?? null}, ${v.note ?? null}, TRUE
        )
        ON CONFLICT (question_id) DO UPDATE SET
          translation_vi = EXCLUDED.translation_vi,
          why_correct_vi = EXCLUDED.why_correct_vi,
          grammar_breakdown_vi = EXCLUDED.grammar_breakdown_vi,
          note_vi = EXCLUDED.note_vi,
          updated_at = NOW()
      `;
    }

    return NextResponse.json({
      ok: true,
      seeded: {
        grammarPoints: data.grammarPoints.length,
        grammarQuiz: data.grammarQuiz.length,
        readingPassages: data.readingPassages.length,
        starQuestions: data.starQuestions.length,
        vocabQuiz: data.vocabQuiz.length,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Seed error";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
