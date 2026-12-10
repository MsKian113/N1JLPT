"""Khởi tạo schema và nạp toàn bộ dữ liệu N1 có sẵn (data/*.json) vào Neon PostgreSQL.

Cách chạy:
  export DATABASE_URL="postgresql://..."
  python3 pipeline/import_existing.py
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

import psycopg
from dotenv import load_dotenv

from dedup import compute_content_hash

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
SCHEMA_FILE = ROOT / "src" / "lib" / "schema.sql"


def slugify(text: str, fallback: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s or fallback


def main() -> None:
    load_dotenv(ROOT / ".env.local")
    load_dotenv(ROOT / ".env")
    db_url = os.getenv("DATABASE_URL", "").strip()
    if not db_url:
        raise SystemExit("Thiếu biến môi trường DATABASE_URL. Hãy cấu hình Neon Postgres trên Vercel rồi chạy lại.")

    schema_sql = SCHEMA_FILE.read_text(encoding="utf-8")
    grammar_points = json.loads((DATA_DIR / "grammar_n1.json").read_text(encoding="utf-8"))
    grammar_quiz = json.loads((DATA_DIR / "grammar_n1_quiz.json").read_text(encoding="utf-8"))
    reading_passages = json.loads((DATA_DIR / "grammar_n1_reading.json").read_text(encoding="utf-8"))
    vocab_quiz = json.loads((DATA_DIR / "vocab_n1_quiz.json").read_text(encoding="utf-8"))

    with psycopg.connect(db_url) as conn:
        with conn.cursor() as cur:
            print("1/5 Khởi tạo schema PostgreSQL...")
            cur.execute(schema_sql)

            # Đăng ký nguồn dữ liệu nội bộ có sẵn
            cur.execute(
                """
                INSERT INTO sources (name, license_type, allowed_to_crawl, notes)
                VALUES ('existing_n1_dataset', 'personal_study', FALSE, 'Dữ liệu N1 sẵn có từ thư mục data/*.json')
                ON CONFLICT (name) DO UPDATE SET notes = EXCLUDED.notes
                RETURNING id
                """
            )
            source_id = cur.fetchone()[0]

            # 2/5 Chủ đề (topics) & Mẫu ngữ pháp (grammar_points)
            print(f"2/5 Nạp {len(grammar_points)} mẫu ngữ pháp N1...")
            seen_topics: dict[int, str] = {}
            for g in grammar_points:
                gid = int(g["group_id"])
                if gid not in seen_topics:
                    seen_topics[gid] = g["group_name"]
                    cur.execute(
                        """
                        INSERT INTO topics (id, slug, name_vi)
                        VALUES (%s, %s, %s)
                        ON CONFLICT (id) DO UPDATE SET name_vi = EXCLUDED.name_vi
                        """,
                        (gid, f"topic-{gid}", g["group_name"]),
                    )

                cur.execute(
                    """
                    INSERT INTO grammar_points (
                      id, topic_id, group_name, pattern, meaning, core, structure,
                      explanation, examples, comparison, notes, source_id
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                      topic_id = EXCLUDED.topic_id,
                      group_name = EXCLUDED.group_name,
                      pattern = EXCLUDED.pattern,
                      meaning = EXCLUDED.meaning,
                      core = EXCLUDED.core,
                      structure = EXCLUDED.structure,
                      explanation = EXCLUDED.explanation,
                      examples = EXCLUDED.examples,
                      comparison = EXCLUDED.comparison,
                      notes = EXCLUDED.notes,
                      updated_at = NOW()
                    """,
                    (
                        int(g["id"]),
                        gid,
                        g.get("group_name", ""),
                        g.get("pattern", ""),
                        g.get("meaning", ""),
                        g.get("core"),
                        g.get("structure"),
                        g.get("explanation"),
                        json.dumps(g.get("examples", []), ensure_ascii=False),
                        g.get("comparison"),
                        g.get("notes"),
                        source_id,
                    ),
                )

            # 3/5 Câu hỏi trắc nghiệm ngữ pháp
            print(f"3/5 Nạp {len(grammar_quiz)} câu hỏi ngữ pháp N1...")
            for q in grammar_quiz:
                options = q.get("options", [])
                chash = compute_content_hash(q.get("question", ""), options)
                ext_key = f"grammar_mcq:{q['id']}"
                cur.execute(
                    """
                    INSERT INTO questions (
                      external_key, question_type, topic_id, q_num, question, options,
                      correct_option, completed_sentence, content_hash, source_id, review_status
                    )
                    VALUES (%s, 'grammar_mcq', %s, %s, %s, %s::jsonb, %s, %s, %s, %s, 'published')
                    ON CONFLICT (content_hash) DO UPDATE SET
                      completed_sentence = EXCLUDED.completed_sentence,
                      updated_at = NOW()
                    RETURNING id
                    """,
                    (
                        ext_key,
                        int(q.get("group_id", 1)),
                        q.get("question_number"),
                        q.get("question", ""),
                        json.dumps(options, ensure_ascii=False),
                        int(q.get("correct_option", 1)),
                        q.get("completed_sentence"),
                        chash,
                        source_id,
                    ),
                )
                qid = cur.fetchone()[0]
                cur.execute(
                    """
                    INSERT INTO question_explanations (
                      question_id, translation_vi, why_correct_vi, verified_by_human
                    )
                    VALUES (%s, %s, %s, TRUE)
                    ON CONFLICT (question_id) DO UPDATE SET
                      translation_vi = EXCLUDED.translation_vi,
                      why_correct_vi = EXCLUDED.why_correct_vi,
                      updated_at = NOW()
                    """,
                    (qid, q.get("translation"), q.get("explanation")),
                )

            # 4/5 Bài đọc hiểu ngữ pháp
            print(f"4/5 Nạp {len(reading_passages)} bài đọc hiểu N1...")
            for r in reading_passages:
                cur.execute(
                    """
                    INSERT INTO reading_passages (id, title, passage, questions, sentences, source_id)
                    VALUES (%s, %s, %s, %s::jsonb, %s::jsonb, %s)
                    ON CONFLICT (id) DO UPDATE SET
                      title = EXCLUDED.title,
                      passage = EXCLUDED.passage,
                      questions = EXCLUDED.questions,
                      sentences = EXCLUDED.sentences
                    """,
                    (
                        int(r["id"]),
                        r.get("title", ""),
                        r.get("passage", ""),
                        json.dumps(r.get("questions", []), ensure_ascii=False),
                        json.dumps(r.get("sentences", []), ensure_ascii=False),
                        source_id,
                    ),
                )

            # 5/5 Câu hỏi từ vựng Mondai 1-4
            print(f"5/5 Nạp {len(vocab_quiz)} câu hỏi từ vựng N1...")
            for v in vocab_quiz:
                options = v.get("options", [])
                chash = compute_content_hash(v.get("question", ""), options)
                ext_key = f"vocab_mcq:{v['id']}"
                cur.execute(
                    """
                    INSERT INTO questions (
                      external_key, question_type, mondai, exam_period, q_num, target_word,
                      question, options, correct_option, content_hash, source_id, review_status
                    )
                    VALUES (%s, 'vocab_mcq', %s, %s, %s, %s, %s, %s::jsonb, %s, %s, %s, 'published')
                    ON CONFLICT (content_hash) DO UPDATE SET
                      target_word = EXCLUDED.target_word,
                      updated_at = NOW()
                    RETURNING id
                    """,
                    (
                        ext_key,
                        int(v.get("mondai", 1)),
                        v.get("exam_period"),
                        v.get("q_num"),
                        v.get("target_word"),
                        v.get("question", ""),
                        json.dumps(options, ensure_ascii=False),
                        int(v.get("correct_option", 1)),
                        chash,
                        source_id,
                    ),
                )
                qid = cur.fetchone()[0]
                cur.execute(
                    """
                    INSERT INTO question_explanations (
                      question_id, translation_vi, why_correct_vi, grammar_breakdown_vi, note_vi, verified_by_human
                    )
                    VALUES (%s, %s, %s, %s, %s, TRUE)
                    ON CONFLICT (question_id) DO UPDATE SET
                      translation_vi = EXCLUDED.translation_vi,
                      why_correct_vi = EXCLUDED.why_correct_vi,
                      grammar_breakdown_vi = EXCLUDED.grammar_breakdown_vi,
                      note_vi = EXCLUDED.note_vi,
                      updated_at = NOW()
                    """,
                    (
                        qid,
                        v.get("translation"),
                        v.get("explanation"),
                        v.get("grammar_analysis"),
                        v.get("note"),
                    ),
                )

        conn.commit()
    print("Hoàn tất nạp toàn bộ dữ liệu N1 lên Neon PostgreSQL!")


if __name__ == "__main__":
    main()
