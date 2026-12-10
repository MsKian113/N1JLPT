import { NextResponse } from "next/server";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { loadFallbackData } from "@/lib/fallback-data";
import type { AppDataPayload, GrammarQuizItem } from "@/lib/types";

export const dynamic = "force-dynamic";

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
};

/**
 * Kiến trúc siêu nhanh & tự động đồng bộ:
 * - Bộ đề chuẩn (320 Điền sao, 130 Ngữ pháp, 130 Quiz Ngữ pháp, 5 Đọc hiểu, 590 Từ vựng)
 *   đọc trực tiếp từ data/*.json (<5ms, tự cập nhật mỗi lần push GitHub, không cần bấm nút nạp DB).
 * - Nếu có Neon PostgreSQL (DATABASE_URL), tự động gộp thêm các câu hỏi mới thêm tay / từ AI pipeline
 *   (external_key IS NULL) vào danh sách, còn toàn bộ tiến độ học lưu trực tiếp trên Neon.
 */
export async function GET() {
  const base = loadFallbackData();
  const isNeon = hasDatabaseUrl();

  let extraGrammarQuiz: GrammarQuizItem[] = [];
  if (isNeon) {
    try {
      const sql = getSql()!;
      const rows = await sql`
        SELECT q.id, q.topic_id AS group_id, q.q_num, q.question, q.options,
               q.correct_option, q.completed_sentence, q.review_status, q.source_url,
               e.translation_vi, e.why_correct_vi, e.why_others_wrong,
               e.grammar_breakdown_vi, e.note_vi, e.comparison_vi, e.ai_model,
               e.verified_by_human
        FROM questions q
        LEFT JOIN question_explanations e ON e.question_id = q.id
        WHERE q.question_type = 'grammar_mcq'
          AND q.external_key IS NULL
          AND q.review_status = 'published'
        ORDER BY q.id ASC
      `;
      extraGrammarQuiz = rows.map((r) => ({
        id: 100000 + Number(r.id),
        group_id: Number(r.group_id ?? 1),
        question_number: r.q_num ? Number(r.q_num) : undefined,
        question: String(r.question ?? ""),
        options: Array.isArray(r.options) ? (r.options as string[]) : [],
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
          grammar_breakdown_vi: r.grammar_breakdown_vi ? String(r.grammar_breakdown_vi) : undefined,
          note_vi: r.note_vi ? String(r.note_vi) : undefined,
          comparison_vi: r.comparison_vi ? String(r.comparison_vi) : undefined,
          ai_model: r.ai_model ? String(r.ai_model) : undefined,
          verified_by_human: Boolean(r.verified_by_human),
        },
      }));
    } catch {
      // Nếu bảng questions chưa khởi tạo thì vẫn trả bộ đề chuẩn ngay lập tức
    }
  }

  const payload: AppDataPayload = {
    storageMode: isNeon ? "neon" : "json_fallback",
    starQuestions: base.starQuestions,
    grammarPoints: base.grammarPoints,
    grammarQuiz: [...base.grammarQuiz, ...extraGrammarQuiz],
    readingPassages: base.readingPassages,
    vocabQuiz: base.vocabQuiz,
  };

  return NextResponse.json(payload, { headers: CACHE_HEADERS });
}
