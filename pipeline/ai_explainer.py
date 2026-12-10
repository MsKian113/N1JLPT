"""Dùng AI API (Gemini hoặc OpenAI) tạo giải thích tiếng Việt chuẩn JSON + kiểm tra chéo đáp án."""

from __future__ import annotations

import json
import os
from pydantic import BaseModel, Field


class ExplanationOutput(BaseModel):
    ai_predicted_option: int = Field(ge=1, le=4, description="Đáp án AI tự giải (1..4) để đối chiếu độ chính xác")
    translation_vi: str = Field(description="Bản dịch tiếng Việt tự nhiên của câu hoàn chỉnh")
    why_correct_vi: str = Field(description="Giải thích chi tiết tại sao đáp án đúng phù hợp ngữ cảnh và cấu trúc")
    why_others_wrong: dict[str, str] = Field(
        description="Giải thích tại sao từng đáp án sai (key là '1', '2', '3', '4' trừ đáp án đúng)"
    )
    grammar_breakdown_vi: str = Field(description="Ý nghĩa, cách chia và 1-2 ví dụ bổ sung của mẫu ngữ pháp")
    comparison_vi: str = Field(description="So sánh ngắn gọn với các mẫu ngữ pháp dễ nhầm lẫn")


PROMPT_TEMPLATE = """Bạn là giảng viên JLPT N1 chuyên nghiệp.
Hãy phân tích câu hỏi ngữ pháp JLPT N1 sau và trả về DUY NHẤT một JSON hợp lệ theo schema:
- ai_predicted_option: số nguyên 1..4 mà bạn tự chọn là đáp án đúng nhất
- translation_vi: dịch câu hoàn chỉnh sang tiếng Việt
- why_correct_vi: giải thích rõ vì sao đáp án đúng
- why_others_wrong: object giải thích từng đáp án sai (ví dụ {{"1": "...", "3": "...", "4": "..."}})
- grammar_breakdown_vi: ý nghĩa, cấu trúc kết hợp và ví dụ ngắn của mẫu ngữ pháp chính
- comparison_vi: phân biệt với mẫu ngữ pháp dễ nhầm lẫn

Câu hỏi: {question}
1. {opt1}
2. {opt2}
3. {opt3}
4. {opt4}
"""


def generate_explanation(question: str, options: list[str], source_correct_option: int) -> tuple[ExplanationOutput, str]:
    """Trả về (ExplanationOutput, review_status).
    Nếu AI tự giải khác đáp án nguồn -> tự gắn cờ 'needs_review' để kiểm tra lại.
    """
    prompt = PROMPT_TEMPLATE.format(
        question=question,
        opt1=options[0],
        opt2=options[1],
        opt3=options[2],
        opt4=options[3],
    )

    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()

    if gemini_key:
        from google import genai

        client = genai.Client(api_key=gemini_key)
        resp = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": ExplanationOutput,
            },
        )
        parsed = ExplanationOutput.model_validate_json(resp.text)
    elif openai_key:
        from openai import OpenAI

        client = OpenAI(api_key=openai_key)
        resp = client.chat.completions.create(
            model="gpt-4o-mini",
            response_format={"type": "json_object"},
            messages=[{"role": "user", "content": prompt}],
        )
        raw = resp.choices[0].message.content or "{}"
        parsed = ExplanationOutput.model_validate(json.loads(raw))
    else:
        raise RuntimeError("Cần đặt GEMINI_API_KEY hoặc OPENAI_API_KEY trong file .env")

    review_status = "verified" if parsed.ai_predicted_option == source_correct_option else "needs_review"
    return parsed, review_status
