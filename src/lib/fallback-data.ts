import fs from "node:fs";
import path from "node:path";
import type {
  GrammarPoint,
  GrammarQuizItem,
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

let cachedFallback: {
  starQuestions: StarQuestionItem[];
  grammarPoints: GrammarPoint[];
  grammarQuiz: GrammarQuizItem[];
  readingPassages: ReadingPassage[];
  tapReadings: TapReadingPassage[];
  vocabQuiz: VocabQuizItem[];
} | null = null;

export function loadFallbackData() {
  if (!cachedFallback) {
    cachedFallback = {
      starQuestions: readJsonFile<StarQuestionItem[]>("star_n1.json"),
      grammarPoints: readJsonFile<GrammarPoint[]>("grammar_n1.json"),
      grammarQuiz: readJsonFile<GrammarQuizItem[]>("grammar_n1_quiz.json"),
      readingPassages: readJsonFile<ReadingPassage[]>("grammar_n1_reading.json"),
      tapReadings: readJsonFile<TapReadingPassage[]>("tap_reading.json"),
      vocabQuiz: readJsonFile<VocabQuizItem[]>("vocab_n1_quiz.json"),
    };
  }
  return cachedFallback;
}
