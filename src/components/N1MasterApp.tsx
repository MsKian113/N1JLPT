"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BellOff,
  BookOpen,
  CheckCircle2,
  Database,
  FileText,
  GraduationCap,
  Layers,
  Moon,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  Shuffle,
  Sprout,
  Star,
  Sun,
  Target,
  XCircle,
  Repeat,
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
import GrammarDetailView from "./GrammarDetailView";
import GrammarFlashcardSRS, { type SrsCardState } from "./GrammarFlashcardSRS";
import GrammarEditModal from "./GrammarEditModal";
import { computeNextSrsState, getLocalDateKey, getSrsBadge, type SrsRating } from "@/lib/srs";
import TapReadingView from "./TapReadingView";
import DokkaiPracticeView from "./DokkaiPracticeView";
import StarStrategyGuide from "./StarStrategyGuide";
import OverviewDashboard, {
  ACTIONS_PER_WATER,
  GARDEN_RESET_VERSION,
  type StudyActivity,
} from "./OverviewDashboard";
import {
  STRICT_BOSS_ROUND_MIN,
  STRICT_BOSS_TOTAL_MIN,
  STRICT_PASS_STAGE_PCT,
  STRICT_STORAGE_KEY,
  bossKey,
  createEmptyStrictState,
  getBossProgress,
  getStageProgress,
  mergeStrictStates,
  recordWrongInBank,
  stageKey,
  type JlptLevel,
  type RoadmapConfig,
  type StrictGameState,
} from "@/lib/strict-mode";
import AiTranslateButton from "./AiTranslateButton";
import RubyText from "./RubyText";
import MaziiDictModal from "./MaziiDictModal";
import { GrammarQuizStepHint, GrammarQuizStrategyGuide } from "./GrammarQuizStrategyGuide";
import MimikaraDrillView from "./MimikaraDrillView";

type PillarKey = "overview" | "learn" | "practice" | "review";
type LearnSubKey = "flashcard" | "browse";
type PracticeMode =
  | "hub"
  | "star"
  | "vocab"
  | "reading"
  | "quiz"
  | "tap_reading"
  | "dokkai"
  | "mimikara";

const MONDAI_NAMES: Record<"N1" | "N2" | "N3", Record<number, string>> = {
  N1: {
    1: "Mondai 1 — Cách đọc & Chữ Hán",
    2: "Mondai 2 — Điền từ theo ngữ cảnh",
    3: "Mondai 3 — Từ gần / đồng nghĩa",
    4: "Mondai 4 — Cách dùng từ (Dùng pháp)",
  },
  N2: {
    5: "Mondai 5 — Từ đồng nghĩa N2",
    6: "Mondai 6 — Cách dùng từ N2 (Dùng pháp)",
  },
  N3: {
    1: "Mondai 1 — Cách đọc Kanji N3",
    2: "Mondai 2 — Chọn Chữ Hán N3",
    4: "Mondai 4 — Từ đồng nghĩa N3",
    5: "Mondai 5 — Cách dùng từ N3",
  },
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
  // 3-Pillar Navigation matching approved mockup
  const [pillar, setPillar] = useState<PillarKey>("overview");
  const [learnSub, setLearnSub] = useState<LearnSubKey>("flashcard");
  const [practiceMode, setPracticeMode] = useState<PracticeMode>("hub");

  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [practiceReady, setPracticeReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AppDataPayload | null>(null);

  const [userKey, setUserKey] = useState("default");

  // Progress & SRS state
  const [masteredGrammar, setMasteredGrammar] = useState<Set<number>>(new Set());
  const [srsMap, setSrsMap] = useState<Record<number, SrsCardState>>({});
  const [wrongGrammar, setWrongGrammar] = useState<Set<number>>(new Set());
  const [wrongVocab, setWrongVocab] = useState<Set<number>>(new Set());
  const [wrongStar, setWrongStar] = useState<Set<number>>(new Set());
  const [stats, setStats] = useState({ answered: 0, correct: 0 });
  const [activity, setActivity] = useState<StudyActivity>({
    dates: [],
    todayDate: "",
    todayCount: 0,
    waterUsed: 0,
  });
  const [activityReady, setActivityReady] = useState(false);
  const [remoteSyncDone, setRemoteSyncDone] = useState(false);
  const [strictState, setStrictState] = useState<StrictGameState>(createEmptyStrictState);

  // Focus Mode (Chế độ Tập Trung — ẩn menu + Wake Lock + Pomodoro)
  const [focusActive, setFocusActive] = useState(false);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);

  // Grammar browse filters
  const [gLevel, setGLevel] = useState<"N1" | "N2" | "N3">("N3");
  const [gGroup, setGGroup] = useState<number>(0);
  const [gSearch, setGSearch] = useState("");
  const [gOnlyUnmastered, setGOnlyUnmastered] = useState(false);
  const [activeGrammarId, setActiveGrammarId] = useState<number | null>(null);
  const [editingGrammar, setEditingGrammar] = useState<GrammarPoint | null>(null);
  const [overrideIds, setOverrideIds] = useState<Set<number>>(new Set());
  const [dictOpen, setDictOpen] = useState(false);
  const [dictQuery, setDictQuery] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onLookup = (ev: Event) => {
      const detail = (ev as CustomEvent<{ query?: string }>).detail;
      setDictQuery(detail?.query || "");
      setDictOpen(true);
    };
    window.addEventListener("jlpt-dict-lookup", onLookup);
    return () => window.removeEventListener("jlpt-dict-lookup", onLookup);
  }, []);

  const openGrammarDetail = (id: number) => {
    setActiveGrammarId(id);
    if (typeof window !== "undefined") {
      window.history.pushState({ grammarId: id }, "", `#grammar-${id}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = (ev: PopStateEvent) => {
      const state = ev.state as { grammarId?: number | null } | null;
      if (state && typeof state.grammarId === "number") {
        setPillar("learn");
        setActiveGrammarId(state.grammarId);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const m = window.location.hash.match(/^#grammar-(\d+)$/);
        if (m) {
          setPillar("learn");
          setActiveGrammarId(Number(m[1]));
        } else {
          setActiveGrammarId(null);
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Star order (Điền sao N1: 320, N2: 240, N3: 260) state
  const [starLevel, setStarLevel] = useState<"N1" | "N2" | "N3">("N1");
  const [starPart, setStarPart] = useState<number>(0);
  const [starOnlyWrong, setStarOnlyWrong] = useState(false);
  const [starOrder, setStarOrder] = useState<number[]>([]);
  const [starIndex, setStarIndex] = useState(0);
  const [starSlots, setStarSlots] = useState<(number | null)[]>([null, null, null, null]);
  const [starActiveSlot, setStarActiveSlot] = useState<number | null>(0);
  const [starChecked, setStarChecked] = useState(false);

  // Grammar quiz (N3: 420, N2: 110, N1: 130) state
  const [qLevel, setQLevel] = useState<"N1" | "N2" | "N3">("N3");
  const [qGroup, setQGroup] = useState<number>(0);
  const [qOnlyWrong, setQOnlyWrong] = useState(false);
  const [qOrder, setQOrder] = useState<number[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [qSelected, setQSelected] = useState<number | null>(null);
  const [qEliminated, setQEliminated] = useState<Set<number>>(new Set());

  // Reading (5) state
  const [rIndex, setRIndex] = useState(0);
  const [rAnswers, setRAnswers] = useState<Record<number, number>>({});
  const [rChecked, setRChecked] = useState(false);

  // Vocab quiz (N1: 1260, N2: 249, N3: 658) state
  const [vLevel, setVLevel] = useState<"N1" | "N2" | "N3">("N1");
  const [vMondai, setVMondai] = useState<number>(0);
  const [vOnlyWrong, setVOnlyWrong] = useState(false);
  const [vOrder, setVOrder] = useState<number[]>([]);
  const [vIndex, setVIndex] = useState(0);
  const [vSelected, setVSelected] = useState<number | null>(null);

  // Admin quick add question state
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

  // Load local settings & progress on mount
  useEffect(() => {
    if (localStorage.getItem("n1_theme") === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
    setUserKey(localStorage.getItem("n1_user_key") || "default");
    try {
      setMasteredGrammar(new Set(JSON.parse(localStorage.getItem("n1_g_mastered") || "[]")));
      setSrsMap(JSON.parse(localStorage.getItem("n1_srs_cards") || "{}"));
      setWrongGrammar(new Set(JSON.parse(localStorage.getItem("n1_g_wrong") || "[]")));
      setWrongVocab(new Set(JSON.parse(localStorage.getItem("n1_v_wrong") || "[]")));
      setWrongStar(new Set(JSON.parse(localStorage.getItem("n1_s_wrong") || "[]")));
      setStats(JSON.parse(localStorage.getItem("n1_stats") || '{"answered":0,"correct":0}'));
      const todayKey = getLocalDateKey();
      const utcTodayKey = new Date().toISOString().slice(0, 10);
      const savedAct = JSON.parse(localStorage.getItem("n1_study_activity") || "null");
      if (savedAct && Array.isArray(savedAct.dates)) {
        const mergedDates = new Set<string>(savedAct.dates);
        // Khôi phục ngày học nếu trước đó bị lưu lệch sang ngày UTC (người dùng ở VN/Nhật)
        const wasSameSessionDay =
          savedAct.todayDate === todayKey || savedAct.todayDate === utcTodayKey;
        if (wasSameSessionDay && Number(savedAct.todayCount || 0) > 0) {
          mergedDates.add(todayKey);
        }
        if (savedAct.lastWateredDate === utcTodayKey) {
          mergedDates.add(todayKey);
        }
        const savedTodayCount = wasSameSessionDay ? Number(savedAct.todayCount || 0) : 0;
        const savedWaterPoints =
          typeof savedAct.waterPoints === "number"
            ? savedAct.waterPoints
            : Math.min(ACTIONS_PER_WATER - 1, savedTodayCount);
        const migratedLastWatered =
          savedAct.lastWateredDate === utcTodayKey ? todayKey : savedAct.lastWateredDate || "";
        const wateredSet = new Set<string>(
          Array.isArray(savedAct.wateredDates) ? savedAct.wateredDates : []
        );
        if (migratedLastWatered) wateredSet.add(migratedLastWatered);
        const savedVer = Number(savedAct.gardenResetVersion || 0);
        const needsLocalReset = savedVer < GARDEN_RESET_VERSION;
        const hydrated: StudyActivity = {
          dates: Array.from(mergedDates).sort(),
          wateredDates: needsLocalReset ? [] : Array.from(wateredSet).sort(),
          todayDate: todayKey,
          todayCount: savedTodayCount,
          waterUsed: needsLocalReset ? 0 : Number(savedAct.waterUsed || 0),
          waterPoints: needsLocalReset ? 0 : savedWaterPoints,
          lastWateredDate: needsLocalReset ? "" : migratedLastWatered,
          todayWaterCount:
            needsLocalReset || migratedLastWatered !== todayKey
              ? 0
              : Number(savedAct.todayWaterCount || 0),
          gardenResetVersion: GARDEN_RESET_VERSION,
        };
        setActivity(hydrated);
        localStorage.setItem("n1_study_activity", JSON.stringify(hydrated));
      } else {
        setActivity({
          dates: [],
          wateredDates: [],
          todayDate: todayKey,
          todayCount: 0,
          waterUsed: 0,
          waterPoints: 0,
          lastWateredDate: "",
          todayWaterCount: 0,
          gardenResetVersion: GARDEN_RESET_VERSION,
        });
      }
      const savedStrict = JSON.parse(localStorage.getItem(STRICT_STORAGE_KEY) || "null");
      if (savedStrict && typeof savedStrict === "object") {
        setStrictState(mergeStrictStates(savedStrict as StrictGameState, null));
      }
    } catch {
      // ignore malformed localStorage
    } finally {
      setActivityReady(true);
    }
  }, []);

  // Focus Mode: đếm ngược Pomodoro + giữ sáng màn hình (Screen Wake Lock)
  useEffect(() => {
    if (!focusActive) return;
    let wakeLock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
    };
    if (nav.wakeLock) {
      nav.wakeLock
        .request("screen")
        .then((wl) => {
          wakeLock = wl;
        })
        .catch(() => {
          // ignore unsupported / battery saver
        });
    }
    const timer = setInterval(() => {
      setFocusSecondsLeft((s) => {
        if (s <= 1) {
          setFocusActive(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timer);
      if (wakeLock) void wakeLock.release();
    };
  }, [focusActive]);

  // Kiểm tra nhắc học hằng ngày trên trình duyệt (mỗi 60s)
  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const checkReminder = () => {
      try {
        const raw = localStorage.getItem("n1_daily_reminder");
        if (!raw) return;
        const { enabled, time } = JSON.parse(raw);
        if (!enabled || !time || Notification.permission !== "granted") return;
        const now = new Date();
        const curHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        const todayKey = getLocalDateKey(now);
        const lastNotified = localStorage.getItem("n1_last_reminder_date");
        if (curHHMM >= time && lastNotified !== todayKey) {
          localStorage.setItem("n1_last_reminder_date", todayKey);
          new Notification("🌱 Đến giờ học JLPT & tưới cây!", {
            body: "Ôn 20 mẫu ngữ pháp Flashcard SRS hôm nay để nhận 1 bình nước tưới cây nhé!",
          });
        }
      } catch {
        // ignore
      }
    };
    checkReminder();
    const id = setInterval(checkReminder, 60_000);
    return () => clearInterval(id);
  }, []);

  const persistAppState = async (
    payload: {
      srsMap?: Record<number, SrsCardState>;
      activity?: StudyActivity;
      strictState?: StrictGameState;
    },
    activeUserKey = userKey
  ) => {
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync_state",
          userKey: activeUserKey,
          ...payload,
        }),
      });
    } catch {
      // ignore offline
    }
  };

  const updateStrictState = (updater: (prev: StrictGameState) => StrictGameState) => {
    setStrictState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STRICT_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota
      }
      void persistAppState({ strictState: next });
      return next;
    });
  };

  const handleStrictCompleteLesson = (level: JlptLevel, groupId: number) => {
    updateStrictState((prev) => {
      const k = stageKey(level, groupId);
      const cur = getStageProgress(prev, level, groupId);
      return {
        ...prev,
        stages: {
          ...prev.stages,
          [k]: {
            ...cur,
            lessonCompleted: true,
          },
        },
      };
    });
  };

  const handleSaveRoadmapConfig = (cfg: RoadmapConfig) => {
    updateStrictState((prev) => ({
      ...prev,
      roadmapConfig: cfg,
    }));
  };

  const handleStrictFinishQuiz = (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongGrammarIds: number[]
  ) => {
    updateStrictState((prev) => {
      const k = stageKey(level, groupId);
      const cur = getStageProgress(prev, level, groupId);
      const bestQuiz = Math.max(cur.quizBestPct, pct);
      const passedThis = pct >= STRICT_PASS_STAGE_PCT;
      const clearedNow =
        cur.cleared ||
        (cur.lessonCompleted &&
          bestQuiz >= STRICT_PASS_STAGE_PCT &&
          cur.practiceBestPct >= STRICT_PASS_STAGE_PCT);
      let nextBank = { ...prev.wrongBank };
      wrongGrammarIds.forEach((gid) => {
        nextBank = recordWrongInBank(nextBank, "grammar", level, gid);
      });
      return {
        ...prev,
        wrongBank: nextBank,
        stages: {
          ...prev.stages,
          [k]: {
            ...cur,
            quizBestPct: bestQuiz,
            attempts: cur.attempts + 1,
            reviewRequired: !clearedNow && !passedThis && wrongGrammarIds.length > 0,
            lastWrongGrammarIds: passedThis ? [] : wrongGrammarIds,
            cleared: clearedNow,
            clearedAt: clearedNow ? cur.clearedAt || new Date().toISOString() : undefined,
          },
        },
      };
    });
  };

  const handleStrictFinishPractice = (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongStarIds: number[]
  ) => {
    updateStrictState((prev) => {
      const k = stageKey(level, groupId);
      const cur = getStageProgress(prev, level, groupId);
      const bestPractice = Math.max(cur.practiceBestPct, pct);
      const passedThis = pct >= STRICT_PASS_STAGE_PCT;
      const clearedNow =
        cur.cleared ||
        (cur.lessonCompleted &&
          cur.quizBestPct >= STRICT_PASS_STAGE_PCT &&
          bestPractice >= STRICT_PASS_STAGE_PCT);
      let nextBank = { ...prev.wrongBank };
      wrongStarIds.forEach((sid) => {
        nextBank = recordWrongInBank(nextBank, "star", level, sid);
      });
      return {
        ...prev,
        wrongBank: nextBank,
        stages: {
          ...prev.stages,
          [k]: {
            ...cur,
            practiceBestPct: bestPractice,
            attempts: cur.attempts + 1,
            reviewRequired: !clearedNow && !passedThis && wrongStarIds.length > 0,
            lastWrongStarIds: passedThis ? [] : wrongStarIds,
            cleared: clearedNow,
            clearedAt: clearedNow ? cur.clearedAt || new Date().toISOString() : undefined,
          },
        },
      };
    });
  };

  const handleStrictClearStageReview = (level: JlptLevel, groupId: number) => {
    updateStrictState((prev) => {
      const k = stageKey(level, groupId);
      const cur = getStageProgress(prev, level, groupId);
      return {
        ...prev,
        stages: {
          ...prev.stages,
          [k]: {
            ...cur,
            reviewRequired: false,
          },
        },
      };
    });
  };

  const handleStrictFinishBoss = (
    level: JlptLevel,
    weekNum: number,
    round1Score: number,
    round2Score: number,
    wrongGrammarIds: number[],
    wrongStarIds: number[]
  ) => {
    updateStrictState((prev) => {
      const k = bossKey(level, weekNum);
      const cur = getBossProgress(prev, level, weekNum);
      const total = round1Score + round2Score;
      const won =
        total >= STRICT_BOSS_TOTAL_MIN &&
        round1Score >= STRICT_BOSS_ROUND_MIN &&
        round2Score >= STRICT_BOSS_ROUND_MIN;
      const clearedNow = cur.cleared || won;
      let nextBank = { ...prev.wrongBank };
      wrongGrammarIds.forEach((gid) => {
        nextBank = recordWrongInBank(nextBank, "grammar", level, gid);
      });
      wrongStarIds.forEach((sid) => {
        nextBank = recordWrongInBank(nextBank, "star", level, sid);
      });
      return {
        ...prev,
        wrongBank: nextBank,
        bosses: {
          ...prev.bosses,
          [k]: {
            ...cur,
            round1Best: Math.max(cur.round1Best, round1Score),
            round2Best: Math.max(cur.round2Best, round2Score),
            totalBest: Math.max(cur.totalBest, total),
            attempts: cur.attempts + 1,
            reviewRequired:
              !won && (wrongGrammarIds.length > 0 || wrongStarIds.length > 0),
            lastWrongGrammarIds: won ? [] : wrongGrammarIds,
            lastWrongStarIds: won ? [] : wrongStarIds,
            cleared: clearedNow,
            clearedAt: clearedNow ? cur.clearedAt || new Date().toISOString() : undefined,
          },
        },
      };
    });
  };

  const handleStrictClearBossReview = (level: JlptLevel, weekNum: number) => {
    updateStrictState((prev) => {
      const k = bossKey(level, weekNum);
      const cur = getBossProgress(prev, level, weekNum);
      return {
        ...prev,
        bosses: {
          ...prev.bosses,
          [k]: {
            ...cur,
            reviewRequired: false,
          },
        },
      };
    });
  };

  const recordStudyActivity = () => {
    const todayKey = getLocalDateKey();
    setActivity((prev) => {
      const dates = prev.dates.includes(todayKey) ? prev.dates : [...prev.dates, todayKey];
      const todayCount = prev.todayDate === todayKey ? prev.todayCount + 1 : 1;
      const next: StudyActivity = {
        ...prev,
        dates,
        todayDate: todayKey,
        todayCount,
        waterPoints: (prev.waterPoints ?? 0) + 1,
      };
      localStorage.setItem("n1_study_activity", JSON.stringify(next));
      void persistAppState({ activity: next });
      return next;
    });
  };

  const handleWaterTree = () => {
    const todayKey = getLocalDateKey();
    setActivity((prev) => {
      const currentPoints = prev.waterPoints ?? 0;
      if (currentPoints < ACTIONS_PER_WATER) return prev;
      const dates = prev.dates.includes(todayKey) ? prev.dates : [...prev.dates, todayKey];
      const prevWatered = prev.wateredDates || [];
      const wateredDates = prevWatered.includes(todayKey)
        ? prevWatered
        : [...prevWatered, todayKey];
      const todayWaterCount =
        prev.lastWateredDate === todayKey ? (prev.todayWaterCount || 0) + 1 : 1;
      const next: StudyActivity = {
        ...prev,
        dates,
        wateredDates,
        waterUsed: prev.waterUsed + 1,
        waterPoints: Math.max(0, currentPoints - ACTIONS_PER_WATER),
        lastWateredDate: todayKey,
        todayWaterCount,
      };
      localStorage.setItem("n1_study_activity", JSON.stringify(next));
      void persistAppState({ activity: next });
      return next;
    });
  };

  const startFocusMode = (minutes: number) => {
    setFocusSecondsLeft(minutes * 60);
    setFocusActive(true);
    if (pillar === "overview") {
      setPillar("learn");
      setLearnSub("flashcard");
    }
  };

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("n1_theme", next ? "dark" : "light");
      return next;
    });
  };

  const syncProgressBackground = async (activeUserKey: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const progRes = await fetch(
        `/api/progress?userKey=${encodeURIComponent(activeUserKey)}`,
        { cache: "no-store", signal: controller.signal }
      );
      if (!progRes.ok) return;
      const progJson = await progRes.json();
      if (progJson.storageMode !== "neon") return;

      if (Array.isArray(progJson.progress) && progJson.progress.length > 0) {
        const mg = new Set<number>();
        const wg = new Set<number>();
        const wv = new Set<number>();
        const ws = new Set<number>();
        let answered = 0;
        let correct = 0;
        for (const row of progJson.progress as ProgressRecord[]) {
          const numId = Number(row.item_id);
          if (row.item_type === "grammar_point" && row.is_mastered) mg.add(numId);
          if (row.item_type === "grammar_mcq" && row.is_wrong) wg.add(numId);
          if (row.item_type === "vocab_mcq" && row.is_wrong) wv.add(numId);
          if (row.item_type === "star_order" && row.is_wrong) ws.add(numId);
          answered += Number(row.attempts || 0);
          correct += Number(row.correct_count || 0);
        }
        setMasteredGrammar(mg);
        setWrongGrammar(wg);
        setWrongVocab(wv);
        setWrongStar(ws);
        setStats({ answered, correct });
      }

      // Gộp thông minh Flashcard SRS & Cây học tập giữa Neon và localStorage (đồng bộ ĐT <-> Máy tính)
      const localSrs: Record<number, SrsCardState> = JSON.parse(
        localStorage.getItem("n1_srs_cards") || "{}"
      );
      const localAct: StudyActivity | null = JSON.parse(
        localStorage.getItem("n1_study_activity") || "null"
      );
      const remoteSrs: Record<number, SrsCardState> =
        (progJson.appState?.srsMap as Record<number, SrsCardState>) || {};
      const remoteAct: StudyActivity | null =
        (progJson.appState?.activity as StudyActivity | null) || null;

      // 1. Gộp SRS map (giữ bản ghi có reps cao hơn hoặc dueAt mới hơn)
      const mergedSrs: Record<number, SrsCardState> = { ...remoteSrs };
      let shouldPushBack = false;
      for (const [k, lv] of Object.entries(localSrs)) {
        const id = Number(k);
        const rv = mergedSrs[id];
        if (!rv || lv.reps > rv.reps || (lv.reps === rv.reps && lv.dueAt > rv.dueAt)) {
          mergedSrs[id] = lv;
          if (!rv || lv.reps !== rv.reps || lv.dueAt !== rv.dueAt) {
            shouldPushBack = true;
          }
        }
      }
      if (Object.keys(mergedSrs).length > 0) {
        setSrsMap(mergedSrs);
        localStorage.setItem("n1_srs_cards", JSON.stringify(mergedSrs));
      }

      // 2. Gộp Activity & Cây học tập (có hỗ trợ reset vườn theo GARDEN_RESET_VERSION)
      const todayKey = getLocalDateKey();
      const lDates = Array.isArray(localAct?.dates) ? localAct.dates : [];
      const rDates = Array.isArray(remoteAct?.dates) ? remoteAct.dates : [];
      const mergedDates = Array.from(new Set([...lDates, ...rDates])).sort();

      const lTodayCnt = localAct?.todayDate === todayKey ? Number(localAct.todayCount || 0) : 0;
      const rTodayCnt = remoteAct?.todayDate === todayKey ? Number(remoteAct.todayCount || 0) : 0;
      const mergedTodayCnt = Math.max(lTodayCnt, rTodayCnt);

      const lVer = Number(localAct?.gardenResetVersion || 0);
      const rVer = Number(remoteAct?.gardenResetVersion || 0);
      const needsGardenReset = lVer < GARDEN_RESET_VERSION && rVer < GARDEN_RESET_VERSION;

      const effLocal = lVer >= GARDEN_RESET_VERSION ? localAct : null;
      const effRemote = rVer >= GARDEN_RESET_VERSION ? remoteAct : null;

      const lWatered = Array.isArray(effLocal?.wateredDates) ? effLocal.wateredDates : [];
      const rWatered = Array.isArray(effRemote?.wateredDates) ? effRemote.wateredDates : [];
      const mergedWatered = needsGardenReset
        ? []
        : Array.from(new Set([...lWatered, ...rWatered])).sort();

      const lWaterUsed = Number(effLocal?.waterUsed || 0);
      const rWaterUsed = Number(effRemote?.waterUsed || 0);
      const mergedWaterUsed = needsGardenReset ? 0 : Math.max(lWaterUsed, rWaterUsed);

      const lPoints = Number(effLocal?.waterPoints || 0);
      const rPoints = Number(effRemote?.waterPoints || 0);
      const mergedWaterPoints = needsGardenReset
        ? 0
        : lWaterUsed > rWaterUsed
        ? lPoints
        : rWaterUsed > lWaterUsed
        ? rPoints
        : Math.max(lPoints, rPoints);

      const lLastW = effLocal?.lastWateredDate || "";
      const rLastW = effRemote?.lastWateredDate || "";
      const mergedLastW = needsGardenReset ? "" : lLastW >= rLastW ? lLastW : rLastW;

      const lTodayW = lLastW === todayKey ? Number(effLocal?.todayWaterCount || 0) : 0;
      const rTodayW = rLastW === todayKey ? Number(effRemote?.todayWaterCount || 0) : 0;
      const mergedTodayW =
        needsGardenReset || mergedLastW !== todayKey ? 0 : Math.max(lTodayW, rTodayW);

      const mergedAct: StudyActivity = {
        dates: mergedDates,
        wateredDates: mergedWatered,
        todayDate: todayKey,
        todayCount: mergedTodayCnt,
        waterUsed: mergedWaterUsed,
        waterPoints: mergedWaterPoints,
        lastWateredDate: mergedLastW,
        todayWaterCount: mergedTodayW,
        gardenResetVersion: GARDEN_RESET_VERSION,
      };

      if (
        needsGardenReset ||
        rVer < GARDEN_RESET_VERSION ||
        !remoteAct ||
        mergedWaterUsed > rWaterUsed ||
        mergedWaterPoints > rPoints ||
        mergedTodayCnt > rTodayCnt ||
        mergedDates.length > rDates.length ||
        mergedWatered.length > rWatered.length
      ) {
        shouldPushBack = true;
      }

      setActivity(mergedAct);
      localStorage.setItem("n1_study_activity", JSON.stringify(mergedAct));

      // 3. Gộp Strict Mode Game State (Stages + Weekly Bosses + Wrong Bank)
      const localStrict: StrictGameState | null = JSON.parse(
        localStorage.getItem(STRICT_STORAGE_KEY) || "null"
      );
      const remoteStrict: StrictGameState | null =
        (progJson.appState?.strictState as StrictGameState | null) || null;
      const mergedStrict = mergeStrictStates(localStrict, remoteStrict);
      setStrictState(mergedStrict);
      localStorage.setItem(STRICT_STORAGE_KEY, JSON.stringify(mergedStrict));
      if (JSON.stringify(mergedStrict) !== JSON.stringify(remoteStrict)) {
        shouldPushBack = true;
      }

      if (shouldPushBack) {
        void persistAppState(
          { srsMap: mergedSrs, activity: mergedAct, strictState: mergedStrict },
          activeUserKey
        );
      }
    } catch {
      // keep localStorage smoothly
    } finally {
      clearTimeout(timer);
      setRemoteSyncDone(true);
    }
  };

  const applyOverridesToPayload = (
    payload: AppDataPayload,
    overrideMap: Record<number, Partial<GrammarPoint>>
  ): AppDataPayload => {
    const keys = Object.keys(overrideMap);
    if (keys.length === 0) return payload;
    return {
      ...payload,
      grammarPoints: payload.grammarPoints.map((g) => {
        const ov = overrideMap[g.id];
        if (!ov) return g;
        return {
          ...g,
          pattern: ov.pattern ?? g.pattern,
          meaning: ov.meaning ?? g.meaning,
          core: ov.core ?? g.core,
          structure: ov.structure ?? g.structure,
          explanation: ov.explanation ?? g.explanation,
          comparison: ov.comparison ?? g.comparison,
          notes: ov.notes ?? g.notes,
          examples: Array.isArray(ov.examples)
            ? ov.examples.map((ex) => ({ jp: ex.jp || "", vi: ex.vi || "" }))
            : g.examples,
        };
      }),
    };
  };

  const syncOverridesBackground = async (
    rawPayload: AppDataPayload,
    localOverrides: Record<number, Partial<GrammarPoint>>
  ) => {
    try {
      const ovRes = await fetch("/api/grammar-override", { cache: "no-store" });
      if (!ovRes.ok) return;
      const ovJson = (await ovRes.json()) as {
        overrides?: Array<{
          grammar_id: number;
          pattern?: string | null;
          meaning?: string | null;
          core?: string | null;
          structure?: string | null;
          explanation?: string | null;
          comparison?: string | null;
          notes?: string | null;
          examples_json?: Array<{ jp?: string; vi?: string }> | null;
        }>;
      };
      if (!Array.isArray(ovJson.overrides) || ovJson.overrides.length === 0) return;
      const mergedOverrides: Record<number, Partial<GrammarPoint>> = { ...localOverrides };
      ovJson.overrides.forEach((row) => {
        const id = Number(row.grammar_id);
        if (!Number.isInteger(id)) return;
        mergedOverrides[id] = {
          pattern: row.pattern ?? undefined,
          meaning: row.meaning ?? undefined,
          core: row.core ?? undefined,
          structure: row.structure ?? undefined,
          explanation: row.explanation ?? undefined,
          comparison: row.comparison ?? undefined,
          notes: row.notes ?? undefined,
          examples: Array.isArray(row.examples_json)
            ? row.examples_json.map((ex) => ({ jp: ex.jp || "", vi: ex.vi || "" }))
            : undefined,
        };
      });
      setOverrideIds(new Set<number>(Object.keys(mergedOverrides).map(Number)));
      try {
        localStorage.setItem("n1_grammar_overrides", JSON.stringify(mergedOverrides));
      } catch {
        // ignore storage quota
      }
      setData((prev) => (prev ? applyOverridesToPayload(prev, mergedOverrides) : applyOverridesToPayload(rawPayload, mergedOverrides)));
    } catch {
      // ignore offline
    }
  };

  const loadPracticeBackground = async () => {
    try {
      const pRes = await fetch("/api/data/practice?v=20260418", { cache: "force-cache" });
      if (!pRes.ok) return;
      const pJson = (await pRes.json()) as Pick<
        AppDataPayload,
        | "starQuestions"
        | "grammarQuiz"
        | "readingPassages"
        | "tapReadings"
        | "vocabQuiz"
        | "mimikaraDrills"
      >;
      setData((prev) =>
        prev
          ? {
              ...prev,
              starQuestions: pJson.starQuestions || [],
              grammarQuiz: pJson.grammarQuiz || [],
              readingPassages: pJson.readingPassages || [],
              tapReadings: pJson.tapReadings || [],
              vocabQuiz: pJson.vocabQuiz || [],
              mimikaraDrills: pJson.mimikaraDrills || [],
            }
          : prev
      );
      setPracticeReady(true);
    } catch {
      // ignore offline
    }
  };

  const loadData = async (activeUserKey = userKey) => {
    setLoading(true);
    setError(null);
    try {
      const coreRes = await fetch("/api/data/core?v=20260419", { cache: "force-cache" });
      if (!coreRes.ok) throw new Error("Không tải được dữ liệu từ API");
      const coreJson = (await coreRes.json()) as Pick<
        AppDataPayload,
        "storageMode" | "grammarPoints"
      >;
      const rawPayload: AppDataPayload = {
        storageMode: coreJson.storageMode,
        grammarPoints: coreJson.grammarPoints || [],
        starQuestions: [],
        grammarQuiz: [],
        readingPassages: [],
        tapReadings: [],
        vocabQuiz: [],
        mimikaraDrills: [],
      };

      const localOverrides: Record<number, Partial<GrammarPoint>> = {};
      try {
        const localRaw = localStorage.getItem("n1_grammar_overrides");
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as Record<string, Partial<GrammarPoint>>;
          Object.entries(parsed).forEach(([k, v]) => {
            const id = Number(k);
            if (Number.isInteger(id) && v) localOverrides[id] = v;
          });
        }
      } catch {
        // ignore localStorage parse error
      }

      setOverrideIds(new Set<number>(Object.keys(localOverrides).map(Number)));
      setData(applyOverridesToPayload(rawPayload, localOverrides));
      setLoading(false);

      // Tải nền bộ đề luyện tập + đồng bộ Neon DB (không chặn màn hình Tổng quan)
      void loadPracticeBackground();
      void syncOverridesBackground(rawPayload, localOverrides);
      void syncProgressBackground(activeUserKey);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải dữ liệu");
      setLoading(false);
    }
  };

  const handleSaveGrammarOverride = async (updated: GrammarPoint) => {
    const cleanUpdated: GrammarPoint = {
      ...updated,
      examples: (updated.examples || []).map((ex) => ({ jp: ex.jp, vi: ex.vi })),
    };

    const res = await fetch("/api/grammar-override", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grammar_id: cleanUpdated.id,
        pattern: cleanUpdated.pattern,
        meaning: cleanUpdated.meaning,
        core: cleanUpdated.core ?? "",
        structure: cleanUpdated.structure ?? "",
        explanation: cleanUpdated.explanation ?? "",
        comparison: cleanUpdated.comparison ?? "",
        notes: cleanUpdated.notes ?? "",
        examples: cleanUpdated.examples,
      }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Không lưu được vào database");
    }

    setData((prev) =>
      prev
        ? {
            ...prev,
            grammarPoints: prev.grammarPoints.map((g) =>
              g.id === cleanUpdated.id ? cleanUpdated : g
            ),
          }
        : prev
    );
    setOverrideIds((prev) => {
      const next = new Set(prev);
      next.add(cleanUpdated.id);
      return next;
    });
    try {
      const existing = JSON.parse(localStorage.getItem("n1_grammar_overrides") || "{}") as Record<
        string,
        Partial<GrammarPoint>
      >;
      existing[String(cleanUpdated.id)] = {
        pattern: cleanUpdated.pattern,
        meaning: cleanUpdated.meaning,
        core: cleanUpdated.core,
        structure: cleanUpdated.structure,
        explanation: cleanUpdated.explanation,
        comparison: cleanUpdated.comparison,
        notes: cleanUpdated.notes,
        examples: cleanUpdated.examples,
      };
      localStorage.setItem("n1_grammar_overrides", JSON.stringify(existing));
    } catch {
      // ignore
    }
  };

  const handleResetGrammarOverride = async (grammarId: number) => {
    const res = await fetch(`/api/grammar-override?id=${grammarId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Không thể khôi phục bản gốc");
    try {
      const existing = JSON.parse(localStorage.getItem("n1_grammar_overrides") || "{}") as Record<
        string,
        Partial<GrammarPoint>
      >;
      delete existing[String(grammarId)];
      localStorage.setItem("n1_grammar_overrides", JSON.stringify(existing));
    } catch {
      // ignore
    }
    setOverrideIds((prev) => {
      const next = new Set(prev);
      next.delete(grammarId);
      return next;
    });
    await loadData();
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistProgress = async (payload: {
    item_type: "grammar_point" | "grammar_mcq" | "vocab_mcq" | "star_order";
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
      // ignore offline
    }
  };

  const toggleMastered = (id: number) => {
    setMasteredGrammar((prev) => {
      const next = new Set(prev);
      const willMaster = !next.has(id);
      if (willMaster) next.add(id);
      else next.delete(id);
      localStorage.setItem("n1_g_mastered", JSON.stringify([...next]));
      void persistProgress({ item_type: "grammar_point", item_id: id, is_mastered: willMaster });
      return next;
    });
  };

  const handleRateSrs = (grammarId: number, rating: SrsRating) => {
    const nextState = computeNextSrsState(srsMap[grammarId], rating);
    const updated: Record<number, SrsCardState> = {
      ...srsMap,
      [grammarId]: nextState,
    };
    setSrsMap(updated);
    localStorage.setItem("n1_srs_cards", JSON.stringify(updated));
    void persistAppState({ srsMap: updated });
    recordStudyActivity();

    const shouldMaster = nextState.box >= 3;
    if (shouldMaster !== masteredGrammar.has(grammarId)) {
      toggleMastered(grammarId);
    }
  };

  const recordAnswer = (
    type: "grammar_mcq" | "vocab_mcq" | "star_order",
    id: number,
    isCorrect: boolean
  ) => {
    recordStudyActivity();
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
    } else if (type === "vocab_mcq") {
      setWrongVocab((prev) => {
        const next = new Set(prev);
        if (isCorrect) next.delete(id);
        else next.add(id);
        localStorage.setItem("n1_v_wrong", JSON.stringify([...next]));
        return next;
      });
    } else {
      setWrongStar((prev) => {
        const next = new Set(prev);
        if (isCorrect) next.delete(id);
        else next.add(id);
        localStorage.setItem("n1_s_wrong", JSON.stringify([...next]));
        return next;
      });
    }

    void persistProgress({ item_type: type, item_id: id, is_correct: isCorrect });
  };

  // Grammar points scoped to active level (N1 or N2)
  const levelGrammarPoints = useMemo(() => {
    if (!data) return [];
    return data.grammarPoints.filter((g) => (g.level || "N1") === gLevel);
  }, [data, gLevel]);

  const grammarGroups = useMemo(() => {
    const map = new Map<number, string>();
    for (const g of levelGrammarPoints) {
      if (!map.has(g.group_id)) map.set(g.group_id, g.group_name);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [levelGrammarPoints]);

  const quizGroups = useMemo(() => {
    if (!data) return [];
    const map = new Map<number, string>();
    for (const g of data.grammarPoints) {
      if ((g.level || "N1") === qLevel && !map.has(g.group_id)) {
        map.set(g.group_id, g.group_name);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [data, qLevel]);

  const filteredGrammar = useMemo(() => {
    const q = gSearch.trim().toLowerCase();
    return levelGrammarPoints.filter((g) => {
      if (gGroup !== 0 && g.group_id !== gGroup) return false;
      if (gOnlyUnmastered && masteredGrammar.has(g.id)) return false;
      if (!q) return true;
      return (
        g.pattern.toLowerCase().includes(q) ||
        g.meaning.toLowerCase().includes(q) ||
        (g.explanation || "").toLowerCase().includes(q)
      );
    });
  }, [levelGrammarPoints, gGroup, gSearch, gOnlyUnmastered, masteredGrammar]);

  // Star order pool (rebuild only when data/filter changes)
  useEffect(() => {
    if (!data) {
      setStarOrder([]);
      return;
    }
    const pool = data.starQuestions.filter((item) => {
      if ((item.level || "N1") !== starLevel) return false;
      if (starPart !== 0 && item.part !== starPart) return false;
      if (starOnlyWrong && !wrongStar.has(item.id)) return false;
      return true;
    });
    setStarOrder(pool.map((x) => x.id));
    setStarIndex(0);
    setStarSlots([null, null, null, null]);
    setStarChecked(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, starLevel, starPart, starOnlyWrong]);

  const currentStar: StarQuestionItem | undefined = useMemo(() => {
    if (!data || starOrder.length === 0) return undefined;
    const id = starOrder[starIndex];
    return data.starQuestions.find((x) => x.id === id);
  }, [data, starOrder, starIndex]);

  // Grammar quiz pool
  useEffect(() => {
    if (!data) {
      setQOrder([]);
      return;
    }
    const pool = data.grammarQuiz.filter((item) => {
      if ((item.level || "N1") !== qLevel) return false;
      if (qGroup !== 0 && item.group_id !== qGroup) return false;
      if (qOnlyWrong && !wrongGrammar.has(item.id)) return false;
      return true;
    });
    setQOrder(pool.map((x) => x.id));
    setQIndex(0);
    setQSelected(null);
    setQEliminated(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, qLevel, qGroup, qOnlyWrong]);

  const currentGrammarQuiz: GrammarQuizItem | undefined = useMemo(() => {
    if (!data || qOrder.length === 0) return undefined;
    const id = qOrder[qIndex];
    return data.grammarQuiz.find((x) => x.id === id);
  }, [data, qOrder, qIndex]);

  // Vocab quiz pool
  useEffect(() => {
    if (!data) {
      setVOrder([]);
      return;
    }
    const pool = data.vocabQuiz.filter((item) => {
      if ((item.level || "N1") !== vLevel) return false;
      if (vMondai !== 0 && item.mondai !== vMondai) return false;
      if (vOnlyWrong && !wrongVocab.has(item.id)) return false;
      return true;
    });
    setVOrder(pool.map((x) => x.id));
    setVIndex(0);
    setVSelected(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, vLevel, vMondai, vOnlyWrong]);

  const currentVocabQuiz: VocabQuizItem | undefined = useMemo(() => {
    if (!data || vOrder.length === 0) return undefined;
    const id = vOrder[vIndex];
    return data.vocabQuiz.find((x) => x.id === id);
  }, [data, vOrder, vIndex]);

  const currentReading: ReadingPassage | undefined = data?.readingPassages[rIndex];

  const dueSrsCount = useMemo(() => {
    if (!data) return 0;
    const now = Date.now();
    return data.grammarPoints.filter((g) => {
      const st = srsMap[g.id];
      return !st || st.dueAt <= now;
    }).length;
  }, [data, srsMap]);

  const totalWrong = wrongStar.size + wrongGrammar.size + wrongVocab.size;
  const accuracy = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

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
      setAdminMsg(`Đã thêm câu hỏi thành công (ID: ${json.id}).`);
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
    } catch (err) {
      setAdminMsg(err instanceof Error ? err.message : "Lỗi mạng");
    }
  };

  return (
    <div className="min-h-screen pb-16">
      {/* Header (tự thu gọn thành thanh Tập Trung khi bật Focus Mode) */}
      <header className="sticky top-0 z-40 shadow-xs">
        {focusActive ? (
          <div className="bg-[#003838] text-white border-b border-[#27c4b5]/25">
            <div className="max-w-[1140px] mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
                <BellOff className="w-4 h-4 text-[#27c4b5]" />
                <span>Chế độ Tập Trung</span>
                <span className="px-2 py-0.5 rounded-full bg-[#004646] text-[#27c4b5] font-mono text-xs">
                  {String(Math.floor(focusSecondsLeft / 60)).padStart(2, "0")}:
                  {String(focusSecondsLeft % 60).padStart(2, "0")}
                </span>
              </div>
              <button
                onClick={() => setFocusActive(false)}
                className="px-3 py-1 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white cursor-pointer transition"
              >
                Thoát
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-[#004646] text-white">
            <div className="max-w-[1140px] mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-3">
              {/* Brand + Mobile Quick Tools on Row 1 */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#003838] border border-[#27c4b5]/40 flex items-center justify-center text-sm sm:text-base">
                    🌸
                  </div>
                  <div>
                    <h1 className="font-bold text-sm sm:text-base leading-tight tracking-tight">
                      JLPT Master
                    </h1>
                    <p className="text-[11px] text-[#5eead4] hidden sm:block font-medium">
                      Mỗi ngày 20 từ · Chạm đỉnh JLPT
                    </p>
                  </div>
                </div>

                <div className="flex sm:hidden items-center gap-1.5">
                  <button
                    onClick={() => {
                      setDictQuery("");
                      setDictOpen(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#27c4b5] text-[#003838] font-extrabold text-[11px] hover:bg-[#1fb3a4] transition cursor-pointer"
                    title="Tra từ điển Nhật–Việt (giống Mazii)"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Tra từ</span>
                  </button>
                  <button
                    onClick={() => startFocusMode(25)}
                    className="p-1.5 rounded-full bg-[#003838] border border-white/15 hover:bg-white/10 transition cursor-pointer"
                    title="Bật chế độ Tập Trung (25 phút)"
                  >
                    <BellOff className="w-4 h-4 text-[#27c4b5]" />
                  </button>
                  <button
                    onClick={toggleTheme}
                    className="p-1.5 rounded-full bg-[#003838] border border-white/15 hover:bg-white/10 transition cursor-pointer"
                    title="Đổi giao diện Sáng / Tối"
                  >
                    {dark ? <Sun className="w-4 h-4 text-[#27c4b5]" /> : <Moon className="w-4 h-4 text-white" />}
                  </button>
                </div>
              </div>

              {/* 4 Main Pillars (gọn 1 hàng trên mobile, không rớt chữ) */}
              <nav className="grid grid-cols-4 sm:flex items-center gap-1 p-1 rounded-xl bg-[#003838] border border-white/10">
                {(
                  [
                    { key: "overview", label: "Tổng Quan", icon: Sprout },
                    { key: "learn", label: "Ngữ Pháp", icon: BookOpen },
                    { key: "practice", label: "Luyện Tập", icon: Target },
                    { key: "review", label: "Ôn Tập", icon: Repeat },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = pillar === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => {
                        setPillar(item.key);
                        if (item.key === "practice") setPracticeMode("hub");
                      }}
                      className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                        active
                          ? "bg-[#27c4b5] text-[#003838] shadow-xs"
                          : "text-white/80 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 hidden xs:inline sm:inline" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => {
                    setDictQuery("");
                    setDictOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#27c4b5] text-[#003838] hover:bg-[#1fb3a4] text-xs font-extrabold transition cursor-pointer"
                  title="Tra từ điển Nhật–Việt (giống Mazii)"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Tra từ</span>
                </button>
                <div className="hidden md:flex items-center gap-3 text-xs font-semibold px-3 py-1.5 rounded-full bg-[#003838] border border-white/10">
                  <span className="text-[#27c4b5]">
                    Thuộc: {masteredGrammar.size}/{data?.grammarPoints.length ?? 0}
                  </span>
                  <span className="text-[#ff8585]">Sai: {totalWrong}</span>
                  <span className="text-white/90">Đúng: {accuracy}%</span>
                </div>
                <button
                  onClick={() => startFocusMode(25)}
                  className="p-2 rounded-full bg-[#003838] border border-white/15 hover:bg-white/10 transition cursor-pointer"
                  title="Bật chế độ Tập Trung (25 phút)"
                >
                  <BellOff className="w-4 h-4 text-[#27c4b5]" />
                </button>
                <button
                  onClick={toggleTheme}
                  className="p-2 rounded-full bg-[#003838] border border-white/15 hover:bg-white/10 transition cursor-pointer"
                  title="Đổi giao diện Sáng / Tối"
                >
                  {dark ? <Sun className="w-4 h-4 text-[#27c4b5]" /> : <Moon className="w-4 h-4 text-white" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-[1140px] mx-auto px-3 sm:px-4 pt-4 sm:pt-6">
        {error && (
          <div className="mb-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm">
            {error}
          </div>
        )}

        {/* ==================== PILLAR 0: BẢNG TỔNG QUAN & CÂY HỌC TẬP (hiện ngay lập tức) ==================== */}
        {pillar === "overview" && (
          <OverviewDashboard
            grammarPoints={data?.grammarPoints ?? []}
            grammarQuiz={data?.grammarQuiz ?? []}
            starQuestions={data?.starQuestions ?? []}
            mimikaraDrills={data?.mimikaraDrills ?? []}
            srsMap={srsMap}
            masteredGrammar={masteredGrammar}
            strictState={strictState}
            activity={activity}
            activityReady={activityReady}
            remoteSyncDone={remoteSyncDone}
            onWaterTree={handleWaterTree}
            onRateSrs={handleRateSrs}
            onEditGrammar={(g) => setEditingGrammar(g)}
            onJumpToLevel={(lv) => {
              setGLevel(lv);
              setGGroup(0);
              setActiveGrammarId(null);
              setLearnSub("flashcard");
              setPillar("learn");
            }}
            onStudyGroup={(lv, groupId) => {
              setGLevel(lv);
              setGGroup(groupId);
              setActiveGrammarId(null);
              setLearnSub("flashcard");
              setPillar("learn");
            }}
            onCompleteLesson={handleStrictCompleteLesson}
            onFinishStageQuiz={handleStrictFinishQuiz}
            onFinishStagePractice={handleStrictFinishPractice}
            onClearStageReview={handleStrictClearStageReview}
            onFinishBoss={handleStrictFinishBoss}
            onClearBossReview={handleStrictClearBossReview}
            onSaveRoadmapConfig={handleSaveRoadmapConfig}
            onRecordAction={(cnt = 1) => {
              for (let i = 0; i < cnt; i++) recordStudyActivity();
            }}
            focusActive={focusActive}
            onStartFocus={startFocusMode}
            onStopFocus={() => setFocusActive(false)}
          />
        )}

        {loading && pillar !== "overview" && (
          <div className="p-10 text-center text-[#667279]">Đang tải dữ liệu...</div>
        )}

        {!loading && data && (
          <>
            {/* ==================== PILLAR 1: HỌC NGỮ PHÁP (130 MẪU) ==================== */}
            {pillar === "learn" && (
              <section className="space-y-3.5">
                {!activeGrammarId && (
                  <div className="max-w-[820px] mx-auto flex items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl p-0.5 bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800">
                      {(["N3", "N2", "N1"] as const).map((lv) => {
                        const cnt = data.grammarPoints.filter(
                          (g) => (g.level || "N1") === lv
                        ).length;
                        return (
                          <button
                            key={lv}
                            onClick={() => {
                              setGLevel(lv);
                              setGGroup(0);
                              setActiveGrammarId(null);
                            }}
                            className={`px-2 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                              gLevel === lv
                                ? "bg-[#004646] text-[#27c4b5]"
                                : "text-[#667279] hover:text-[#004646]"
                            }`}
                          >
                            {lv} ({cnt})
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() =>
                        setLearnSub((prev) => (prev === "browse" ? "flashcard" : "browse"))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition cursor-pointer border whitespace-nowrap shrink-0 ${
                        learnSub === "browse"
                          ? "bg-[#004646] text-white border-[#004646]"
                          : "bg-white dark:bg-[#111c20] text-[#004646] dark:text-[#27c4b5] border-[#d9e3e4] dark:border-slate-800 hover:bg-[#e6f0f2]"
                      }`}
                    >
                      {learnSub === "browse" ? "← Flashcard" : "📖 Tra cứu"}
                    </button>
                  </div>
                )}

                {activeGrammarId ? (
                  (() => {
                    const activeGrammar = data.grammarPoints.find((g) => g.id === activeGrammarId);
                    if (!activeGrammar) return null;
                    const activeLv = activeGrammar.level || "N1";
                    const sameLevelList = data.grammarPoints.filter(
                      (g) => (g.level || "N1") === activeLv
                    );
                    const idxInAll = sameLevelList.findIndex((g) => g.id === activeGrammar.id);
                    const prevGrammar = idxInAll > 0 ? sameLevelList[idxInAll - 1] : undefined;
                    const nextGrammar =
                      idxInAll >= 0 && idxInAll < sameLevelList.length - 1
                        ? sameLevelList[idxInAll + 1]
                        : undefined;
                    const groupQuizzes = data.grammarQuiz.filter(
                      (q) => (q.level || "N1") === activeLv && q.group_id === activeGrammar.group_id
                    );
                    const relatedQuiz =
                      groupQuizzes[(activeGrammar.id - 1) % Math.max(1, groupQuizzes.length)];

                    return (
                      <GrammarDetailView
                        key={activeGrammar.id}
                        grammar={activeGrammar}
                        allGrammar={data.grammarPoints}
                        prevGrammar={prevGrammar}
                        nextGrammar={nextGrammar}
                        isMastered={masteredGrammar.has(activeGrammar.id)}
                        relatedQuiz={relatedQuiz}
                        onBack={() => {
                          setActiveGrammarId(null);
                          if (typeof window !== "undefined") {
                            window.history.replaceState(null, "", window.location.pathname);
                          }
                        }}
                        onSelectGrammar={(id) => {
                          const targetG = data.grammarPoints.find((x) => x.id === id);
                          if (
                            (targetG?.level === "N1" || targetG?.level === "N2" || targetG?.level === "N3") &&
                            targetG.level !== gLevel
                          ) {
                            setGLevel(targetG.level);
                            setGGroup(0);
                          }
                          setActiveGrammarId(id);
                          if (typeof window !== "undefined") {
                            window.history.pushState({ grammarId: id }, "", `#grammar-${id}`);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }
                        }}
                        onToggleMastered={toggleMastered}
                        onPracticeGroup={(groupId) => {
                          setActiveGrammarId(null);
                          setQLevel(activeLv === "N3" ? "N3" : activeLv === "N2" ? "N2" : "N1");
                          setQGroup(groupId);
                          setQOnlyWrong(false);
                          setPillar("practice");
                          setPracticeMode("quiz");
                        }}
                        onRecordQuizAnswer={(quizId, isCorrect) =>
                          recordAnswer("grammar_mcq", quizId, isCorrect)
                        }
                        onEditGrammar={(g) => setEditingGrammar(g)}
                      />
                    );
                  })()
                ) : learnSub === "flashcard" ? (
                  <GrammarFlashcardSRS
                    grammarPoints={levelGrammarPoints}
                    allGrammar={data.grammarPoints}
                    grammarGroups={grammarGroups}
                    srsMap={srsMap}
                    onRateSrs={handleRateSrs}
                    onOpenDetail={(id) => {
                      openGrammarDetail(id);
                    }}
                    onEditGrammar={(g) => setEditingGrammar(g)}
                    initialGroupFilter={gGroup}
                  />
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2.5 items-center bg-white dark:bg-[#111c20] p-3.5 rounded-2xl border border-[#d9e3e4] dark:border-slate-800 shadow-xs">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#667279]" />
                        <input
                          value={gSearch}
                          onChange={(e) => setGSearch(e.target.value)}
                          placeholder="Tìm mẫu ngữ pháp hoặc nghĩa tiếng Việt..."
                          className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-[#27c4b5]"
                        />
                      </div>
                      <select
                        value={gGroup}
                        onChange={(e) => setGGroup(Number(e.target.value))}
                        className="w-full sm:w-auto sm:max-w-md px-3 py-2 text-sm rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                      >
                        <option value={0}>
                          Tất cả {grammarGroups.length} chủ đề {gLevel} ({levelGrammarPoints.length})
                        </option>
                        {grammarGroups.map(([id, name]) => (
                          <option key={id} value={id}>
                            Nhóm {id}: {name}
                          </option>
                        ))}
                      </select>
                      <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer select-none px-2 text-[#004646] dark:text-[#27c4b5]">
                        <input
                          type="checkbox"
                          checked={gOnlyUnmastered}
                          onChange={(e) => setGOnlyUnmastered(e.target.checked)}
                        />
                        Chưa thuộc
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {filteredGrammar.map((g: GrammarPoint) => {
                        const isMastered = masteredGrammar.has(g.id);
                        const displayNum = g.id % 1000 || g.id;
                        const srsBadge = getSrsBadge(srsMap[g.id]);
                        return (
                          <div
                            key={g.id}
                            onClick={() => {
                              openGrammarDetail(g.id);
                            }}
                            className="group rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-4 flex flex-col justify-between gap-3 cursor-pointer transition shadow-xs hover:shadow-md"
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f0f2] dark:bg-[#133133] text-[#004646] dark:text-[#27c4b5]">
                                    {g.level || "N1"} · #{String(displayNum).padStart(3, "0")} · Nhóm {g.group_id}
                                  </span>
                                  {srsBadge.kind !== "new" && (
                                    <span
                                      className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                                        srsBadge.kind === "due"
                                          ? "bg-[#fef2f2] dark:bg-rose-500/15 text-[#dc2626] dark:text-rose-300 border-[#fecaca] dark:border-rose-500/30"
                                          : srsBadge.kind === "learning"
                                          ? "bg-[#fff7ed] dark:bg-orange-500/15 text-[#c2410c] dark:text-orange-300 border-[#ffedd5] dark:border-orange-500/30"
                                          : "bg-[#f0fdf4] dark:bg-emerald-500/15 text-[#15803d] dark:text-emerald-300 border-[#dcfce7] dark:border-emerald-500/30"
                                      }`}
                                    >
                                      {srsBadge.label}
                                    </span>
                                  )}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleMastered(g.id);
                                  }}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                                    isMastered
                                      ? "bg-[#004646] text-white"
                                      : "bg-[#f7f4ed] dark:bg-slate-800 text-[#667279] dark:text-slate-300 hover:bg-[#e6f0f2]"
                                  }`}
                                >
                                  {isMastered ? "✓ Đã thuộc" : "Đánh dấu"}
                                </button>
                              </div>
                              <div className="font-jp text-xl font-bold text-[#004646] dark:text-white group-hover:text-[#003838] dark:group-hover:text-[#27c4b5] transition">
                                {g.pattern}
                              </div>
                              <div className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                                {g.meaning}
                              </div>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#d9e3e4] dark:border-slate-800 text-[11px] text-[#667279] dark:text-slate-400">
                              <span className="truncate">{g.group_name}</span>
                              <span className="font-bold text-[#004646] dark:text-[#27c4b5] shrink-0">
                                Xem chi tiết →
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ==================== PILLAR 2: TRUNG TÂM LUYỆN TẬP (CẤU TRÚC ĐỀ THI JLPT THẬT) ==================== */}
            {pillar === "practice" && !practiceReady && (
              <div className="p-10 text-center text-[#667279]">Đang tải bộ đề luyện tập...</div>
            )}
            {pillar === "practice" && practiceReady && (
              <section className="space-y-6">
                {practiceMode === "hub" ? (
                  <>
                    <div className="pb-3 border-b border-[#d9e3e4] dark:border-slate-800">
                      <h2 className="text-lg font-extrabold text-[#004646] dark:text-white">
                        Trung Tâm Luyện Tập — Cấu Trúc Đề Thi JLPT Thật
                      </h2>
                      <p className="text-xs text-[#667279] dark:text-slate-400">
                        Sắp xếp đúng thứ tự 3 phần thi JLPT: <strong>1. 文字・語彙 (Từ vựng &amp; Kanji)</strong> → <strong>2. 文法 (Ngữ pháp)</strong> → <strong>3. 読解 (Đọc hiểu)</strong>.
                      </p>
                    </div>

                    {/* ===== PHẦN 1: 文字・語彙 (TỪ VỰNG & CHỮ HÁN) ===== */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black tracking-wider bg-[#004646] text-[#27c4b5] uppercase">
                          Phần 1
                        </span>
                        <h3 className="text-sm font-extrabold text-[#004646] dark:text-slate-100">
                          文字・語彙 — Từ Vựng &amp; Chữ Hán (Mondai 1–6)
                        </h3>
                      </div>

                      <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-5 flex flex-col gap-4 transition shadow-xs">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1.5 max-w-2xl">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#004646] text-[#27c4b5] inline-flex items-center gap-1">
                                <Layers className="w-3.5 h-3.5" /> 文字・語彙
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                {data.vocabQuiz.length.toLocaleString()} câu · N1 · N2 · N3
                              </span>
                              {wrongVocab.size > 0 && (
                                <span className="text-xs font-bold text-[#ed3838]">
                                  · {wrongVocab.size} câu sai
                                </span>
                              )}
                            </div>
                            <h4 className="text-base font-extrabold">
                              Cách đọc Kanji · Chữ Hán · Điền từ · Đồng nghĩa · Dùng pháp
                            </h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              N1: Mondai 1–4 (1.260 câu: 24 kỳ thi thật + 400 Kanji + 272 Đồng nghĩa) · N2: Mondai 5–6 (249 câu: Đồng nghĩa &amp; Dùng pháp) · N3: Mondai 1–2, 4–5 (658 câu: 450 Kanji + 208 Đồng nghĩa &amp; Dùng pháp).
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(["N3", "N2", "N1"] as const).map((lv) => {
                            const cnt = data.vocabQuiz.filter((v) => (v.level || "N1") === lv).length;
                            return (
                              <button
                                key={lv}
                                onClick={() => {
                                  setVLevel(lv);
                                  setVMondai(0);
                                  setVOnlyWrong(false);
                                  setPracticeMode("vocab");
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                              >
                                Luyện Từ vựng {lv} ({cnt}) →
                              </button>
                            );
                          })}
                          {wrongVocab.size > 0 && (
                            <button
                              onClick={() => {
                                setVMondai(0);
                                setVOnlyWrong(true);
                                setPracticeMode("vocab");
                              }}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold border border-[#ed3838] text-[#ed3838] cursor-pointer"
                            >
                              Ôn câu sai ({wrongVocab.size})
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ===== PHẦN 2: 文法 (NGỮ PHÁP — 3 MONDAI CHUẨN JLPT) ===== */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black tracking-wider bg-[#004646] text-[#27c4b5] uppercase">
                          Phần 2
                        </span>
                        <h3 className="text-sm font-extrabold text-[#004646] dark:text-slate-100">
                          文法 — Ngữ Pháp (Chọn ngữ pháp → Điền sao ★ → Đục lỗ đoạn văn)
                        </h3>
                      </div>

                      {/* Mimikara Oboeru N3: Luyện Cấu trúc & Tiếp nối (Điền trợ từ + Chia thể) */}
                      <div className="rounded-2xl bg-gradient-to-r from-[#004646] to-[#0b6660] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-xs">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#27c4b5] text-[#003838]">
                              MỚI · Mimikara N3
                            </span>
                            <span className="text-xs font-bold text-[#99f6e4]">
                              {(data.mimikaraDrills?.length ?? 0)} câu · Điền trợ từ &amp; Chia thể cấu trúc
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold">
                            Luyện Cấu trúc &amp; Tiếp nối Ngữ pháp N3 (まとめテスト 1–3)
                          </h4>
                          <p className="text-xs text-white/85 leading-relaxed">
                            Chuyên trị lỗi &ldquo;hiểu nghĩa nhưng không biết chọn đáp án&rdquo;: luyện điền trợ từ (の / に / を / ×) và chia đúng thể từ theo mẫu Mimikara Oboeru N3.
                          </p>
                        </div>
                        <button
                          onClick={() => setPracticeMode("mimikara")}
                          className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[#27c4b5] hover:bg-[#1fb3a4] text-[#003838] cursor-pointer transition shrink-0 whitespace-nowrap"
                        >
                          Luyện Cấu trúc N3 →
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Mondai 2.1: 文の文法 1 — Trắc Nghiệm Ngữ Pháp */}
                        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-5 flex flex-col justify-between gap-4 transition shadow-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1">
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#004646] text-[#27c4b5] inline-flex items-center gap-1">
                                <GraduationCap className="w-3.5 h-3.5" /> 文の文法 1
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                {data.grammarQuiz.length} câu
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold">Chọn Ngữ Pháp Đúng</h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              Điền mẫu ngữ pháp vào chỗ trống: N3 (50 Đề + Mimikara + Kính ngữ), N2 (110 câu), N1 (130 câu). Kèm gợi ý 3 bước &amp; giải thích.
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#667279]">N3 · N2 · N1</span>
                              <span className="font-bold text-[#ed3838]">{wrongGrammar.size} câu sai</span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setQOnlyWrong(false);
                                  setPracticeMode("quiz");
                                }}
                                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                              >
                                Luyện Ngữ pháp →
                              </button>
                              {wrongGrammar.size > 0 && (
                                <button
                                  onClick={() => {
                                    setQGroup(0);
                                    setQOnlyWrong(true);
                                    setPracticeMode("quiz");
                                  }}
                                  className="px-3 py-2.5 rounded-xl text-xs font-bold border border-[#ed3838] text-[#ed3838] cursor-pointer"
                                >
                                  Sai ({wrongGrammar.size})
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Mondai 2.2: 文の文法 2 — Điền Sao ★ */}
                        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-5 flex flex-col justify-between gap-4 transition shadow-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1">
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#004646] text-[#27c4b5] inline-flex items-center gap-1">
                                <Star className="w-3.5 h-3.5" /> 文の文法 2
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                {data.starQuestions.length} câu
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold">Điền Sao ★ (Sắp xếp câu)</h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              Sắp xếp 4 mảnh ghép tìm vị trí ★: N3 (gồm cả Mimikara 総合問題), N2 (240), N1 (320). Kèm giải thích Mẫu &amp; Bản chất.
                            </p>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#667279]">N1 · N2 · N3</span>
                              <span className="font-bold text-[#ed3838]">{wrongStar.size} câu sai</span>
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setStarOnlyWrong(false);
                                  setPracticeMode("star");
                                }}
                                className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                              >
                                Luyện Điền Sao →
                              </button>
                              {wrongStar.size > 0 && (
                                <button
                                  onClick={() => {
                                    setStarPart(0);
                                    setStarOnlyWrong(true);
                                    setPracticeMode("star");
                                  }}
                                  className="px-3 py-2.5 rounded-xl text-xs font-bold border border-[#ed3838] text-[#ed3838] cursor-pointer"
                                >
                                  Sai ({wrongStar.size})
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Mondai 2.3: 文章の文法 — Ngữ Pháp Đoạn Văn (Đục lỗ) */}
                        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-5 flex flex-col justify-between gap-4 transition shadow-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1">
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#004646] text-[#27c4b5] inline-flex items-center gap-1">
                                <FileText className="w-3.5 h-3.5" /> 文章の文法
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                {data.readingPassages.length} bài
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold">Ngữ Pháp Đoạn Văn (Đục lỗ)</h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              Đọc đoạn văn N1 hoàn chỉnh, chọn ngữ pháp phù hợp mạch văn và xem giải thích chi tiết từng ô trống.
                            </p>
                          </div>
                          <button
                            onClick={() => setPracticeMode("reading")}
                            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                          >
                            Làm bài Đục lỗ →
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* ===== PHẦN 3: 読解 (ĐỌC HIỂU JLPT) ===== */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-black tracking-wider bg-[#004646] text-[#27c4b5] uppercase">
                          Phần 3
                        </span>
                        <h3 className="text-sm font-extrabold text-[#004646] dark:text-slate-100">
                          読解 — Đọc Hiểu JLPT (Đoản văn · Trung văn · Trường văn · So sánh · Tìm thông tin)
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Card 3.1: Đọc Hiểu JLPT chuẩn (242 bài · 327 câu) */}
                        <div className="rounded-2xl bg-white dark:bg-[#111c20] border-2 border-[#004646]/30 dark:border-[#27c4b5]/40 hover:border-[#27c4b5] p-5 flex flex-col justify-between gap-4 transition shadow-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#004646] text-[#27c4b5]">
                                🆕 読解 JLPT Chuẩn
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                242 bài · 327 câu (N1 · N2)
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold">
                              Đọc Hiểu N1 &amp; N2 (Tổng hợp · Tettei · Shinkanzen)
                            </h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              Đủ 5 dạng bài thi thật: Đoản văn (短文), Trung văn (中文), Trường văn (長文), So sánh A/B (統合理解), Tìm thông tin (情報検索). Kèm bản dịch, giải mã 4 đáp án &amp; mẹo phản xạ 30s.
                            </p>
                          </div>
                          <button
                            onClick={() => setPracticeMode("dokkai")}
                            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                          >
                            Luyện Đọc Hiểu JLPT →
                          </button>
                        </div>

                        {/* Card 3.2: Bổ trợ Đọc dịch chạm gạch chân hiện nghĩa */}
                        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] p-5 flex flex-col justify-between gap-4 transition shadow-xs">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#f7f4ed] dark:bg-slate-800 text-[#004646] dark:text-[#27c4b5]">
                                ✨ Bổ trợ Đọc Dịch
                              </span>
                              <span className="text-xs font-bold text-[#667279]">
                                {data.tapReadings?.length ?? 0} bài (N1–N4)
                              </span>
                            </div>
                            <h4 className="text-base font-extrabold">
                              Đọc Hiểu Chạm Gạch Chân Hiện Nghĩa Tiếng Việt
                            </h4>
                            <p className="text-xs text-[#667279] dark:text-slate-400 leading-relaxed">
                              Chạm trực tiếp vào 625 cụm gạch chân đỏ để xem nghĩa tiếng Việt, cách đọc &amp; nghe phát âm — kèm bản dịch toàn bài &amp; bài học rút ra.
                            </p>
                          </div>
                          <button
                            onClick={() => setPracticeMode("tap_reading")}
                            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white cursor-pointer transition"
                          >
                            Mở bài đọc gạch chân →
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    {/* Back to Practice Hub Bar */}
                    <button
                      onClick={() => setPracticeMode("hub")}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004646] dark:text-[#27c4b5] hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" /> Quay lại Trung Tâm Luyện Tập (Cấu trúc JLPT)
                    </button>

                    {/* PRACTICE MODE F: ĐỌC HIỂU JLPT CHUẨN (242 BÀI) */}
                    {practiceMode === "dokkai" && <DokkaiPracticeView />}

                    {/* PRACTICE MODE E: ĐỌC DỊCH CHẠM HIỆN NGHĨA */}
                    {practiceMode === "tap_reading" && (
                      <TapReadingView passages={data.tapReadings || []} />
                    )}

                    {/* PRACTICE MODE G: LUYỆN CẤU TRÚC & TIẾP NỐI MIMIKARA N3 */}
                    {practiceMode === "mimikara" && (
                      <MimikaraDrillView
                        drills={data.mimikaraDrills || []}
                        onRecordAction={() => recordStudyActivity()}
                      />
                    )}

                    {/* PRACTICE MODE A: ĐIỀN SAO (N3 · N2 · N1) */}
                    {practiceMode === "star" && (
                      <div className="space-y-4">
                        <StarStrategyGuide level={starLevel} />
                        <div className="bg-white dark:bg-[#111c20] p-3 rounded-2xl border border-[#d9e3e4] dark:border-slate-800 space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex rounded-lg p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
                              {(["N3", "N2", "N1"] as const).map((lv) => {
                                const cnt = data.starQuestions.filter(
                                  (s) => (s.level || "N1") === lv
                                ).length;
                                return (
                                  <button
                                    key={lv}
                                    onClick={() => {
                                      setStarLevel(lv);
                                      setStarPart(0);
                                    }}
                                    className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-bold cursor-pointer whitespace-nowrap ${
                                      starLevel === lv
                                        ? "bg-[#004646] text-[#27c4b5]"
                                        : "text-[#667279]"
                                    }`}
                                  >
                                    {lv} ({cnt})
                                  </button>
                                );
                              })}
                            </div>
                            <button
                              onClick={() => {
                                setStarOrder((prev) => shuffleArray(prev));
                                setStarIndex(0);
                                setStarSlots([null, null, null, null]);
                                setStarChecked(false);
                              }}
                              className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              <Shuffle className="w-3.5 h-3.5" /> Trộn
                            </button>
                          </div>

                          <div className="flex items-center gap-2 sm:flex-1 sm:justify-end">
                            <select
                              value={starPart}
                              onChange={(e) => setStarPart(Number(e.target.value))}
                              className="flex-1 sm:flex-none min-w-0 px-2.5 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                            >
                              {(() => {
                                const lvItems = data.starQuestions.filter(
                                  (s) => (s.level || "N1") === starLevel
                                );
                                const parts = Array.from(
                                  new Set(lvItems.map((s) => s.part))
                                ).sort((a, b) => a - b);
                                return (
                                  <>
                                    <option value={0}>
                                      Tất cả {parts.length} phần ({lvItems.length} câu)
                                    </option>
                                    {parts.map((p) => {
                                      const pCnt = lvItems.filter((s) => s.part === p).length;
                                      return (
                                        <option key={p} value={p}>
                                          Phần {p} ({pCnt} câu)
                                        </option>
                                      );
                                    })}
                                  </>
                                );
                              })()}
                            </select>
                            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={starOnlyWrong}
                                onChange={(e) => setStarOnlyWrong(e.target.checked)}
                              />
                              Sai ({wrongStar.size})
                            </label>
                            <button
                              onClick={() => {
                                setStarOrder((prev) => shuffleArray(prev));
                                setStarIndex(0);
                                setStarSlots([null, null, null, null]);
                                setStarChecked(false);
                              }}
                              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer shrink-0 whitespace-nowrap"
                            >
                              <Shuffle className="w-3.5 h-3.5" /> Trộn
                            </button>
                          </div>
                        </div>

                        {!currentStar ? (
                          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-[#667279]">
                            Không có câu Điền Sao nào khớp bộ lọc.
                          </div>
                        ) : (
                          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667279]">
                              <span>
                                {currentStar.level || "N1"} · Câu {starIndex + 1} / {starOrder.length} · Mã #{currentStar.id % 1000 || currentStar.id} (Phần {currentStar.part})
                              </span>
                              <div className="flex items-center gap-1.5">
                                {!starChecked && starActiveSlot !== null && (
                                  <span className="px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-bold">
                                    Đang chọn: {starActiveSlot === currentStar.star - 1 ? "ô ★" : `ô #${starActiveSlot + 1}`}
                                  </span>
                                )}
                                <span className="px-2.5 py-0.5 rounded-full bg-[#ffebeb] dark:bg-[#3a1618] text-[#ed3838] font-bold">
                                  Tìm mảnh ở vị trí ★
                                </span>
                              </div>
                            </div>

                            <div className="font-jp text-base sm:text-lg leading-loose flex flex-wrap items-center gap-1.5">
                              <span>{currentStar.prefix}</span>
                              {[0, 1, 2, 3].map((slotIdx) => {
                                const isStarSlot = slotIdx === currentStar.star - 1;
                                const choiceIdx = starSlots[slotIdx];
                                const isActive = !starChecked && starActiveSlot === slotIdx;
                                const slotOk =
                                  starChecked &&
                                  choiceIdx !== null &&
                                  currentStar.order &&
                                  choiceIdx === currentStar.order[slotIdx];
                                const slotBad =
                                  starChecked &&
                                  choiceIdx !== null &&
                                  currentStar.order &&
                                  choiceIdx !== currentStar.order[slotIdx];
                                return (
                                  <button
                                    key={slotIdx}
                                    type="button"
                                    disabled={starChecked}
                                    onClick={() => {
                                      if (choiceIdx !== null) {
                                        setStarSlots((prev) => {
                                          const next = [...prev];
                                          next[slotIdx] = null;
                                          return next;
                                        });
                                        setStarActiveSlot(slotIdx);
                                      } else {
                                        setStarActiveSlot(slotIdx);
                                      }
                                    }}
                                    className={`inline-flex items-center justify-center gap-1 min-w-[56px] px-2 py-1 rounded-xl border-2 text-sm font-bold transition cursor-pointer ${
                                      slotOk
                                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200"
                                        : slotBad
                                          ? "border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200"
                                          : isActive
                                            ? isStarSlot
                                              ? "border-[#ed3838] ring-2 ring-[#ed3838]/60 bg-[#ffe0e0] dark:bg-[#4a1a1d] text-[#ed3838] dark:text-[#ff8585] scale-[1.03]"
                                              : "border-[#27c4b5] ring-2 ring-[#27c4b5]/60 bg-[#e6f7f5] dark:bg-[#0d3b37] text-[#004646] dark:text-[#7ef2e6] scale-[1.03]"
                                            : isStarSlot
                                              ? "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-[#ed3838] dark:text-[#ff8585]"
                                              : "border-[#d9e3e4] dark:border-slate-700 bg-[#f7f4ed] dark:bg-slate-900 hover:border-[#27c4b5]"
                                    }`}
                                  >
                                    <span
                                      className={`text-[10px] font-black ${
                                        isStarSlot
                                          ? "text-[#ed3838] dark:text-[#ff8585]"
                                          : "text-slate-400 dark:text-slate-500"
                                      }`}
                                    >
                                      {isStarSlot ? "★" : `#${slotIdx + 1}`}
                                    </span>
                                    <span>
                                      {choiceIdx !== null ? currentStar.choices[choiceIdx] : "___"}
                                    </span>
                                  </button>
                                );
                              })}
                              <span>{currentStar.suffix}</span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                              {currentStar.choices.map((ch, idx) => {
                                const chosenPos = starSlots.indexOf(idx);
                                const used = chosenPos !== -1;
                                const nextEmptyAfter = (arr: (number | null)[], from: number) => {
                                  for (let off = 1; off <= 4; off++) {
                                    const k = (from + off) % 4;
                                    if (arr[k] === null) return k;
                                  }
                                  return null;
                                };
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={starChecked}
                                    onClick={() => {
                                      if (used) {
                                        if (
                                          starActiveSlot !== null &&
                                          starActiveSlot !== chosenPos &&
                                          starSlots[starActiveSlot] === null
                                        ) {
                                          const target = starActiveSlot;
                                          const next = [...starSlots];
                                          next[chosenPos] = null;
                                          next[target] = idx;
                                          setStarSlots(next);
                                          setStarActiveSlot(nextEmptyAfter(next, target));
                                        } else {
                                          const next = [...starSlots];
                                          next[chosenPos] = null;
                                          setStarSlots(next);
                                          setStarActiveSlot(chosenPos);
                                        }
                                        return;
                                      }
                                      const target =
                                        starActiveSlot !== null && starSlots[starActiveSlot] === null
                                          ? starActiveSlot
                                          : starSlots.findIndex((x) => x === null);
                                      if (target === -1) return;
                                      const next = [...starSlots];
                                      next[target] = idx;
                                      setStarSlots(next);
                                      setStarActiveSlot(nextEmptyAfter(next, target));
                                    }}
                                    className={`p-3 rounded-xl border font-jp-sans text-sm font-semibold transition cursor-pointer flex items-center justify-between gap-2 ${
                                      used
                                        ? "border-[#27c4b5] bg-[#e6f7f5]/70 dark:bg-[#0d3b37]/60 text-[#004646] dark:text-[#7ef2e6]"
                                        : "border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] bg-[#f8fbfa] dark:bg-[#0b1215]"
                                    }`}
                                  >
                                    <span>
                                      {idx + 1}. {ch}
                                    </span>
                                    {used && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#004646] text-white text-[10px] font-black">
                                        {chosenPos === currentStar.star - 1 ? "★" : `#${chosenPos + 1}`}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              <button
                                disabled={starChecked || starSlots[currentStar.star - 1] === null}
                                onClick={() => {
                                  setStarChecked(true);
                                  const ok = starSlots[currentStar.star - 1] === currentStar.answer - 1;
                                  recordAnswer("star_order", currentStar.id, ok);
                                }}
                                className="px-3 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                              >
                                Kiểm tra ★
                              </button>
                              <button
                                onClick={() => {
                                  setStarSlots([null, null, null, null]);
                                  setStarActiveSlot(0);
                                  setStarChecked(false);
                                }}
                                className="px-3 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-700 cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
                              </button>
                              {!starChecked && (
                                <button
                                  onClick={() => setStarChecked(true)}
                                  className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 cursor-pointer whitespace-nowrap"
                                >
                                  💡 Giải
                                </button>
                              )}
                              <AiTranslateButton
                                text={
                                  currentStar.full_sentence ||
                                  `${currentStar.prefix}${currentStar.choices.join(" ")}${currentStar.suffix}`
                                }
                                context={`Câu Điền Sao JLPT ${currentStar.level || "N1"}`}
                                label="AI Dịch"
                                compact
                              />
                            </div>

                            {starChecked && (
                              <div className="p-4 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-800 space-y-2 text-sm">
                                {starSlots[currentStar.star - 1] === null ? (
                                  <div className="text-[#004646] dark:text-[#27c4b5] font-bold">
                                    💡 Hướng dẫn giải — Vị trí ★ là: {currentStar.answer}.{" "}
                                    {currentStar.choices[currentStar.answer - 1]}
                                  </div>
                                ) : starSlots[currentStar.star - 1] === currentStar.answer - 1 ? (
                                  <div className="text-[#004646] dark:text-[#27c4b5] font-bold flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4" /> Chính xác! Vị trí ★ là:{" "}
                                    {currentStar.answer}. {currentStar.choices[currentStar.answer - 1]}
                                  </div>
                                ) : (
                                  <div className="text-[#ed3838] font-bold flex items-center gap-1.5">
                                    <XCircle className="w-4 h-4" /> Chưa đúng! Vị trí ★ phải là:{" "}
                                    {currentStar.answer}. {currentStar.choices[currentStar.answer - 1]}
                                  </div>
                                )}
                                <div className="font-jp">
                                  <strong>Thứ tự đúng:</strong>{" "}
                                  {currentStar.order.map((c) => currentStar.choices[c]).join(" → ")}
                                </div>
                                {currentStar.full_sentence && (
                                  <div className="font-jp text-slate-800 dark:text-slate-200">
                                    <strong>Câu hoàn chỉnh:</strong>{" "}
                                    <RubyText key={currentStar.id} text={currentStar.full_sentence} />
                                  </div>
                                )}
                                {currentStar.meaning ? (
                                  <div className="whitespace-pre-line text-xs text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
                                    <strong>Dịch:</strong> {currentStar.meaning}
                                  </div>
                                ) : (
                                  <div className="pt-1">
                                    <AiTranslateButton
                                      text={
                                        currentStar.full_sentence ||
                                        `${currentStar.prefix}${currentStar.order.map((c) => currentStar.choices[c]).join("")}${currentStar.suffix}`
                                      }
                                      context={`Câu Điền Sao JLPT ${currentStar.level || "N1"}`}
                                      label="AI Dịch câu này"
                                      compact
                                    />
                                  </div>
                                )}
                                {currentStar.explanation && (
                                  <div className="whitespace-pre-line text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-t border-[#e3dec9] dark:border-slate-700 pt-2">
                                    {currentStar.explanation}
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
                                  setStarActiveSlot(0);
                                  setStarChecked(false);
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                              >
                                ← Câu trước
                              </button>
                              <button
                                disabled={starIndex >= starOrder.length - 1}
                                onClick={() => {
                                  setStarIndex((i) => Math.min(starOrder.length - 1, i + 1));
                                  setStarSlots([null, null, null, null]);
                                  setStarActiveSlot(0);
                                  setStarChecked(false);
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer"
                              >
                                Câu tiếp theo →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PRACTICE MODE B: TRẮC NGHIỆM NGỮ PHÁP (N3 + N2 + N1) */}
                    {practiceMode === "quiz" && (
                      <div className="space-y-4">
                        <GrammarQuizStrategyGuide />

                        <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-[#111c20] p-3 rounded-2xl border border-[#d9e3e4] dark:border-slate-800">
                          <div className="flex flex-wrap gap-2 items-center">
                            <div className="inline-flex rounded-lg p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
                              {(["N3", "N2", "N1"] as const).map((lv) => (
                                <button
                                  key={lv}
                                  onClick={() => {
                                    setQLevel(lv);
                                    setQGroup(0);
                                  }}
                                  className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                                    qLevel === lv
                                      ? "bg-[#004646] text-[#27c4b5]"
                                      : "text-[#667279]"
                                  }`}
                                >
                                  {lv}
                                </button>
                              ))}
                            </div>
                            <select
                              value={qGroup}
                              onChange={(e) => setQGroup(Number(e.target.value))}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                            >
                              <option value={0}>
                                Tất cả chủ đề {qLevel} ({qOrder.length} câu)
                              </option>
                              {quizGroups.map(([id, name]) => (
                                <option key={id} value={id}>
                                  Nhóm {id}: {name}
                                </option>
                              ))}
                            </select>
                            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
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
                              setQEliminated(new Set());
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer"
                          >
                            <Shuffle className="w-3.5 h-3.5" /> Xáo trộn
                          </button>
                        </div>

                        {!currentGrammarQuiz ? (
                          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-[#667279]">
                            Không có câu hỏi nào khớp bộ lọc.
                          </div>
                        ) : (
                          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-4">
                            <div className="flex items-center justify-between text-xs text-[#667279]">
                              <span>
                                Câu {qIndex + 1} / {qOrder.length} (Nhóm {currentGrammarQuiz.group_id})
                              </span>
                              {wrongGrammar.has(currentGrammarQuiz.id) && (
                                <span className="px-2 py-0.5 rounded-full bg-[#ffebeb] text-[#ed3838] font-bold">
                                  Sổ câu sai
                                </span>
                              )}
                            </div>

                            <div className="font-jp text-lg sm:text-xl font-bold leading-relaxed">
                              <RubyText
                                key={currentGrammarQuiz.id}
                                text={currentGrammarQuiz.question}
                              />
                            </div>

                            {qSelected === null && (
                              <GrammarQuizStepHint
                                question={currentGrammarQuiz.question}
                                options={currentGrammarQuiz.options}
                                questionKey={currentGrammarQuiz.id}
                                allGrammar={data.grammarPoints}
                                promptType="book_mcq"
                              />
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {currentGrammarQuiz.options.map((opt, idx) => {
                                const optNum = idx + 1;
                                const isPicked = qSelected === optNum;
                                const isCorrectOpt = currentGrammarQuiz.correct_option === optNum;
                                const isElim = qSelected === null && qEliminated.has(optNum);
                                let style =
                                  "border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] bg-[#f8fbfa] dark:bg-[#0b1215]";
                                if (isElim) {
                                  style =
                                    "border-dashed border-[#d9e3e4] dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-50";
                                }
                                if (qSelected !== null) {
                                  if (isCorrectOpt) {
                                    style =
                                      "border-[#27c4b5] bg-[#e6f7f5] dark:bg-[#0d3b37] text-[#004646] dark:text-[#7ee2d7]";
                                  } else if (isPicked) {
                                    style =
                                      "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-[#9b1c1c] dark:text-[#ff9c9c]";
                                  }
                                }
                                return (
                                  <div key={idx} className="flex items-stretch gap-1.5">
                                    <button
                                      disabled={qSelected !== null}
                                      onClick={() => {
                                        setQSelected(optNum);
                                        recordAnswer("grammar_mcq", currentGrammarQuiz.id, isCorrectOpt);
                                      }}
                                      className={`flex-1 p-3.5 rounded-xl border text-left font-jp-sans text-base font-medium transition flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                                    >
                                      <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-[#d9e3e4] dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                                        {optNum}
                                      </span>
                                      <span className={isElim ? "line-through" : ""}>{opt}</span>
                                    </button>
                                    {qSelected === null && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setQEliminated((prev) => {
                                            const next = new Set(prev);
                                            if (next.has(optNum)) next.delete(optNum);
                                            else next.add(optNum);
                                            return next;
                                          });
                                        }}
                                        title={isElim ? "Bỏ gạch loại" : "Gạch loại đáp án này"}
                                        className={`px-2.5 rounded-xl border text-xs font-extrabold transition cursor-pointer shrink-0 ${
                                          isElim
                                            ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                                            : "border-[#d9e3e4] dark:border-slate-800 bg-[#f8fbfa] dark:bg-[#0b1215] text-slate-400 hover:text-rose-600 hover:border-rose-300"
                                        }`}
                                      >
                                        ✕
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {qSelected === null && (
                                <button
                                  onClick={() => setQSelected(0)}
                                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 cursor-pointer"
                                >
                                  💡 Xem đáp án &amp; giải thích
                                </button>
                              )}
                              <AiTranslateButton
                                text={
                                  currentGrammarQuiz.completed_sentence ||
                                  currentGrammarQuiz.question
                                }
                                context={`Câu trắc nghiệm ngữ pháp JLPT ${currentGrammarQuiz.level || "N1"}`}
                                label="AI Dịch câu này"
                                compact
                              />
                            </div>

                            {qSelected !== null && (
                              <div className="p-4 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-800 space-y-2 text-sm">
                                <div className="font-bold">
                                  {qSelected === 0 ? (
                                    <span className="text-[#004646] dark:text-[#27c4b5]">
                                      💡 Hướng dẫn giải — Đáp án đúng là số {currentGrammarQuiz.correct_option}
                                    </span>
                                  ) : qSelected === currentGrammarQuiz.correct_option ? (
                                    <span className="text-[#004646] dark:text-[#27c4b5] flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4" /> Chính xác!
                                    </span>
                                  ) : (
                                    <span className="text-[#ed3838] flex items-center gap-1.5">
                                      <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là số{" "}
                                      {currentGrammarQuiz.correct_option}
                                    </span>
                                  )}
                                </div>
                                {currentGrammarQuiz.completed_sentence && (
                                  <div className="font-jp">
                                    <strong>Câu hoàn chỉnh:</strong> {currentGrammarQuiz.completed_sentence}
                                  </div>
                                )}
                                {currentGrammarQuiz.translation ? (
                                  <div>
                                    <strong>Dịch:</strong> {currentGrammarQuiz.translation}
                                  </div>
                                ) : (
                                  <div className="pt-1">
                                    <AiTranslateButton
                                      text={
                                        currentGrammarQuiz.completed_sentence ||
                                        currentGrammarQuiz.question
                                      }
                                      context={`Câu trắc nghiệm ngữ pháp JLPT ${currentGrammarQuiz.level || "N1"}`}
                                      label="AI Dịch câu này"
                                      compact
                                    />
                                  </div>
                                )}
                                {currentGrammarQuiz.explanation && (
                                  <div className="whitespace-pre-line text-slate-700 dark:text-slate-300">
                                    <strong>Giải thích:</strong> {currentGrammarQuiz.explanation}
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
                                  setQEliminated(new Set());
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                              >
                                ← Câu trước
                              </button>
                              <button
                                disabled={qIndex >= qOrder.length - 1}
                                onClick={() => {
                                  setQIndex((i) => Math.min(qOrder.length - 1, i + 1));
                                  setQSelected(null);
                                  setQEliminated(new Set());
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer"
                              >
                                Câu tiếp theo →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PRACTICE MODE C: ĐỌC HIỂU (5) */}
                    {practiceMode === "reading" && currentReading && (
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
                              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                                rIndex === idx
                                  ? "bg-[#004646] text-white"
                                  : "bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800"
                              }`}
                            >
                              Bài {idx + 1}
                            </button>
                          ))}
                        </div>

                        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-4">
                          <h3 className="font-bold text-lg text-[#004646] dark:text-[#27c4b5]">
                            {currentReading.title}
                          </h3>
                          <div className="font-jp whitespace-pre-line leading-8 text-base p-4 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
                            <RubyText key={currentReading.id} text={currentReading.passage} />
                          </div>

                          <div className="space-y-4">
                            {currentReading.questions.map((rq) => {
                              const picked = rAnswers[rq.slot];
                              return (
                                <div
                                  key={rq.slot}
                                  className="p-4 rounded-xl border border-[#d9e3e4] dark:border-slate-800 space-y-2.5"
                                >
                                  <div className="font-bold text-sm">Chỗ trống ({rq.slot})</div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {rq.options.map((opt, idx) => {
                                      const optNum = idx + 1;
                                      const isPicked = picked === optNum;
                                      const isRight = rq.correct_option === optNum;
                                      let cls =
                                        "border-[#d9e3e4] dark:border-slate-800 bg-[#f8fbfa] dark:bg-[#0b1215]";
                                      if (rChecked) {
                                        if (isRight) cls = "border-[#27c4b5] bg-[#e6f7f5] dark:bg-[#0d3b37]";
                                        else if (isPicked) cls = "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618]";
                                      } else if (isPicked) {
                                        cls = "border-[#004646] bg-[#e6f0f2] dark:bg-[#133133]";
                                      }
                                      return (
                                        <button
                                          key={idx}
                                          disabled={rChecked}
                                          onClick={() =>
                                            setRAnswers((prev) => ({ ...prev, [rq.slot]: optNum }))
                                          }
                                          className={`p-2.5 rounded-xl border text-left font-jp-sans text-sm cursor-pointer ${cls}`}
                                        >
                                          {optNum}. {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {rChecked && rq.explanation && (
                                    <div className="text-xs text-slate-700 dark:text-slate-300 bg-[#f7f4ed] dark:bg-[#162024] p-3 rounded-xl whitespace-pre-line">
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
                              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] cursor-pointer"
                            >
                              Chấm điểm bài đọc
                            </button>
                            <button
                              onClick={() => {
                                setRAnswers({});
                                setRChecked(false);
                              }}
                              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-800 cursor-pointer flex items-center gap-1"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Làm lại
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PRACTICE MODE D: TỪ VỰNG & KANJI (N1 · N2 · N3) */}
                    {practiceMode === "vocab" && (
                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2 items-center justify-between bg-white dark:bg-[#111c20] p-3 rounded-2xl border border-[#d9e3e4] dark:border-slate-800">
                          <div className="flex flex-wrap gap-2 items-center">
                            <div className="inline-flex rounded-lg p-0.5 bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800">
                              {(["N3", "N2", "N1"] as const).map((lv) => {
                                const cnt = data.vocabQuiz.filter(
                                  (v) => (v.level || "N1") === lv
                                ).length;
                                return (
                                  <button
                                    key={lv}
                                    onClick={() => {
                                      setVLevel(lv);
                                      setVMondai(0);
                                    }}
                                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                                      vLevel === lv
                                        ? "bg-[#004646] text-[#27c4b5]"
                                        : "text-[#667279]"
                                    }`}
                                  >
                                    {lv} ({cnt})
                                  </button>
                                );
                              })}
                            </div>
                            <select
                              value={vMondai}
                              onChange={(e) => setVMondai(Number(e.target.value))}
                              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                            >
                              {(() => {
                                const lvItems = data.vocabQuiz.filter(
                                  (v) => (v.level || "N1") === vLevel
                                );
                                const mondais = Array.from(
                                  new Set(lvItems.map((v) => v.mondai))
                                ).sort((a, b) => a - b);
                                return (
                                  <>
                                    <option value={0}>
                                      Tất cả Mondai {vLevel} ({lvItems.length} câu)
                                    </option>
                                    {mondais.map((m) => {
                                      const mCnt = lvItems.filter((v) => v.mondai === m).length;
                                      const label =
                                        MONDAI_NAMES[vLevel]?.[m] || `Mondai ${m}`;
                                      return (
                                        <option key={m} value={m}>
                                          {label} ({mCnt})
                                        </option>
                                      );
                                    })}
                                  </>
                                );
                              })()}
                            </select>
                            <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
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
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer"
                          >
                            <Shuffle className="w-3.5 h-3.5" /> Xáo trộn
                          </button>
                        </div>

                        {!currentVocabQuiz ? (
                          <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 text-[#667279]">
                            Không có câu từ vựng nào khớp bộ lọc.
                          </div>
                        ) : (
                          <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-4">
                            <div className="flex items-center justify-between text-xs text-[#667279]">
                              <span>
                                Câu {vIndex + 1} / {vOrder.length} · Mondai {currentVocabQuiz.mondai}{" "}
                                {currentVocabQuiz.exam_period ? `(${currentVocabQuiz.exam_period})` : ""}
                              </span>
                              {currentVocabQuiz.target_word && (
                                <span className="font-jp font-bold text-[#004646] dark:text-[#27c4b5]">
                                  Từ khóa: {currentVocabQuiz.target_word}
                                </span>
                              )}
                            </div>

                            <div className="font-jp text-lg sm:text-xl font-bold leading-relaxed">
                              <RubyText
                                key={currentVocabQuiz.id}
                                text={currentVocabQuiz.question}
                                disabled={currentVocabQuiz.mondai === 1 && vSelected === null}
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {currentVocabQuiz.options.map((opt, idx) => {
                                const optNum = idx + 1;
                                const isPicked = vSelected === optNum;
                                const isCorrectOpt = currentVocabQuiz.correct_option === optNum;
                                let style =
                                  "border-[#d9e3e4] dark:border-slate-800 hover:border-[#27c4b5] bg-[#f8fbfa] dark:bg-[#0b1215]";
                                if (vSelected !== null) {
                                  if (isCorrectOpt) {
                                    style =
                                      "border-[#27c4b5] bg-[#e6f7f5] dark:bg-[#0d3b37] text-[#004646] dark:text-[#7ee2d7]";
                                  } else if (isPicked) {
                                    style =
                                      "border-[#ed3838] bg-[#ffebeb] dark:bg-[#3a1618] text-[#9b1c1c] dark:text-[#ff9c9c]";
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
                                    className={`p-3.5 rounded-xl border text-left font-jp-sans text-base font-medium transition flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${style}`}
                                  >
                                    <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-[#d9e3e4] dark:border-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                                      {optNum}
                                    </span>
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {vSelected === null && (
                                <button
                                  onClick={() => setVSelected(0)}
                                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 cursor-pointer"
                                >
                                  💡 Xem hướng dẫn giải
                                </button>
                              )}
                              <AiTranslateButton
                                text={currentVocabQuiz.question.replace(/[【】]/g, "")}
                                context={`Câu Từ vựng / Kanji JLPT ${currentVocabQuiz.level || "N1"} · Từ hỏi: ${currentVocabQuiz.target_word || ""}`}
                                label="AI Dịch câu này"
                                compact
                              />
                            </div>

                            {vSelected !== null && (
                              <div className="p-4 rounded-xl bg-[#f7f4ed] dark:bg-[#162024] border border-[#e3dec9] dark:border-slate-800 space-y-2 text-sm">
                                <div className="font-bold">
                                  {vSelected === 0 ? (
                                    <span className="text-[#004646] dark:text-[#27c4b5]">
                                      💡 Hướng dẫn giải — Đáp án đúng là số {currentVocabQuiz.correct_option}
                                    </span>
                                  ) : vSelected === currentVocabQuiz.correct_option ? (
                                    <span className="text-[#004646] dark:text-[#27c4b5] flex items-center gap-1.5">
                                      <CheckCircle2 className="w-4 h-4" /> Chính xác!
                                    </span>
                                  ) : (
                                    <span className="text-[#ed3838] flex items-center gap-1.5">
                                      <XCircle className="w-4 h-4" /> Chưa đúng — Đáp án đúng là số{" "}
                                      {currentVocabQuiz.correct_option}
                                    </span>
                                  )}
                                </div>
                                {currentVocabQuiz.translation ? (
                                  <div>
                                    <strong>Nghĩa:</strong> {currentVocabQuiz.translation}
                                  </div>
                                ) : (
                                  <div className="pt-1">
                                    <AiTranslateButton
                                      text={currentVocabQuiz.question.replace(/[【】]/g, "")}
                                      context={`Câu Từ vựng / Kanji JLPT ${currentVocabQuiz.level || "N1"} · Từ hỏi: ${currentVocabQuiz.target_word || ""}`}
                                      label="AI Dịch câu này"
                                      compact
                                    />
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
                                className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#d9e3e4] dark:border-slate-800 disabled:opacity-40 cursor-pointer"
                              >
                                ← Câu trước
                              </button>
                              <button
                                disabled={vIndex >= vOrder.length - 1}
                                onClick={() => {
                                  setVIndex((i) => Math.min(vOrder.length - 1, i + 1));
                                  setVSelected(null);
                                }}
                                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] disabled:opacity-40 cursor-pointer"
                              >
                                Câu tiếp theo →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ==================== PILLAR 3: ÔN TẬP HÔM NAY & ĐỒNG BỘ ==================== */}
            {pillar === "review" && (
              <section className="space-y-5">
                <div className="pb-3 border-b border-[#d9e3e4] dark:border-slate-800">
                  <h2 className="text-lg font-extrabold text-[#004646] dark:text-white">
                    Ôn Tập Hôm Nay & Đồng Bộ Dữ Liệu
                  </h2>
                  <p className="text-xs text-[#667279] dark:text-slate-400">
                    Theo dõi thẻ Flashcard SRS đến hạn, sổ câu làm sai và đồng bộ tiến độ qua Neon PostgreSQL.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
                    <div className="text-xs text-[#667279]">Flashcard Ngữ pháp đến hạn</div>
                    <div className="text-2xl font-extrabold text-[#004646] dark:text-[#27c4b5]">
                      {dueSrsCount} thẻ
                    </div>
                    <button
                      onClick={() => {
                        setPillar("learn");
                        setLearnSub("flashcard");
                        setActiveGrammarId(null);
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold bg-[#004646] text-white cursor-pointer"
                    >
                      Ôn Flashcard ngay
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
                    <div className="text-xs text-[#667279]">Câu Điền Sao làm sai</div>
                    <div className="text-2xl font-extrabold text-[#ed3838]">{wrongStar.size}</div>
                    <button
                      disabled={wrongStar.size === 0}
                      onClick={() => {
                        setStarPart(0);
                        setStarOnlyWrong(true);
                        setPillar("practice");
                        setPracticeMode("star");
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold border border-[#d9e3e4] dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Ôn lại Điền Sao
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
                    <div className="text-xs text-[#667279]">Câu Ngữ pháp làm sai</div>
                    <div className="text-2xl font-extrabold text-[#ed3838]">{wrongGrammar.size}</div>
                    <button
                      disabled={wrongGrammar.size === 0}
                      onClick={() => {
                        setQGroup(0);
                        setQOnlyWrong(true);
                        setPillar("practice");
                        setPracticeMode("quiz");
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold border border-[#d9e3e4] dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Ôn lại Ngữ pháp
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-2">
                    <div className="text-xs text-[#667279]">Câu Từ vựng làm sai</div>
                    <div className="text-2xl font-extrabold text-amber-600">{wrongVocab.size}</div>
                    <button
                      disabled={wrongVocab.size === 0}
                      onClick={() => {
                        setVMondai(0);
                        setVOnlyWrong(true);
                        setPillar("practice");
                        setPracticeMode("vocab");
                      }}
                      className="w-full py-2 rounded-xl text-xs font-bold border border-[#d9e3e4] dark:border-slate-700 disabled:opacity-40 cursor-pointer"
                    >
                      Ôn lại Từ vựng
                    </button>
                  </div>
                </div>

                {/* Sync Profile Card */}
                <div className="p-5 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-[#004646] dark:text-[#27c4b5]" />
                      <div>
                        <h3 className="font-bold text-sm">Đồng bộ tiến độ (Neon PostgreSQL)</h3>
                        <p className="text-xs text-[#667279]">
                          Nhập chung 1 mã hồ sơ (vd: <code>kian</code> hoặc <code>chigai</code>) để tách riêng tiến độ giữa 2 người.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => syncProgressBackground(userKey)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f7f4ed] dark:bg-slate-800 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Đồng bộ ngay
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#d9e3e4] dark:border-slate-800">
                    <label className="text-xs font-bold">Mã hồ sơ (User Key):</label>
                    <input
                      value={userKey}
                      onChange={(e) => setUserKey(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                      placeholder="vd: kian"
                    />
                    <button
                      onClick={() => {
                        localStorage.setItem("n1_user_key", userKey);
                        void syncProgressBackground(userKey);
                      }}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#004646] text-white cursor-pointer"
                    >
                      Lưu hồ sơ
                    </button>
                  </div>
                </div>

                {/* Quick Add Grammar Question */}
                <form
                  onSubmit={handleCreateQuestion}
                  className="p-5 rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center gap-2 font-bold text-sm text-[#004646] dark:text-[#27c4b5]">
                    <PlusCircle className="w-4 h-4" />
                    Thêm nhanh câu hỏi Ngữ pháp N1 mới (lưu Neon DB, tự lọc trùng SHA-256)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <select
                      value={newQ.topic_id}
                      onChange={(e) => setNewQ({ ...newQ, topic_id: Number(e.target.value) })}
                      className="px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                    >
                      {grammarGroups.map(([id, name]) => (
                        <option key={id} value={id}>
                          Nhóm {id}: {name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={newQ.correct_option}
                      onChange={(e) => setNewQ({ ...newQ, correct_option: Number(e.target.value) })}
                      className="px-3 py-2 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          Đáp án đúng: {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <textarea
                    required
                    rows={2}
                    value={newQ.question}
                    onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
                    placeholder="Câu hỏi tiếng Nhật..."
                    className="w-full p-2.5 text-sm font-jp rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(["opt1", "opt2", "opt3", "opt4"] as const).map((field, idx) => (
                      <input
                        key={field}
                        required
                        value={newQ[field]}
                        onChange={(e) => setNewQ({ ...newQ, [field]: e.target.value })}
                        placeholder={`Lựa chọn ${idx + 1}`}
                        className="px-3 py-2 text-sm font-jp-sans rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                      />
                    ))}
                  </div>
                  <input
                    value={newQ.translation_vi}
                    onChange={(e) => setNewQ({ ...newQ, translation_vi: e.target.value })}
                    placeholder="Dịch tiếng Việt"
                    className="w-full px-3 py-2 text-sm rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                  />
                  <textarea
                    rows={2}
                    value={newQ.why_correct_vi}
                    onChange={(e) => setNewQ({ ...newQ, why_correct_vi: e.target.value })}
                    placeholder="Giải thích tại sao đáp án đúng và các đáp án khác sai..."
                    className="w-full p-2.5 text-sm rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#d9e3e4] dark:border-slate-800"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-[#004646] text-white hover:bg-[#003838] cursor-pointer"
                  >
                    Lưu câu hỏi
                  </button>
                  {adminMsg && <div className="text-xs text-[#667279]">{adminMsg}</div>}
                </form>
              </section>
            )}
          </>
        )}
      </main>

      {editingGrammar && (
        <GrammarEditModal
          grammar={editingGrammar}
          hasOverride={overrideIds.has(editingGrammar.id)}
          onSave={handleSaveGrammarOverride}
          onReset={handleResetGrammarOverride}
          onClose={() => setEditingGrammar(null)}
        />
      )}

      <MaziiDictModal
        open={dictOpen}
        initialQuery={dictQuery}
        allGrammar={data?.grammarPoints ?? []}
        onClose={() => setDictOpen(false)}
        onSelectGrammar={(id, lv) => {
          setGLevel(lv);
          setGGroup(0);
          setPillar("learn");
          openGrammarDetail(id);
        }}
      />
    </div>
  );
}
