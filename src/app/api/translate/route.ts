import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

let tableReady = false;

async function ensureTranslationTable() {
  if (tableReady) return;
  const sql = getSql();
  if (!sql) return;
  await sql`
    CREATE TABLE IF NOT EXISTS ai_translations (
      content_hash TEXT PRIMARY KEY,
      source_jp TEXT NOT NULL,
      translation_vi TEXT NOT NULL,
      note_vi TEXT,
      provider TEXT NOT NULL DEFAULT 'free',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  tableReady = true;
}

function sha256(text: string): string {
  return crypto.createHash("sha256").update(text).digest("hex");
}

function buildJlptPrompt(text: string, context?: string): string {
  return [
    "Bạn là giảng viên tiếng Nhật JLPT N1–N3 người Việt Nam giàu kinh nghiệm.",
    "Nhiệm vụ: dịch đoạn/câu tiếng Nhật dưới đây sang tiếng Việt THẬT TỰ NHIÊN, mượt mà, đúng văn phong tiếng Việt và đúng sắc thái ngữ pháp JLPT (không dịch word-by-word kiểu máy dịch).",
    "Yêu cầu:",
    "- Giữ đúng mạch văn, đối chiếu chủ ngữ ẩn trong tiếng Nhật cho rõ nghĩa.",
    "- Ở mục 'note', giải thích ngắn gọn 1–3 ý (gạch đầu dòng) về mẫu ngữ pháp JLPT hoặc từ vựng/thành ngữ khó xuất hiện trong câu.",
    'Trả về duy nhất 1 JSON hợp lệ: {"translation": "...", "note": "..."} (không thêm văn bản ngoài JSON).',
    context ? `Ngữ cảnh: ${context}` : "",
    `Tiếng Nhật:\n${text}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function parseJsonResult(raw: string): { translation: string; note: string } {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();
  try {
    const parsed = JSON.parse(cleaned) as { translation?: string; note?: string };
    if (parsed.translation) {
      return {
        translation: parsed.translation.trim(),
        note: (parsed.note || "").trim(),
      };
    }
  } catch {
    // Try extracting JSON object from surrounding text
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        const parsed = JSON.parse(m[0]) as { translation?: string; note?: string };
        if (parsed.translation) {
          return {
            translation: parsed.translation.trim(),
            note: (parsed.note || "").trim(),
          };
        }
      } catch {
        // fall through
      }
    }
  }
  return { translation: cleaned, note: "" };
}

async function translateWithGemini(
  text: string,
  context?: string
): Promise<{ translation: string; note: string; model: string } | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const isVertex = apiKey.startsWith("AQ.");
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  const endpoints: Array<{ url: string; model: string }> = [];

  for (const model of models) {
    if (isVertex) {
      endpoints.push({
        url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        model,
      });
      endpoints.push({
        url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        model,
      });
    } else {
      endpoints.push({
        url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        model,
      });
    }
  }

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep.url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: buildJlptPrompt(text, context) }] }],
          generationConfig: {
            temperature: 0.2,
          },
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const out = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!out) continue;
      const parsed = parseJsonResult(out);
      return { ...parsed, model: ep.model };
    } catch {
      continue;
    }
  }
  return null;
}

async function translateWithOpenAI(
  text: string,
  context?: string
): Promise<{ translation: string; note: string; model: string } | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Bạn là giảng viên tiếng Nhật JLPT N1–N3 người Việt Nam. Luôn trả về đúng 1 JSON hợp lệ dạng {\"translation\": \"...\", \"note\": \"...\"}.",
        },
        { role: "user", content: buildJlptPrompt(text, context) },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const out = data.choices?.[0]?.message?.content;
  if (!out) return null;
  return { ...parseJsonResult(out), model: `openai:${model}` };
}

async function translateWithAiGateway(
  text: string,
  context?: string
): Promise<{ translation: string; note: string } | null> {
  const apiKey = process.env.AI_GATEWAY_API_KEY?.trim();
  if (!apiKey) return null;

  const res = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      temperature: 0.2,
      messages: [
        { role: "user", content: buildJlptPrompt(text, context) },
      ],
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const out = data.choices?.[0]?.message?.content;
  if (!out) return null;
  return parseJsonResult(out);
}

async function translateFreeGtx(text: string): Promise<{ translation: string; note: string } | null> {
  // Split long passages into chunks <= 1200 chars to avoid URL length limits
  const paragraphs = text.split(/\n+/).filter((p) => p.trim());
  const chunks: string[] = [];
  let buf = "";
  for (const p of paragraphs) {
    if ((buf + "\n" + p).length > 1100 && buf) {
      chunks.push(buf.trim());
      buf = p;
    } else {
      buf = buf ? `${buf}\n${p}` : p;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());

  const translatedParts: string[] = [];
  for (const chunk of chunks) {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=ja&tl=vi&dt=t&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown[];
    const segments = Array.isArray(data[0]) ? (data[0] as Array<[string]>) : [];
    const joined = segments.map((seg) => seg?.[0] || "").join("");
    if (joined.trim()) translatedParts.push(joined.trim());
  }

  if (translatedParts.length === 0) return null;
  return {
    translation: translatedParts.join("\n"),
    note: "",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text?: string;
      context?: string;
      forceRefresh?: boolean;
    };
    const text = (body.text || "").trim();
    const context = (body.context || "").trim();
    const forceRefresh = Boolean(body.forceRefresh);
    const hasAiKey = Boolean(
      process.env.OPENAI_API_KEY?.trim() ||
        process.env.GEMINI_API_KEY?.trim() ||
        process.env.AI_GATEWAY_API_KEY?.trim()
    );

    if (!text) {
      return NextResponse.json({ error: "Thiếu nội dung tiếng Nhật cần dịch." }, { status: 400 });
    }
    if (text.length > 6000) {
      return NextResponse.json({ error: "Đoạn văn quá dài (tối đa 6.000 ký tự)." }, { status: 400 });
    }

    const hash = sha256(text);
    const sql = getSql();

    // 1. Check Neon Postgres cache first (auto-upgrade if cached with free-translate and AI key is now configured!)
    if (sql && !forceRefresh) {
      try {
        await ensureTranslationTable();
        const rows = await sql`
          SELECT translation_vi, note_vi, provider
          FROM ai_translations
          WHERE content_hash = ${hash}
          LIMIT 1
        `;
        if (rows.length > 0) {
          const cachedProvider = String(rows[0].provider || "");
          if (!(cachedProvider === "free-translate" && hasAiKey)) {
            return NextResponse.json({
              translation: rows[0].translation_vi,
              note: rows[0].note_vi || "",
              provider: cachedProvider,
              cached: true,
            });
          }
        }
      } catch (e) {
        console.warn("Neon cache read skipped:", e);
      }
    }

    // 2. Try providers in priority order: OpenAI ChatGPT -> Gemini -> Vercel AI Gateway -> Free GTX fallback
    let result: { translation: string; note: string } | null = null;
    let provider = "free";

    try {
      const oai = await translateWithOpenAI(text, context);
      if (oai) {
        result = { translation: oai.translation, note: oai.note };
        provider = oai.model;
      }
    } catch (e) {
      console.warn("OpenAI translate failed, falling back:", e);
    }

    if (!result) {
      try {
        const gem = await translateWithGemini(text, context);
        if (gem) {
          result = { translation: gem.translation, note: gem.note };
          provider = gem.model;
        }
      } catch (e) {
        console.warn("Gemini translate failed, falling back:", e);
      }
    }

    if (!result) {
      try {
        result = await translateWithAiGateway(text, context);
        if (result) provider = "vercel-ai-gateway";
      } catch (e) {
        console.warn("AI Gateway translate failed, falling back:", e);
      }
    }

    if (!result) {
      try {
        result = await translateFreeGtx(text);
        if (result) provider = "free-translate";
      } catch (e) {
        console.warn("Free GTX translate failed:", e);
      }
    }

    if (!result) {
      return NextResponse.json(
        { error: "Không thể dịch lúc này. Vui lòng thử lại sau." },
        { status: 502 }
      );
    }

    // 3. Save to Neon Postgres cache so future lookups are instant & free forever
    if (sql) {
      try {
        await ensureTranslationTable();
        await sql`
          INSERT INTO ai_translations (content_hash, source_jp, translation_vi, note_vi, provider)
          VALUES (${hash}, ${text}, ${result.translation}, ${result.note || null}, ${provider})
          ON CONFLICT (content_hash) DO UPDATE SET
            translation_vi = EXCLUDED.translation_vi,
            note_vi = EXCLUDED.note_vi,
            provider = EXCLUDED.provider
        `;
      } catch (e) {
        console.warn("Neon cache write skipped:", e);
      }
    }

    return NextResponse.json({
      translation: result.translation,
      note: result.note,
      provider,
      cached: false,
    });
  } catch (e) {
    return NextResponse.json(
      { error: `Lỗi dịch: ${String(e)}` },
      { status: 500 }
    );
  }
}
