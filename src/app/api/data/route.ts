import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { loadFallbackData } from "@/lib/fallback-data";
import type {
  AppDataPayload,
  GrammarPoint,
  GrammarQuizItem,
  ReadingPassage,
  VocabQuizItem,
} from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const sql = getSql();

  if (sql) {
    try {
      const [gpRows, qRows, readRows] = await Promise.all([
        sql`
          SELECT id, topic_id AS group_id, group_name, pattern, meaning, core, structure,
                 explanation, examples, comparison, notes
          FROM grammar_points
          ORDER BY id ASC
        `,
        sql`
          SELECT q.id, q.question_type, q.topic_id AS group_id, q.mondai, q.exam_period,
                 q.q_num, q.target_word, q.question, q.options, q.correct_option,
                 q.completed_sentence, q.review_status, q.source_url,
                 e.translation_vi, e.why_correct_vi, e.why_others_wrong,
                 e.grammar_breakdown_vi, e.note_vi, e.comparison_vi, e.ai_model,
                 e.verified_by_human
          FROM questions q
          LEFT JOIN question_explanations e ON e.question_id = q.id
          WHERE q.review_status = 'published'
          ORDER BY q.id ASC
        `,
        sql`
          SELECT id, title, passage, questions, sentences
          FROM reading_passages
          ORDER BY id ASC
        `,
      ]);

      if (gpRows.length > 0 || qRows.length > 0) {
        const grammarPoints: GrammarPoint[] = gpRows.map((r) => ({
          id: Number(r.id),
          group_id: Number(r.group_id ?? 1),
          group_name: String(r.group_name ?? ""),
          pattern: String(r.pattern ?? ""),
          meaning: String(r.meaning ?? ""),
          core: r.core ? String(r.core) : undefined,
          structure: r.structure ? String(r.structure) : undefined,
          explanation: r.explanation ? String(r.explanation) : undefined,
          examples: Array.isArray(r.examples) ? r.examples : [],
          comparison: r.comparison ? String(r.comparison) : undefined,
          notes: r.notes ? String(r.notes) : undefined,
        }));

        const grammarQuiz: GrammarQuizItem[] = [];
        const vocabQuiz: VocabQuizItem[] = [];

        for (const r of qRows) {
          const options = Array.isArray(r.options) ? (r.options as string[]) : [];
          if (r.question_type === "grammar_mcq") {
            grammarQuiz.push({
              id: Number(r.id),
              group_id: Number(r.group_id ?? 1),
              question_number: r.q_num ? Number(r.q_num) : undefined,
              question: String(r.question ?? ""),
              options,
              correct_option: Number(r.correct_option ?? 1),
              completed_sentence: r.completed_sentence ? String(r.completed_sentence) : undefined,
              translation: r.translation_vi ? String(r.translation_vi) : undefined,
              explanation: r.why_correct_vi ? String(r.why_correct_vi) : undefined,
              review_status: r.review_status ? String(r.review_status) : "published",
              source_url: r.source_url ? String(r.source_url) : undefined,
              detailed_explanation: {
                translation_vi: r.translation_vi ? String(r.translation_vi) : undefined,
                why_correct_vi: r.why_correct_vi ? String(r.why_correct_vi) : undefined,
                why_others_wrong:
                  r.why_others_wrong && typeof r.why_others_wrong === "object"
                    ? (r.why_others_wrong as Record<string, string>)
                    : undefined,
                grammar_breakdown_vi: r.grammar_breakdown_vi
                  ? String(r.grammar_breakdown_vi)
                  : undefined,
                note_vi: r.note_vi ? String(r.note_vi) : undefined,
                comparison_vi: r.comparison_vi ? String(r.comparison_vi) : undefined,
                ai_model: r.ai_model ? String(r.ai_model) : undefined,
                verified_by_human: Boolean(r.verified_by_human),
              },
            });
          } else if (r.question_type === "vocab_mcq") {
            vocabQuiz.push({
              id: Number(r.id),
              mondai: Number(r.mondai ?? 1),
              exam_period: r.exam_period ? String(r.exam_period) : undefined,
              q_num: r.q_num ? Number(r.q_num) : undefined,
              target_word: r.target_word ? String(r.target_word) : undefined,
              question: String(r.question ?? ""),
              options,
              correct_option: Number(r.correct_option ?? 1),
              translation: r.translation_vi ? String(r.translation_vi) : undefined,
              explanation: r.why_correct_vi ? String(r.why_correct_vi) : undefined,
              note: r.note_vi ? String(r.note_vi) : undefined,
              grammar_analysis: r.grammar_breakdown_vi
                ? String(r.grammar_breakdown_vi)
                : undefined,
            });
          }
        }

        const readingPassages: ReadingPassage[] = readRows.map((r) => ({
          id: Number(r.id),
          title: String(r.title ?? ""),
          passage: String(r.passage ?? ""),
          questions: Array.isArray(r.questions) ? r.questions : [],
          sentences: Array.isArray(r.sentences) ? r.sentences : [],
        }));

        const payload: AppDataPayload = {
          storageMode: "neon",
          grammarPoints,
          grammarQuiz,
          readingPassages,
          vocabQuiz,
        };
        return NextResponse.json(payload);
      }
    } catch (err) {
      console.warn("Neon query failed, falling back to local JSON:", err);
    }
  }

  const fallback = loadFallbackData();
  const payload: AppDataPayload = {
    storageMode: "json_fallback",
    ...fallback,
  };
  return NextResponse.json(payload);
}
