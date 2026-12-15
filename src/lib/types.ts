export interface RubyToken {
  t: string;
  r?: string;
  hv?: string;
}

export interface GrammarExample {
  jp: string;
  vi: string;
  ruby?: RubyToken[];
}

export interface GrammarPoint {
  id: number;
  level?: "N1" | "N2" | "N3" | "N4" | "N5";
  group_id: number;
  group_name: string;
  pattern: string;
  meaning: string;
  core?: string;
  structure?: string;
  explanation?: string;
  examples: GrammarExample[];
  comparison?: string;
  notes?: string;
}

export interface QuestionExplanation {
  translation_vi?: string;
  why_correct_vi?: string;
  why_others_wrong?: Record<string, string>;
  grammar_breakdown_vi?: string;
  note_vi?: string;
  comparison_vi?: string;
  ai_model?: string;
  verified_by_human?: boolean;
}

export interface GrammarQuizItem {
  id: number;
  level?: "N1" | "N2" | "N3" | "N4" | "N5";
  group_id: number;
  question_number?: number;
  question: string;
  options: string[];
  correct_option: number; // 1..4
  completed_sentence?: string;
  translation?: string;
  explanation?: string;
  detailed_explanation?: QuestionExplanation;
  review_status?: string;
  source_url?: string;
}

export interface ReadingQuestion {
  slot: number;
  options: string[];
  correct_option: number; // 1..4
  answer_text?: string;
  explanation?: string;
}

export interface ReadingSentence {
  jp?: string;
  vi?: string;
}

export interface ReadingPassage {
  id: number;
  title: string;
  passage: string;
  questions: ReadingQuestion[];
  sentences?: ReadingSentence[];
}

export interface VocabQuizItem {
  id: number;
  level?: "N1" | "N2" | "N3" | "N4" | "N5";
  mondai: number;
  exam_period?: string;
  q_num?: number;
  target_word?: string;
  question: string;
  options: string[];
  correct_option: number; // 1..4
  translation?: string;
  explanation?: string;
  note?: string;
  grammar_analysis?: string;
}

export interface ProgressRecord {
  item_type: "grammar_point" | "grammar_mcq" | "vocab_mcq" | "star_order";
  item_id: string;
  box: number;
  attempts: number;
  correct_count: number;
  wrong_count: number;
  is_mastered: boolean;
  is_wrong: boolean;
  next_review_at?: string | null;
}

export interface StudyLog {
  study_date: string;
  total_answered: number;
  total_correct: number;
}

export interface StarQuestionItem {
  id: number;
  level?: "N1" | "N2" | "N3";
  part: number;
  prefix: string;
  suffix: string;
  choices: string[];
  order: number[]; // 0-based indices into choices
  star: number; // 1..4 position of ★
  answer: number; // 1..4 choice number at ★
  full_sentence?: string;
  meaning?: string;
  explanation?: string;
}

export interface TapReadingSegment {
  text: string;
  meaning?: string;
  reading?: string;
  note?: string;
}

export interface TapReadingPassage {
  id: number;
  level: "N4" | "N3" | "N2" | "N1";
  title: string;
  paragraphs: TapReadingSegment[][];
  fullTranslation: string;
  takeaway?: string;
  glossary?: string[];
}

export interface DokkaiQuestion {
  q_num: number;
  question: string;
  options: string[];
  correct_option: number; // 1..4
  explanation?: string;
}

export interface DokkaiHighlight {
  term: string;
  reading?: string;
  meaning: string;
  kind: "vocab" | "grammar" | "note";
}

export interface DokkaiPassage {
  id: number;
  level: "N1" | "N2" | "N3";
  category: "short" | "medium" | "long" | "comparison" | "info";
  source: string;
  title: string;
  passage: string;
  translation?: string;
  analysis?: string;
  tip?: string;
  highlights?: DokkaiHighlight[];
  questions: DokkaiQuestion[];
}

export interface MimikaraDrillItem {
  id: number;
  level: "N3" | "N2" | "N1";
  test_set: string;
  kind: "particle" | "conjugation";
  q_num: number;
  question: string;
  hint_word?: string;
  answer: string;
  choices: string[];
  completed_sentence: string;
  pattern: string;
  translation: string;
  explanation: string;
}

export interface AppDataPayload {
  storageMode: "neon" | "json_fallback";
  starQuestions: StarQuestionItem[];
  grammarPoints: GrammarPoint[];
  grammarQuiz: GrammarQuizItem[];
  readingPassages: ReadingPassage[];
  tapReadings: TapReadingPassage[];
  vocabQuiz: VocabQuizItem[];
  mimikaraDrills?: MimikaraDrillItem[];
}
