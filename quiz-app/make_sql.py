import json

def esc(val):
    if val is None:
        return "NULL"
    if isinstance(val, (dict, list)):
        s = json.dumps(val, ensure_ascii=False).replace("'", "''")
        return f"'{s}'::jsonb"
    if isinstance(val, int):
        return str(val)
    s = str(val).replace("'", "''")
    return f"'{s}'"

out = []

# 1. Tạo bảng & RLS
out.append("""
CREATE TABLE IF NOT EXISTS grammar_n1 (
  id INT PRIMARY KEY,
  group_id INT NOT NULL,
  group_name TEXT,
  pattern TEXT NOT NULL,
  meaning TEXT,
  core TEXT,
  structure TEXT,
  explanation TEXT,
  examples JSONB,
  comparison TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS grammar_n1_quiz (
  id INT PRIMARY KEY,
  group_id INT NOT NULL,
  question_number INT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_option INT NOT NULL,
  completed_sentence TEXT,
  translation TEXT,
  explanation TEXT
);

CREATE TABLE IF NOT EXISTS grammar_n1_reading (
  id INT PRIMARY KEY,
  title TEXT NOT NULL,
  passage TEXT NOT NULL,
  questions JSONB NOT NULL,
  sentences JSONB NOT NULL
);

ALTER TABLE grammar_n1 ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_n1_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE grammar_n1_reading ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read grammar_n1" ON grammar_n1;
CREATE POLICY "Public read grammar_n1" ON grammar_n1 FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read grammar_n1_quiz" ON grammar_n1_quiz;
CREATE POLICY "Public read grammar_n1_quiz" ON grammar_n1_quiz FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read grammar_n1_reading" ON grammar_n1_reading;
CREATE POLICY "Public read grammar_n1_reading" ON grammar_n1_reading FOR SELECT USING (true);
""")

# 2. Dữ liệu grammar_n1
for r in json.load(open("grammar_n1.json", encoding="utf-8")):
    out.append(
        f"INSERT INTO grammar_n1 (id, group_id, group_name, pattern, meaning, core, structure, explanation, examples, comparison, notes) VALUES ("
        f"{esc(r['id'])}, {esc(r['group_id'])}, {esc(r['group_name'])}, {esc(r['pattern'])}, {esc(r['meaning'])}, "
        f"{esc(r['core'])}, {esc(r['structure'])}, {esc(r['explanation'])}, {esc(r['examples'])}, {esc(r['comparison'])}, {esc(r['notes'])}"
        f") ON CONFLICT (id) DO UPDATE SET pattern=EXCLUDED.pattern, meaning=EXCLUDED.meaning, core=EXCLUDED.core, "
        f"structure=EXCLUDED.structure, explanation=EXCLUDED.explanation, examples=EXCLUDED.examples, comparison=EXCLUDED.comparison, notes=EXCLUDED.notes;"
    )

# 3. Dữ liệu grammar_n1_quiz
for r in json.load(open("grammar_n1_quiz.json", encoding="utf-8")):
    out.append(
        f"INSERT INTO grammar_n1_quiz (id, group_id, question_number, question, options, correct_option, completed_sentence, translation, explanation) VALUES ("
        f"{esc(r['id'])}, {esc(r['group_id'])}, {esc(r['question_number'])}, {esc(r['question'])}, {esc(r['options'])}, "
        f"{esc(r['correct_option'])}, {esc(r['completed_sentence'])}, {esc(r['translation'])}, {esc(r['explanation'])}"
        f") ON CONFLICT (id) DO UPDATE SET question=EXCLUDED.question, options=EXCLUDED.options, correct_option=EXCLUDED.correct_option, "
        f"completed_sentence=EXCLUDED.completed_sentence, translation=EXCLUDED.translation, explanation=EXCLUDED.explanation;"
    )

# 4. Dữ liệu grammar_n1_reading
for r in json.load(open("grammar_n1_reading.json", encoding="utf-8")):
    out.append(
        f"INSERT INTO grammar_n1_reading (id, title, passage, questions, sentences) VALUES ("
        f"{esc(r['id'])}, {esc(r['title'])}, {esc(r['passage'])}, {esc(r['questions'])}, {esc(r['sentences'])}"
        f") ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, passage=EXCLUDED.passage, questions=EXCLUDED.questions, sentences=EXCLUDED.sentences;"
    )

with open("import_all.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(out))

print("DA TAO FILE import_all.sql THANH CONG!")