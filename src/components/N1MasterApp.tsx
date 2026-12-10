"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  Sun,
  XCircle,
  AlertTriangle,
  PlusCircle,
} from "lucide-react";
import type {
  AppDataPayload,
  GrammarPoint,
  GrammarQuizItem,
  ProgressRecord,
  ReadingPassage,
  StarQuestionItem,
  VocabQuizItem,
} from "@/lib/types";

type TabKey = "star" | "grammar" | "quiz" | "reading" | "vocab" | "review" | "admin";

const MONDAI_LABELS: Record<number, string> = {
  1: "Mondai 1 — Cách đọc Kanji",
  2: "Mondai 2 — Điền từ theo ngữ cảnh",
  3: "Mondai 3 — Từ đồng nghĩa",
  4: "Mondai 4 — Cách dùng từ",
};

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function N1MasterApp() {
  const [tab, setTab] = useState<TabKey>("grammar");
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AppDataPayload | null>(null);

  // Sync profile key (used with Neon Postgres; defaults to "default")
  const [userKey, setUserKey] = useState("default");

  // Progress state
  const [masteredGrammar, setMasteredGrammar] = useState<Set<number>>(new Set());
  const [wrongGrammar, setWrongGrammar] = useState<Set<number>>(new Set());
  const [wrongVocab, setWrongVocab] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState({ answered: 0, correct: 0 });

  // Grammar study filters
  const [gGroup, setGGroup] = useState<number>(0);
  const [gSearch, setGSearch] = useState("");
  const [gOnlyUnmastered, setGOnlyUnmastered] = useState(false);
  const [expandedGrammarId, setExpandedGrammarId] = useState<number | null>(null);

  // Grammar quiz state
  const [qGroup, setQGroup] = useState<number>(0);
  const [qOnlyWrong, setQOnlyWrong] = useState(false);
  const [qOrder, setQOrder] = useState<number[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [qSelected, setQSelected] = useState<number | null>(null);

  // Reading state
  const [rIndex, setRIndex] = useState(0);
  const [rAnswers, setRAnswers] = useState<Record<number, number>>({});
  const [rChecked, setRChecked] = useState(false);

  // Vocab quiz state
  const [vMondai, setVMondai] = useState<number>(0);
  const [vOnlyWrong, setVOnlyWrong] = useState(false);
  const [vOrder, setVOrder] = useState<number[]>([]);
  const [vIndex, setVIndex] = useState(0);
  const [vSelected, setVSelected] = useState<number | null>(null);

  // Star order (Điền sao) state
  const [starIndex, setStarIndex] = useState(0);
  const [starSlots, setStarSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [starChecked, setStarChecked] = useState(false);

  // Admin quick add & 1-click seed state
  const [seeding, setSeeding] = useState(false);
  const [adminMsg, setAdminMsg] = useState<string | null>(null);
  const [newQ, setNewQ] = useState({
    topic_id: 1,
    question: "",
    opt1: "",
    opt2: "",
    opt3: "",
    opt4: "",
    correct_option: 1,
    translation_vi: "",
    why_correct_vi: "",
    source_url: "",
  });

  // Load theme & local progress on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("n1_theme");
    if (savedTheme === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
    const savedUserKey = localStorage.getItem("n1_user_key") || "default";
    setUserKey(savedUserKey);

    try {
      setMasteredGrammar(new Set(JSON.parse(localStorage.getItem("n1_g_mastered") || "[]")));
      setWrongGrammar(new Set(JSON.parse(localStorage.getItem("n1_g_wrong") || "[]")));
      setWrongVocab(new Set(JSON.parse(localStorage.getItem("n1_v_wrong") || "[]")));
      const savedStats = JSON.parse(localStorage.getItem("n1_stats") || '{"answered":0,"correct":0}');
      setStats(savedStats);
    } catch {
      // ignore malformed localStorage
    }
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("n1_theme", next ? "dark" : "light");
      return next;
    });
  };

  const loadData = async (activeUserKey = userKey) => {
    setLoading(true);
    setError(null);
    try {
      const [dataRes, progRes] = await Promise.all([
        fetch("/api/data", { cache: "no-store" }),
        fetch(`/api/progress?userKey=${encodeURIComponent(activeUserKey)}`, { cache: "no-store" }),
      ]);
      if (!dataRes.ok) throw new Error("Không tải được dữ liệu từ API");
      const payload: AppDataPayload = await dataRes.json();
      setData(payload);

      if (progRes.ok) {
        const progJson = await progRes.json();
        if (progJson.storageMode === "neon" && Array.isArray(progJson.progress)) {
          const mg = new Set<number>();
          const wg = new Set<number>();
          const wv = new Set<number>();
          let answered = 0;
          let correct = 0;
          for (const row of progJson.progress as ProgressRecord[]) {
            const numId = Number(row.item_id);
            if (row.item_type === "grammar_point" && row.is_mastered) mg.add(numId);
            if (row.item_type === "grammar_mcq" && row.is_wrong) wg.add(numId);
            if (row.item_type === "vocab_mcq" && row.is_wrong) wv.add(numId);
            answered += Number(row.attempts || 0);
            correct += Number(row.correct_count || 0);
          }
          setMasteredGrammar(mg);
          setWrongGrammar(wg);
          setWrongVocab(wv);
          setStats({ answered, correct });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistProgress = async (payload: {
    item_type: "grammar_point" | "grammar_mcq" | "vocab_mcq";
    item_id: number;
    is_correct?: boolean;
    is_mastered?: boolean;
  }) => {
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userKey, ...payload }),
      });
    } catch {
      // keep localStorage state even if offline
    }
  };

  const toggleMastered = (id: number) => {
    setMasteredGrammar((prev) => {
      const next = new Set(prev);
      const willMaster = !next.has(id);
      if (willMaster) next.add(id);
      else next.delete(id);
      localStorage.setItem("n1_g_mastered", JSON.stringify([...next]));
      persistProgress({ item_type: "grammar_point", item_id: id, is_mastered: willMaster });
      return next;
    });
  };

  const recordAnswer = (type: "grammar_mcq" | "vocab_mcq", id: number, isCorrect: boolean) => {
    setStats((prev) => {
      const next = { answered: prev.answered + 1, correct: prev.correct + (isCorrect ? 1 : 0) };
      localStorage.setItem("n1_stats", JSON.stringify(next));
      return next;
    });

    if (type === "grammar_mcq") {
      setWrongGrammar((prev) => {
        const next = new Set(prev);
        if (isCorrect) next.delete(id);
        else next.add(id);
        localStorage.setItem("n1_g_wrong", JSON.stringify([...next]));
        return next;
      });
    } else {
      setWrongVocab((prev) => {
        const next = new Set(prev);
        if (isCorrect) next.delete(id);
        else next.add(id);
        localStorage.setItem("n1_v_wrong", JSON.stringify([...next]));
        return next;
      });
    }

    persistProgress({ item_type: type, item_id: id, is_correct: isCorrect });
  };

  // Distinct grammar topic groups
  const grammarGroups = useMemo(() => {
    if (!data) return [];
    const map = new Map<number, string>();
    for (const g of data.grammarPoints) {
      if (!map.has(g.group_id)) map.set(g.group_id, g.group_name);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [data]);

  // Filtered grammar points
  const filteredGrammar = useMemo(() => {
    if (!data) return [];
    const q = gSearch.trim().toLowerCase();
    return data.grammarPoints.filter((g) => {
      if (gGroup !== 0 && g.group_id !== gGroup) return false;
      if (gOnlyUnmastered && masteredGrammar.has(g.id)) return false;
      if (!q) return true;
      return (
        g.pattern.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        (g.explanation || "").toLowerCase().includes(q)
      );
    });
  }, [data, gGroup, gSearch, gOnlyUnmastered, masteredGrammar]);

  // Rebuild grammar quiz pool only when dataset or filter controls change
  useEffect(() => {
    if (!data) {
      setQOrder([]);
      return;
    }
    const pool = data.grammarQuiz.filter((item) => {
      if (qGroup !== 0 && item.group_id !== qGroup) return false;
      if (qOnlyWrong && !wrongGrammar.has(item.id)) return false;
      return true;
    });
    setQOrder(pool.map((x) => x.id));
    setQIndex(0);
    setQSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, qGroup, qOnlyWrong]);

  const currentGrammarQuiz: GrammarQuizItem | undefined = useMemo(() => {
    if (!data || qOrder.length === 0) return undefined;
    const id = qOrder[qIndex];
    return data.grammarQuiz.find((x) => x.id === id);
  }, [data, qOrder, qIndex]);

  // Rebuild vocab quiz pool only when dataset or filter controls change
  useEffect(() => {
    if (!data) {
      setVOrder([]);
      return;
    }
    const pool = data.vocabQuiz.filter((item) => {
      if (vMondai !== 0 && item.mondai !== vMondai) return false;
      if (vOnlyWrong && !wrongVocab.has(item.id)) return false;
      return true;
    });
    setVOrder(pool.map((x) => x.id));
    setVIndex(0);
    setVSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, vMondai, vOnlyWrong]);

  const currentVocabQuiz: VocabQuizItem | undefined = useMemo(() => {
    if (!data || vOrder.length === 0) return undefined;
    const id = vOrder[vIndex];
    return data.vocabQuiz.find((x) => x.id === id);
  }, [data, vOrder, vIndex]);

  const currentReading: ReadingPassage | undefined = data?.readingPassages[rIndex];
  const currentStar: StarQuestionItem | undefined = data?.starQuestions?.[starIndex];

  const handleSeedNeon = async () => {
    setSeeding(true);
    setAdminMsg("Đang khởi tạo bảng và nạp toàn bộ dữ liệu sạch lên Neon PostgreSQL...");
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setAdminMsg(`Lỗi nạp DB: ${json.error || "Không thể nạp dữ liệu"}`);
      } else {
        setAdminMsg(
          `Đã nạp thành công lên Neon DB: ${json.seeded.grammarPoints} ngữ pháp, ${json.seeded.grammarQuiz} quiz ngữ pháp, ${json.seeded.readingPassages} bài đọc, ${json.seeded.starQuestions} điền sao, ${json.seeded.vocabQuiz} từ vựng!`
        );
        await loadData(userKey);
      }
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : "Lỗi kết nối");
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg("Đang lưu câu hỏi vào Neon PostgreSQL...");
    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question_type: "grammar_mcq",
          topic_id: Number(newQ.topic_id),
          question: newQ.question,
          options: [newQ.opt1, newQ.opt2, newQ.opt3, newQ.opt4],
          correct_option: Number(newQ.correct_option),
          translation_vi: newQ.translation_vi,
          why_correct_vi: newQ.why_correct_vi,
          source_url: newQ.source_url,
          review_status: "published",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAdminMsg(`Lỗi: ${json.error || "Không thể lưu câu hỏi"}`);
        return;
      }
      setAdminMsg(`Đã thêm câu hỏi thành công (ID: ${json.id}). Đang nạp lại dữ liệu...`);
      setNewQ({
        topic_id: 1,
        question: "",
        opt1: "",
        opt2: "",
        opt3: "",
        opt4: "",
        correct_option: 1,
        translation_vi: "",
        why_correct_vi: "",
        source_url: "",
      });
      await loadData();
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : "Lỗi mạng");
    }
  };

  const accuracy =
    stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  return (
    <div className="min-h-screen pb-16">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              N1
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">N1 JLPT Master</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {data?.storageMode === "neon"
                  ? "Vercel + Neon PostgreSQL"
                  : "Chế độ dữ liệu JSON (sẵn sàng nối Neon DB)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-3 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-emerald-600 dark:text-emerald-400">
                Thuộc: {masteredGrammar.size}/{data?.grammarPoints.length ?? 0}
              </span>
              <span className="text-rose-600 dark:text-rose-400">
                Sai: {wrongGrammar.size + wrongVocab.size}
              </span>
              <span className="text-blue-600 dark:text-blue-400">Đúng: {accuracy}%</span>
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Đổi giao diện Sáng / Tối"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-5xl mx-auto px-4 pb-2.5 flex gap-1.5 overflow-x-auto">
          {(
            [
              { key: "star", label: "Điền Sao ★", icon: Star, count: data?.starQuestions?.length },
              { key: "grammar", label: "Ngữ pháp", icon: BookOpen, count: data?.grammarPoints.length },
              { key: "quiz", label: "Luyện Ngữ pháp", icon: GraduationCap, count: data?.grammarQuiz.length },
              { key: "reading", label: "Đọc hiểu", icon: FileText, count: data?.readingPassages.length },
              { key: "vocab", label: "Từ vựng", icon: Layers, count: data?.vocabQuiz.length },
              {
                key: "review",
                label: "Câu sai",
                icon: AlertTriangle,
                count: wrongGrammar.size + wrongVocab.size,
              },
              { key: "admin", label: "Quản lý DB", icon: Database, count: undefined },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {typeof item.count === "number" && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
        {loading && (
          <div className="p-10 text-center text-slate-500">Đang tải dữ liệu N1...</div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        {!loading && data && (
          <>
            {/* TAB 0: ĐIỀN SAO (★) */}
            {tab === "star" && (
              <div className="space-y-4">
                {!currentStar ? (
                  <div className="p-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500">
                    Chưa có dữ liệu câu hỏi Điền sao.
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Câu Điền Sao {starIndex + 1} / {data.starQuestions.length}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-semibold">
                        Chọn từ đặt vào vị trí ★
                      </span>
                    </div>

                    {/* Sentence with 4 slots */}
                    <div className="font-jp text-lg leading-loose flex flex-wrap items-center gap-2">
                      <span>{currentStar.prefix}</span>
                      {[0, 1, 2, 3].map((slotIdx) => {
                        const isStarSlot = slotIdx === currentStar.star - 1;
                        const choiceIdx = starSlots[slotIdx];
                        return (
                          <button
                            key={slotIdx}
                            disabled={starChecked}
                            onClick={() => {
                              if (choiceIdx === null) return;
                              setStarSlots((prev) => {
                                const next = [...prev];
                                next[slotIdx] = null;
                                return next;
                              });
                            }}
                            className={`min-w-[84px] px-3 py-1.5 rounded-lg border-2 text-sm font-bold transition cursor-pointer ${
                              isStarSlot
                                ? "border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200"
                                : "border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                            }`}
                          >
                            {choiceIdx !== null
                              ? currentStar.choices[choiceIdx]
                              : isStarSlot
                                ? "★"
                                : `___`}
                          </button>
                        );
                      })}
                      <span>{currentStar.suffix}</span>
                    </div>

                    {/* 4 Choices */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {currentStar.choices.map((ch, idx) => {
                        const used = starSlots.includes(idx);
                        return (
                          <button
                            key={idx}
                            disabled={used || starChecked}
                            onClick={() => {
                              const emptyIdx = starSlots.findIndex((x) => x === null);
                              if (emptyIdx === -1) return;
                              setStarSlots((prev) => {
                                const next = [...prev];
                                next[emptyIdx] = idx;
                                return next;
                              });
                            }}
                            className={`p-3 rounded-xl border font-jp text-sm font-semibold transition cursor-pointer ${
                              used
                                ? "opacity-35 border-slate-200 dark:border-slate-800"
                                : "border-slate-200 dark:border-slate-800 hover:border-blue-500 bg-slate-50 dark:bg-slate-950"
                            }`}
                          >
                            {idx + 1}. {ch}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={starChecked || starSlots[currentStar.star - 1] === null}
                        onClick={() => setStarChecked(true)}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                      >
                        Kiểm tra đáp án ★
                      </button>
                      <button
                        onClick={() => {
                          setStarSlots([null, null, null, null]);
                          setStarChecked(false);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
                      </button>
                    </div>

                    {starChecked && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
                        {starSlots[currentStar.star - 1] === currentStar.answer - 1 ? (
                          <div className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> Chính xác! Vị trí ★ là:{" "}
                            {currentStar.answer}. {currentStar.choices[currentStar.answer - 1]}
                          </div>
                        ) : (
                          <div className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5">
                            <XCircle className="w-4 h-4" /> Chưa đúng! Vị trí ★ phải là:{" "}
                            {currentStar.answer}. {currentStar.choices[currentStar.answer - 1]}
                          </div>
                        )}
                        <div className="font-jp">
                          <strong>Thứ tự đúng:</strong>{" "}
                          {currentStar.order.map((c) => currentStar.choices[c]).join(" → ")}
                        </div>
                        {currentStar.full_sentence && (
                          <div className="font-jp text-slate-700 dark:text-slate-300">
                            <strong>Câu hoàn chỉnh:</strong> {currentStar.full_sentence}
                          </div>
                        )}
                        {currentStar.meaning && (
                          <div>
                            <strong>Nghĩa:</strong> {currentStar.meaning}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={starIndex === 0}
                        onClick={() => {
                          setStarIndex((i) => Math.max(0, i - 1));
                          setStarSlots([null, null, null, null]);
                          setStarChecked(false);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        ← Câu trước
                      </button>
                      <button
                        disabled={starIndex >= data.starQuestions.length - 1}
                        onClick={() => {
                          setStarIndex((i) => Math.min(data.starQuestions.length - 1, i + 1));
                          setStarSlots([null, null, null, null]);
                          setStarChecked(false);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                      >
                        Câu tiếp theo →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* TAB 1: GRAMMAR STUDY */}
            {tab === "grammar" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      value={gSearch}
                      onChange={(e) => setGSearch(e.target.value)}
                      placeholder="Tìm mẫu ngữ pháp hoặc nghĩa tiếng Việt..."
                      className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <select
                    value={gGroup}
                    onChange={(e) => setGGroup(Number(e.target.value))}
                    className="px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-w-xs"
                  >
                    <option value={0}>Tất cả 13 chủ đề ({data.grammarPoints.length})</option>
                    {grammarGroups.map(([id, name]) => (
                      <option key={id} value={id}>
                        Nhóm {id}: {name}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer select-none px-2">
                    <input
                      type="checkbox"
                      checked={gOnlyUnmastered}
                      onChange={(e) => setGOnlyUnmastered(e.target.checked)}
                    />
                    Chưa thuộc
                  </label>
                </div>

                <div className="text-xs text-slate-500">
                  Hiển thị {filteredGrammar.length} / {data.grammarPoints.length} mẫu ngữ pháp N1
                </div>

                <div className="space-y-3">
                  {filteredGrammar.map((g: GrammarPoint) => {
                    const isOpen = expandedGrammarId === g.id;
                    const isMastered = masteredGrammar.has(g.id);
                    return (
                      <div
                        key={g.id}
                        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs"
                      >
                        <div
                          onClick={() => setExpandedGrammarId(isOpen ? null : g.id)}
                          className="p-4 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                                #{g.id}
                              </span>
                              <span className="text-xs text-slate-500">{g.group_name}</span>
                            </div>
                            <div className="font-jp text-lg font-bold text-slate-900 dark:text-white">
                              {g.pattern}
                            </div>
                            <div className="text-sm text-slate-700 dark:text-slate-300">
                              {g.meaning}
                            </div>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMastered(g.id);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition cursor-pointer ${
                              isMastered
                                ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                            }`}
                          >
                            {isMastered ? "✓ Đã thuộc" : "Đánh dấu thuộc"}
                          </button>
                        </div>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3 text-sm">
                            {g.core && (
                              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900 text-amber-900 dark:text-amber-200">
                                <strong>Cốt lõi:</strong> {g.core}
                              </div>
                            )}
                            {g.structure && (
                              <div>
                                <div className="text-xs font-bold uppercase text-slate-500 mb-1">
                                  Cấu trúc
                                </div>
                                <pre className="font-jp whitespace-pre-wrap p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
                                  {g.structure}
                                </pre>
                              </div>
                            )}
                            {g.explanation && (
                              <div>
                                <div className="text-xs font-bold uppercase text-slate-500 mb-1">
                                  Giải thích & Cách dùng
                                </div>
                                <p className="whitespace-pre-line text-slate-700 dark:text-slate-300">
                                  {g.explanation}
                                </p>
                              </div>
                            )}
                            {g.examples?.length > 0 && (
                              <div>
                                <div className="text-xs font-bold uppercase text-slate-500 mb-1.5">
                                  Ví dụ
                                </div>
                                <div className="space-y-1.5">
                                  {g.examples.map((ex, idx) => (
                                    <div
                                      key={idx}
                                      className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                                    >
                                      <div className="font-jp font-medium">{ex.jp}</div>
                                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                                        {ex.vi}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {g.comparison && (
                              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900">
                                <div className="text-xs font-bold uppercase text-blue-700 dark:text-blue-300 mb-1">
                                  So sánh mẫu dễ nhầm lẫn
                                </div>
                                <p className="whitespace-pre-line text-xs text-slate-700 dark:text-slate-300">
                                  {g.comparison}
                                </p>
                              </div>
                            )}
                            {g.notes && (
                              <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-pre-line">
                                <strong>Ghi chú:</strong> {g.notes}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: GRAMMAR QUIZ */}
            {tab === "quiz" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      value={qGroup}
                      onChange={(e) => setQGroup(Number(e.target.value))}
                      className="px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                    >
                      <option value={0}>Tất cả chủ đề ({data.grammarQuiz.length} câu)</option>
                      {grammarGroups.map(([id, name]) => (
                        <option key={id} value={id}>
                          Nhóm {id}: {name}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={qOnlyWrong}
                        onChange={(e) => setQOnlyWrong(e.target.checked)}
                      />
                      Chỉ câu sai ({wrongGrammar.size})
                    </label>
                  </div>
                  <button
                    onClick={() => {
                      setQOrder((prev) => shuffleArray(prev));
                      setQIndex(0);
                      setQSelected(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Xáo trộn
                  </button>
                </div>

                {!currentGrammarQuiz ? (
                  <div className="p-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500">
                    Không có câu hỏi nào khớp bộ lọc hiện tại.
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Câu {qIndex + 1} / {qOrder.length} (Nhóm {currentGrammarQuiz.group_id})
                      </span>
                      {wrongGrammar.has(currentGrammarQuiz.id) && (
                        <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-semibold">
                          Đang trong sổ câu sai
                        </span>
                      )}
                    </div>

                    <div className="font-jp text-lg sm:text-xl font-bold leading-relaxed">
                      {currentGrammarQuiz.question}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentGrammarQuiz.options.map((opt, idx) => {
                        const optNum = idx + 1;
                        const isPicked = qSelected === optNum;
                        const isCorrectOpt = currentGrammarQuiz.correct_option === optNum;
                        let style =
                          "border-slate-200 dark:border-slate-800 hover:border-blue-500 bg-slate-50 dark:bg-slate-950";
                        if (qSelected !== null) {
                          if (isCorrectOpt) {
                            style =
                              "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200";
                          } else if (isPicked) {
                            style =
                              "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200";
                          }
                        }
                        return (
                          <button
                            key={idx}
                            disabled={qSelected !== null}
                            onClick={() => {
                              setQSelected(optNum);
                              recordAnswer("grammar_mcq", currentGrammarQuiz.id, isCorrectOpt);
                            }}
                            className={`p-3.5 rounded-xl border text-left font-jp text-base font-medium transition flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                          >
                            <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                              {optNum}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {qSelected !== null && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 text-sm">
                        <div className="flex items-center gap-2 font-bold">
                          {qSelected === currentGrammarQuiz.correct_option ? (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> Chính xác!
                            </span>
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                              <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là số{" "}
                              {currentGrammarQuiz.correct_option}
                            </span>
                          )}
                        </div>

                        {currentGrammarQuiz.completed_sentence && (
                          <div className="font-jp text-slate-800 dark:text-slate-200">
                            <strong>Câu hoàn chỉnh:</strong> {currentGrammarQuiz.completed_sentence}
                          </div>
                        )}
                        {currentGrammarQuiz.translation && (
                          <div>
                            <strong>Dịch tiếng Việt:</strong> {currentGrammarQuiz.translation}
                          </div>
                        )}
                        {currentGrammarQuiz.explanation && (
                          <div className="whitespace-pre-line text-slate-700 dark:text-slate-300">
                            <strong>Giải thích:</strong> {currentGrammarQuiz.explanation}
                          </div>
                        )}
                        {currentGrammarQuiz.detailed_explanation?.why_others_wrong &&
                          Object.keys(currentGrammarQuiz.detailed_explanation.why_others_wrong)
                            .length > 0 && (
                            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                              <div className="text-xs font-bold uppercase text-slate-500">
                                Phân tích các đáp án sai
                              </div>
                              {Object.entries(
                                currentGrammarQuiz.detailed_explanation.why_others_wrong
                              ).map(([k, v]) => (
                                <div key={k} className="text-xs text-slate-600 dark:text-slate-400">
                                  <strong>Đáp án {k}:</strong> {v}
                                </div>
                              ))}
                            </div>
                          )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={qIndex === 0}
                        onClick={() => {
                          setQIndex((i) => Math.max(0, i - 1));
                          setQSelected(null);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        ← Câu trước
                      </button>
                      <button
                        disabled={qIndex >= qOrder.length - 1}
                        onClick={() => {
                          setQIndex((i) => Math.min(qOrder.length - 1, i + 1));
                          setQSelected(null);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                      >
                        Câu tiếp theo →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: READING */}
            {tab === "reading" && currentReading && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {data.readingPassages.map((p, idx) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setRIndex(idx);
                        setRAnswers({});
                        setRChecked(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        rIndex === idx
                          ? "bg-blue-600 text-white"
                          : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      Bài {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <h2 className="font-bold text-lg">{currentReading.title}</h2>
                  <div className="font-jp whitespace-pre-line leading-8 text-base p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    {currentReading.passage}
                  </div>

                  <div className="space-y-4">
                    {currentReading.questions.map((rq) => {
                      const picked = rAnswers[rq.slot];
                      return (
                        <div
                          key={rq.slot}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5"
                        >
                          <div className="font-bold text-sm">Chỗ trống ({rq.slot})</div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {rq.options.map((opt, idx) => {
                              const optNum = idx + 1;
                              const isPicked = picked === optNum;
                              const isRight = rq.correct_option === optNum;
                              let cls =
                                "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950";
                              if (rChecked) {
                                if (isRight) cls = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50";
                                else if (isPicked) cls = "border-rose-500 bg-rose-50 dark:bg-rose-950/50";
                              } else if (isPicked) {
                                cls = "border-blue-600 bg-blue-50 dark:bg-blue-950/50";
                              }
                              return (
                                <button
                                  key={idx}
                                  disabled={rChecked}
                                  onClick={() =>
                                    setRAnswers((prev) => ({ ...prev, [rq.slot]: optNum }))
                                  }
                                  className={`p-2.5 rounded-lg border text-left font-jp text-sm cursor-pointer ${cls}`}
                                >
                                  {optNum}. {opt}
                                </button>
                              );
                            })}
                          </div>
                          {rChecked && rq.explanation && (
                            <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-lg whitespace-pre-line">
                              <strong>Giải thích:</strong> {rq.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setRChecked(true)}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Chấm điểm bài đọc
                    </button>
                    <button
                      onClick={() => {
                        setRAnswers({});
                        setRChecked(false);
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: VOCAB QUIZ */}
            {tab === "vocab" && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap gap-2 items-center">
                    <select
                      value={vMondai}
                      onChange={(e) => setVMondai(Number(e.target.value))}
                      className="px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                    >
                      <option value={0}>Tất cả Mondai ({data.vocabQuiz.length} câu)</option>
                      {[1, 2, 3, 4].map((m) => (
                        <option key={m} value={m}>
                          {MONDAI_LABELS[m]}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vOnlyWrong}
                        onChange={(e) => setVOnlyWrong(e.target.checked)}
                      />
                      Chỉ câu sai ({wrongVocab.size})
                    </label>
                  </div>
                  <button
                    onClick={() => {
                      setVOrder((prev) => shuffleArray(prev));
                      setVIndex(0);
                      setVSelected(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5" /> Xáo trộn
                  </button>
                </div>

                {!currentVocabQuiz ? (
                  <div className="p-8 text-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500">
                    Không có câu từ vựng nào khớp bộ lọc.
                  </div>
                ) : (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Câu {vIndex + 1} / {vOrder.length} · Mondai {currentVocabQuiz.mondai}{" "}
                        {currentVocabQuiz.exam_period ? `(${currentVocabQuiz.exam_period})` : ""}
                      </span>
                      {currentVocabQuiz.target_word && (
                        <span className="font-jp font-bold text-blue-600 dark:text-blue-400">
                          Từ khóa: {currentVocabQuiz.target_word}
                        </span>
                      )}
                    </div>

                    <div className="font-jp text-lg sm:text-xl font-bold leading-relaxed">
                      {currentVocabQuiz.question}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentVocabQuiz.options.map((opt, idx) => {
                        const optNum = idx + 1;
                        const isPicked = vSelected === optNum;
                        const isCorrectOpt = currentVocabQuiz.correct_option === optNum;
                        let style =
                          "border-slate-200 dark:border-slate-800 hover:border-blue-500 bg-slate-50 dark:bg-slate-950";
                        if (vSelected !== null) {
                          if (isCorrectOpt) {
                            style =
                              "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200";
                          } else if (isPicked) {
                            style =
                              "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200";
                          }
                        }
                        return (
                          <button
                            key={idx}
                            disabled={vSelected !== null}
                            onClick={() => {
                              setVSelected(optNum);
                              recordAnswer("vocab_mcq", currentVocabQuiz.id, isCorrectOpt);
                            }}
                            className={`p-3.5 rounded-xl border text-left font-jp text-base font-medium transition flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                          >
                            <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                              {optNum}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {vSelected !== null && (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
                        <div className="flex items-center gap-2 font-bold">
                          {vSelected === currentVocabQuiz.correct_option ? (
                            <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" /> Chính xác!
                            </span>
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                              <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là số{" "}
                              {currentVocabQuiz.correct_option}
                            </span>
                          )}
                        </div>
                        {currentVocabQuiz.translation && (
                          <div>
                            <strong>Nghĩa:</strong> {currentVocabQuiz.translation}
                          </div>
                        )}
                        {currentVocabQuiz.explanation && (
                          <div className="whitespace-pre-line text-slate-700 dark:text-slate-300">
                            <strong>Giải thích:</strong> {currentVocabQuiz.explanation}
                          </div>
                        )}
                        {currentVocabQuiz.grammar_analysis && (
                          <div className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-line">
                            <strong>Phân tích thêm:</strong> {currentVocabQuiz.grammar_analysis}
                          </div>
                        )}
                        {currentVocabQuiz.note && (
                          <div className="text-xs text-amber-700 dark:text-amber-300">
                            <strong>Lưu ý:</strong> {currentVocabQuiz.note}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        disabled={vIndex === 0}
                        onClick={() => {
                          setVIndex((i) => Math.max(0, i - 1));
                          setVSelected(null);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        ← Câu trước
                      </button>
                      <button
                        disabled={vIndex >= vOrder.length - 1}
                        onClick={() => {
                          setVIndex((i) => Math.min(vOrder.length - 1, i + 1));
                          setVSelected(null);
                        }}
                        className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                      >
                        Câu tiếp theo →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: WRONG ANSWERS REVIEW */}
            {tab === "review" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Câu Ngữ pháp đang sai</div>
                    <div className="text-2xl font-bold text-rose-600 mt-1">{wrongGrammar.size}</div>
                    <button
                      disabled={wrongGrammar.size === 0}
                      onClick={() => {
                        setQGroup(0);
                        setQOnlyWrong(true);
                        setTab("quiz");
                      }}
                      className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white disabled:opacity-40 cursor-pointer"
                    >
                      Ôn lại câu sai Ngữ pháp
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Câu Từ vựng đang sai</div>
                    <div className="text-2xl font-bold text-amber-600 mt-1">{wrongVocab.size}</div>
                    <button
                      disabled={wrongVocab.size === 0}
                      onClick={() => {
                        setVMondai(0);
                        setVOnlyWrong(true);
                        setTab("vocab");
                      }}
                      className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white disabled:opacity-40 cursor-pointer"
                    >
                      Ôn lại câu sai Từ vựng
                    </button>
                  </div>
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500">Tổng lượt làm & Độ chính xác</div>
                    <div className="text-2xl font-bold text-emerald-600 mt-1">
                      {stats.answered} lượt ({accuracy}%)
                    </div>
                    <div className="text-xs text-slate-500 mt-3">
                      Ngữ pháp đã thuộc: {masteredGrammar.size}/{data.grammarPoints.length}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: ADMIN & DATABASE STATUS */}
            {tab === "admin" && (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h2 className="font-bold text-base">Trạng thái Database & Đồng bộ</h2>
                      <p className="text-xs text-slate-500">
                        Chế độ hiện tại:{" "}
                        <strong className="text-blue-600 dark:text-blue-400">
                          {data.storageMode === "neon"
                            ? "Neon PostgreSQL (trên Vercel)"
                            : "JSON Fallback (chưa gắn DATABASE_URL)"}
                        </strong>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={seeding}
                        onClick={handleSeedNeon}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" />
                        {seeding ? "Đang nạp Neon DB..." : "Khởi tạo & Nạp dữ liệu chuẩn lên Neon DB"}
                      </button>
                      <button
                        onClick={() => loadData(userKey)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Tải lại
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="text-xs font-semibold">Mã hồ sơ đồng bộ (User Key):</label>
                    <input
                      value={userKey}
                      onChange={(e) => setUserKey(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      placeholder="vd: kian-n1"
                    />
                    <button
                      onClick={() => {
                        localStorage.setItem("n1_user_key", userKey);
                        loadData(userKey);
                      }}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white cursor-pointer"
                    >
                      Lưu & Đồng bộ
                    </button>
                  </div>
                </div>

                {/* Quick Add Grammar Question to Neon DB */}
                <form
                  onSubmit={handleCreateQuestion}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center gap-2 font-bold text-base">
                    <PlusCircle className="w-4 h-4 text-blue-600" />
                    Thêm câu hỏi Ngữ pháp N1 mới (tự kiểm tra trùng lặp SHA-256)
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold mb-1">Chủ đề (1–13)</label>
                      <select
                        value={newQ.topic_id}
                        onChange={(e) => setNewQ({ ...newQ, topic_id: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      >
                        {grammarGroups.map(([id, name]) => (
                          <option key={id} value={id}>
                            Nhóm {id}: {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Đáp án đúng (1–4)</label>
                      <select
                        value={newQ.correct_option}
                        onChange={(e) =>
                          setNewQ({ ...newQ, correct_option: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            Đáp án {n}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <textarea
                    required
                    rows={2}
                    value={newQ.question}
                    onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                    placeholder="Câu hỏi tiếng Nhật (vd: 彼女は電話を切る（　）、部屋を飛び出した。)"
                    className="w-full p-2.5 text-sm font-jp rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(["opt1", "opt2", "opt3", "opt4"] as const).map((field, idx) => (
                      <input
                        key={field}
                        required
                        value={newQ[field]}
                        onChange={(e) => setNewQ({ ...newQ, [field]: e.target.value })}
                        placeholder={`Lựa chọn ${idx + 1}`}
                        className="px-3 py-2 text-sm font-jp rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                      />
                    ))}
                  </div>

                  <input
                    value={newQ.translation_vi}
                    onChange={(e) => setNewQ({ ...newQ, translation_vi: e.target.value })}
                    placeholder="Dịch tiếng Việt"
                    className="w-full px-3 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />

                  <textarea
                    rows={2}
                    value={newQ.why_correct_vi}
                    onChange={(e) => setNewQ({ ...newQ, why_correct_vi: e.target.value })}
                    placeholder="Giải thích tại sao đáp án đúng và các đáp án khác sai..."
                    className="w-full p-2.5 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />

                  <input
                    value={newQ.source_url}
                    onChange={(e) => setNewQ({ ...newQ, source_url: e.target.value })}
                    placeholder="URL nguồn (để theo dõi bản quyền, tùy chọn)"
                    className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  />

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                  >
                    Lưu câu hỏi vào PostgreSQL
                  </button>

                  {adminMsg && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">{adminMsg}</div>
                  )}
                </form>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
