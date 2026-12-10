-- Schema PostgreSQL chuẩn cho hệ thống học & thu thập ngữ pháp/từ vựng JLPT N1
-- Tương thích 100% với Neon PostgreSQL trên Vercel Marketplace

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 1. Nguồn dữ liệu & quản lý bản quyền
CREATE TABLE IF NOT EXISTS sources (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  base_url TEXT,
  license_type TEXT NOT NULL DEFAULT 'personal_study',
  allowed_to_crawl BOOLEAN NOT NULL DEFAULT FALSE,
  robots_checked_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Chủ đề ngữ pháp (13 nhóm ngữ pháp N1 + mở rộng)
CREATE TABLE IF NOT EXISTS topics (
  id INT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_vi TEXT NOT NULL,
  name_ja TEXT
);

-- 3. Danh mục mẫu ngữ pháp N1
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
);

-- 4. Kho câu hỏi hợp nhất (Ngữ pháp MCQ, Từ vựng Mondai 1-4, Điền sao...)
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
);

CREATE INDEX IF NOT EXISTS idx_questions_type_status ON questions (question_type, review_status);
CREATE INDEX IF NOT EXISTS idx_questions_topic ON questions (topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_trgm ON questions USING gin (question gin_trgm_ops);

-- 5. Giải thích chi tiết tiếng Việt (1-1 với questions)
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
);

-- 6. Bài đọc hiểu ngữ pháp N1 (Mondai đục lỗ)
CREATE TABLE IF NOT EXISTS reading_passages (
  id INT PRIMARY KEY,
  title TEXT NOT NULL,
  passage TEXT NOT NULL,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  sentences JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_id INT REFERENCES sources(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tiến độ học tập & SRS theo từng người dùng (user_key có thể là ID tài khoản hoặc profile key)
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
);

CREATE INDEX IF NOT EXISTS idx_user_progress_wrong ON user_progress (user_key, is_wrong) WHERE is_wrong = TRUE;

-- 8. Nhật ký học tập theo ngày
CREATE TABLE IF NOT EXISTS study_logs (
  user_key TEXT NOT NULL,
  study_date DATE NOT NULL,
  total_answered INT NOT NULL DEFAULT 0,
  total_correct INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_key, study_date)
);

-- 9. Câu hỏi Điền sao (★) N1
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
);
