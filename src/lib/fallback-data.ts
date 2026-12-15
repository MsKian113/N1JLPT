import fs from "node:fs";
import path from "node:path";
import type {
  GrammarPoint,
  GrammarQuizItem,
  MimikaraDrillItem,
  ReadingPassage,
  StarQuestionItem,
  TapReadingPassage,
  VocabQuizItem,
} from "./types";

function readJsonFile<T>(filename: string): T {
  const filePath = path.join(process.cwd(), "data", filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

function readOptionalJsonFile<T>(filename: string, fallback: T): T {
  const filePath = path.join(process.cwd(), "data", filename);
  if (!fs.existsSync(filePath)) return fallback;
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T;
}

let cachedFallback: {
  starQuestions: StarQuestionItem[];
  grammarPoints: GrammarPoint[];
  grammarQuiz: GrammarQuizItem[];
  readingPassages: ReadingPassage[];
  tapReadings: TapReadingPassage[];
  vocabQuiz: VocabQuizItem[];
  mimikaraDrills: MimikaraDrillItem[];
} | null = null;

export function loadFallbackData() {
  if (!cachedFallback) {
    const gN1 = readJsonFile<GrammarPoint[]>("grammar_n1.json").map((g) => ({
      ...g,
      level: "N1" as const,
    }));
    const gN2 = readJsonFile<GrammarPoint[]>("grammar_n2.json").map((g) => ({
      ...g,
      level: "N2" as const,
    }));
    const gN3 = readJsonFile<GrammarPoint[]>("grammar_n3.json").map((g) => ({
      ...g,
      level: "N3" as const,
    }));
    const qN1 = readJsonFile<GrammarQuizItem[]>("grammar_n1_quiz.json").map((q) => ({
      ...q,
      level: "N1" as const,
    }));
    const qN2 = readJsonFile<GrammarQuizItem[]>("grammar_n2_quiz.json").map((q) => ({
      ...q,
      level: "N2" as const,
    }));
    const qN3 = readJsonFile<GrammarQuizItem[]>("grammar_n3_quiz.json").map((q) => ({
      ...q,
      level: "N3" as const,
    }));

    const sN1 = readJsonFile<StarQuestionItem[]>("star_n1.json").map((s) => ({
      ...s,
      level: "N1" as const,
    }));
    const sN2 = readJsonFile<StarQuestionItem[]>("star_n2.json").map((s) => ({
      ...s,
      level: "N2" as const,
    }));
    const sN3 = readJsonFile<StarQuestionItem[]>("star_n3.json").map((s) => ({
      ...s,
      level: "N3" as const,
    }));

    const vN1 = [
      ...readJsonFile<VocabQuizItem[]>("vocab_n1_quiz.json"),
      ...readJsonFile<VocabQuizItem[]>("vocab_n1_extra.json"),
    ].map((v) => ({
      ...v,
      level: "N1" as const,
    }));
    const vN2 = readJsonFile<VocabQuizItem[]>("vocab_n2_quiz.json").map((v) => ({
      ...v,
      level: "N2" as const,
    }));
    const vN3 = [
      ...readJsonFile<VocabQuizItem[]>("vocab_n3_kanji.json"),
      ...readJsonFile<VocabQuizItem[]>("vocab_n3_quiz.json"),
    ].map((v) => ({
      ...v,
      level: "N3" as const,
    }));
    const mimikaraDrills = readOptionalJsonFile<MimikaraDrillItem[]>(
      "mimikara_n3_drills.json",
      []
    );

    cachedFallback = {
      starQuestions: [...sN1, ...sN2, ...sN3],
      grammarPoints: [...gN1, ...gN2, ...gN3],
      grammarQuiz: [...qN1, ...qN2, ...qN3],
      readingPassages: readJsonFile<ReadingPassage[]>("grammar_n1_reading.json"),
      tapReadings: readJsonFile<TapReadingPassage[]>("tap_reading.json"),
      vocabQuiz: [...vN1, ...vN2, ...vN3],
      mimikaraDrills,
    };
  }
  return cachedFallback;
}
