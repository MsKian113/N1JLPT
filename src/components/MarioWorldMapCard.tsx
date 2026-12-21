"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Flag,
  Flame,
  Lock,
  Pencil,
  Play,
  RotateCcw,
  ShieldAlert,
  Star,
  Swords,
} from "lucide-react";
import type {
  GrammarPoint,
  GrammarQuizItem,
  MimikaraDrillItem,
  StarQuestionItem,
} from "@/lib/types";
import { getLocalDateKey, type SrsCardState, type SrsRating } from "@/lib/srs";
import {
  STRICT_BOSS_ROUND_MIN,
  STRICT_BOSS_TOTAL_MIN,
  STRICT_PASS_STAGE_PCT,
  buildWorldNodes,
  isWorldUnlocked,
  type JlptLevel,
  type RoadmapConfig,
  type StrictGameState,
  type WorldMapNode,
} from "@/lib/strict-mode";
import StrictStageModal from "./StrictStageModal";

const STORAGE_KEY = "jlpt_study_roadmap_v1";

const DEFAULT_CONFIG: RoadmapConfig = {
  startDate: getLocalDateKey(),
  weeksN3: 2,
  weeksN2: 3,
  weeksN1: 5,
  restSunday: true,
};

interface DayBadge {
  key: string;
  label: string;
  isToday: boolean;
  studied: boolean;
}

interface Props {
  grammarPoints: GrammarPoint[];
  grammarQuiz: GrammarQuizItem[];
  starQuestions: StarQuestionItem[];
  mimikaraDrills?: MimikaraDrillItem[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  strictState: StrictGameState;
  stateReady?: boolean;
  streak: number;
  todayCount: number;
  dailyTarget: number;
  last7Days: DayBadge[];
  onRateSrs: (grammarId: number, rating: SrsRating) => void;
  onEditGrammar?: (grammar: GrammarPoint) => void;
  onStudyGroup: (lv: JlptLevel, groupId: number) => void;
  onJumpToLevel: (lv: JlptLevel) => void;
  onCompleteLesson: (level: JlptLevel, groupId: number) => void;
  onFinishStageQuiz: (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongGrammarIds: number[]
  ) => void;
  onFinishStagePractice: (
    level: JlptLevel,
    groupId: number,
    pct: number,
    wrongStarIds: number[]
  ) => void;
  onClearStageReview: (level: JlptLevel, groupId: number) => void;
  onFinishBoss: (
    level: JlptLevel,
    weekNum: number,
    round1Score: number,
    round2Score: number,
    wrongGrammarIds: number[],
    wrongStarIds: number[]
  ) => void;
  onClearBossReview: (level: JlptLevel, weekNum: number) => void;
  onSaveRoadmapConfig?: (cfg: RoadmapConfig) => void;
  onRecordAction?: (count?: number) => void;
}

function parseLocalDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

function formatShortVi(d: Date): string {
  return `${d.getDate()}/${d.getMonth() + 1}`;
}

function formatWeekdayShort(d: Date): string {
  const names = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  return names[d.getDay()] || "";
}

function diffCalendarDays(target: Date, base: Date): number {
  const t = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const b = new Date(base.getFullYear(), base.getMonth(), base.getDate()).getTime();
  return Math.round((t - b) / 86400000);
}

interface WorldTheme {
  id: JlptLevel;
  worldNum: number;
  label: string;
  title: string;
  icon: string;
  waterTop: string;
  waterBottom: string;
  shore: string;
  landTop: string;
  landBottom: string;
  hill1: string;
  hill2: string;
  roadOuter: string;
  roadInner: string;
  roadCleared: string;
  treeColor1: string;
  treeColor2: string;
}

const WORLD_THEMES: Record<JlptLevel, WorldTheme> = {
  N3: {
    id: "N3",
    worldNum: 1,
    label: "W1 · N3",
    title: "Ốc đảo Xanh N3",
    icon: "🏝️",
    waterTop: "#38bdf8",
    waterBottom: "#0ea5e9",
    shore: "#fde68a",
    landTop: "#86efac",
    landBottom: "#4ade80",
    hill1: "#22c55e",
    hill2: "#16a34a",
    roadOuter: "#b45309",
    roadInner: "#fef3c7",
    roadCleared: "#f59e0b",
    treeColor1: "#f9a8d4",
    treeColor2: "#f472b6",
  },
  N2: {
    id: "N2",
    worldNum: 2,
    label: "W2 · N2",
    title: "Làng Lá Đỏ N2",
    icon: "🍁",
    waterTop: "#38bdf8",
    waterBottom: "#0284c7",
    shore: "#fed7aa",
    landTop: "#fde68a",
    landBottom: "#fcd34d",
    hill1: "#f97316",
    hill2: "#ea580c",
    roadOuter: "#9a3412",
    roadInner: "#ffedd5",
    roadCleared: "#ef4444",
    treeColor1: "#fb923c",
    treeColor2: "#dc2626",
  },
  N1: {
    id: "N1",
    worldNum: 3,
    label: "W3 · N1",
    title: "Đỉnh Phú Sĩ N1",
    icon: "🗻",
    waterTop: "#60a5fa",
    waterBottom: "#2563eb",
    shore: "#e0f2fe",
    landTop: "#dbeafe",
    landBottom: "#bfdbfe",
    hill1: "#6366f1",
    hill2: "#4f46e5",
    roadOuter: "#3730a3",
    roadInner: "#f8fafc",
    roadCleared: "#fbbf24",
    treeColor1: "#34d399",
    treeColor2: "#059669",
  },
};

type ChibiMood = "super" | "happy" | "oops" | "sleepy";

const CHIBI_MOOD_META: Record<
  ChibiMood,
  { src: string; faceSrc: string; badge: string; ring: string }
> = {
  super: {
    src: "/chibi/hero_super.webp?v=1",
    faceSrc: "/chibi/face_super.webp?v=2",
    badge: "✨ Sung sức!",
    ring: "border-amber-400 bg-amber-100 dark:border-amber-500",
  },
  happy: {
    src: "/chibi/hero_happy.webp?v=1",
    faceSrc: "/chibi/face_happy.webp?v=2",
    badge: "👍 Đang học!",
    ring: "border-emerald-400 bg-emerald-100 dark:border-emerald-500",
  },
  oops: {
    src: "/chibi/hero_oops.webp?v=1",
    faceSrc: "/chibi/face_oops.webp?v=2",
    badge: "💦 Ôn câu sai!",
    ring: "border-rose-400 bg-rose-100 dark:border-rose-500",
  },
  sleepy: {
    src: "/chibi/hero_sleepy.webp?v=1",
    faceSrc: "/chibi/face_sleepy.webp?v=2",
    badge: "😴 Dậy học nào!",
    ring: "border-sky-400 bg-sky-100 dark:border-sky-500",
  },
};

/** Pin mặt Chibi Mario tròn (cận mặt to đầy vòng tròn) đứng ngay trên ải hiện tại trên bản đồ. */
function RaccoonMarioSprite({
  x,
  y,
  mood,
}: {
  x: number;
  y: number;
  mood: ChibiMood;
}) {
  const hopDur = mood === "super" ? "0.9s" : mood === "sleepy" ? "2.1s" : "1.25s";
  const hopY = mood === "super" ? -6 : mood === "sleepy" ? -2 : -4;
  const clipId = `chibi-face-clip-${mood}`;
  const meta = CHIBI_MOOD_META[mood];

  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <defs>
        <clipPath id={clipId}>
          <circle cx="0" cy="-26" r="24" />
        </clipPath>
      </defs>
      <ellipse cx="0" cy="4" rx="12" ry="4" fill="rgba(0,0,0,0.26)" />
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0; 0 ${hopY}; 0 0`}
          dur={hopDur}
          repeatCount="indefinite"
        />
        {/* Mũi nhọn pin chỉ xuống ô ải */}
        <path
          d="M-6,-4 L0,4 L6,-4 Z"
          fill="#ffffff"
          stroke="#dc2626"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Vòng tròn mặt Chibi to đầy vòng tròn */}
        <circle cx="0" cy="-26" r="26" fill="#ffffff" stroke="#dc2626" strokeWidth="3" />
        <image
          href={meta.faceSrc}
          x="-24"
          y="-50"
          width="48"
          height="48"
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />
      </g>
    </g>
  );
}

/** Avatar mặt Chibi cận cảnh rõ nét ở thanh hành động dưới bản đồ. */
function ChibiAvatarBadge({
  mood,
  badgeText,
}: {
  mood: ChibiMood;
  badgeText?: string;
}) {
  const meta = CHIBI_MOOD_META[mood];
  const label = badgeText || meta.badge;
  return (
    <div
      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 overflow-hidden shadow-sm shrink-0 ${meta.ring}`}
      title={label}
    >
      <img
        src={meta.faceSrc}
        alt={label}
        width={64}
        height={64}
        loading="eager"
        decoding="async"
        className="w-full h-full object-cover"
        draggable={false}
      />
    </div>
  );
}

function MiniWorldTree({
  x,
  y,
  color1,
  color2,
}: {
  x: number;
  y: number;
  color1: string;
  color2: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <ellipse cx="0" cy="4" rx="9" ry="3" fill="rgba(0,0,0,0.14)" />
      <rect x="-2.2" y="-7" width="4.4" height="10" rx="1.5" fill="#78350f" />
      <circle cx="-5.5" cy="-10" r="6.5" fill={color2} />
      <circle cx="5.5" cy="-10" r="6.5" fill={color2} />
      <circle cx="0" cy="-15" r="7.5" fill={color1} />
      <circle cx="-2" cy="-17" r="2.2" fill="#ffffff" opacity="0.45" />
    </g>
  );
}

function MiniMushroom({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      <ellipse cx="0" cy="3" rx="6" ry="2.2" fill="rgba(0,0,0,0.14)" />
      <rect x="-3.5" y="-3" width="7" height="5.5" rx="2" fill="#fef3c7" stroke="#78350f" strokeWidth="1" />
      <path d="M-7.5,-2 C-7.5,-10 7.5,-10 7.5,-2 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
      <circle cx="-3" cy="-5.5" r="1.7" fill="#ffffff" />
      <circle cx="3" cy="-5.5" r="1.7" fill="#ffffff" />
      <circle cx="0" cy="-7.8" r="1.4" fill="#ffffff" />
    </g>
  );
}

/** Mini Boss Fortress / Final Castle Node on the path */
function BossFortressSvg({
  x,
  y,
  status,
  isFinal,
  isSelected,
  weekNum,
  dueDateStr,
  isOverdue,
  onClick,
}: {
  x: number;
  y: number;
  status: WorldMapNode["status"];
  isFinal?: boolean;
  isSelected: boolean;
  weekNum: number;
  dueDateStr?: string;
  isOverdue?: boolean;
  onClick: () => void;
}) {
  const isCleared = status === "CLEARED";
  const isLocked = status === "LOCKED";
  const isActive = !isCleared && !isLocked;

  const wallColor = isCleared
    ? "#fbbf24"
    : isLocked
    ? "#94a3b8"
    : isFinal
    ? "#e11d48"
    : "#9333ea";
  const darkWall = isCleared
    ? "#d97706"
    : isLocked
    ? "#64748b"
    : isFinal
    ? "#9f1239"
    : "#6b21a8";

  const pillLabel = dueDateStr
    ? `${isFinal ? "FINAL" : `BOSS W${weekNum}`} · ${dueDateStr}`
    : isFinal
    ? "FINAL"
    : `BOSS W${weekNum}`;
  const pillW = dueDateStr ? 76 : 48;

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      className="cursor-pointer"
      role="button"
    >
      {isActive && (
        <circle cx="0" cy="0" r="28" fill="none" stroke="#f59e0b" strokeWidth="3" opacity="0.75">
          <animate attributeName="r" values="23;31;23" dur="1.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0.15;0.9" dur="1.4s" repeatCount="indefinite" />
        </circle>
      )}
      {isSelected && (
        <circle cx="0" cy="0" r="26" fill="none" stroke="#ffffff" strokeWidth="3.5" />
      )}
      <ellipse cx="0" cy="14" rx="22" ry="7" fill="rgba(0,0,0,0.24)" />
      {/* Base fortress */}
      <rect x="-18" y="-11" width="36" height="23" rx="3" fill={wallColor} stroke="#1e293b" strokeWidth="1.6" />
      <rect x="-11" y="-22" width="22" height="12" rx="2" fill={darkWall} stroke="#1e293b" strokeWidth="1.4" />
      {/* Battlements */}
      <rect x="-18" y="-16" width="6" height="5" fill={wallColor} stroke="#1e293b" strokeWidth="1.1" />
      <rect x="12" y="-16" width="6" height="5" fill={wallColor} stroke="#1e293b" strokeWidth="1.1" />
      <rect x="-10" y="-26" width="5" height="4" fill={darkWall} stroke="#1e293b" strokeWidth="1.1" />
      <rect x="-2.5" y="-26" width="5" height="4" fill={darkWall} stroke="#1e293b" strokeWidth="1.1" />
      <rect x="5" y="-26" width="5" height="4" fill={darkWall} stroke="#1e293b" strokeWidth="1.1" />
      {/* Door */}
      <path d="M-5.5,12 L-5.5,2 A5.5,5.5 0 0,1 5.5,2 L5.5,12 Z" fill="#0f172a" />
      {/* Flag or Lock */}
      {isCleared ? (
        <text x="0" y="-30" textAnchor="middle" fontSize="14">
          👑
        </text>
      ) : isLocked ? (
        <text x="0" y="-29" textAnchor="middle" fontSize="11">
          🔒
        </text>
      ) : (
        <g>
          <line x1="0" y1="-26" x2="0" y2="-38" stroke="#1e293b" strokeWidth="1.8" />
          <path d="M0,-38 L12,-34 L0,-30 Z" fill="#facc15" stroke="#78350f" strokeWidth="1" />
        </g>
      )}
      {/* Label pill under fortress */}
      <g transform="translate(0, 25)">
        <rect
          x={-pillW / 2}
          y="-7.5"
          width={pillW}
          height="15"
          rx="7.5"
          fill={isOverdue ? "rgba(190,18,60,0.95)" : "rgba(15,23,42,0.88)"}
        />
        <text
          x="0"
          y="2.8"
          textAnchor="middle"
          fontSize="8.3"
          fontWeight="900"
          fill={isOverdue ? "#ffffff" : isFinal ? "#fde047" : "#f9a8d4"}
        >
          {pillLabel}
        </text>
      </g>
    </g>
  );
}

export default function MarioWorldMapCard({
  grammarPoints,
  grammarQuiz,
  starQuestions,
  mimikaraDrills = [],
  srsMap,
  strictState,
  stateReady = false,
  streak,
  todayCount,
  dailyTarget,
  last7Days,
  onRateSrs,
  onEditGrammar,
  onCompleteLesson,
  onFinishStageQuiz,
  onFinishStagePractice,
  onClearStageReview,
  onFinishBoss,
  onClearBossReview,
  onSaveRoadmapConfig,
  onRecordAction,
}: Props) {
  const [config, setConfig] = useState<RoadmapConfig>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<RoadmapConfig>;
          if (parsed.startDate) {
            return {
              startDate: parsed.startDate,
              weeksN3: Math.max(1, Math.min(12, Number(parsed.weeksN3) || 2)),
              weeksN2: Math.max(1, Math.min(16, Number(parsed.weeksN2) || 3)),
              weeksN1: Math.max(1, Math.min(20, Number(parsed.weeksN1) || 5)),
              restSunday: parsed.restSunday ?? true,
              updatedAt: parsed.updatedAt,
            };
          }
        }
      } catch {
        // ignore
      }
    }
    return DEFAULT_CONFIG;
  });
  const [draft, setDraft] = useState<RoadmapConfig>(config);
  const [editing, setEditing] = useState(false);
  const [activeLv, setActiveLv] = useState<JlptLevel>("N3");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [playingNodeId, setPlayingNodeId] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  // Sync roadmap config from Neon DB (strictState.roadmapConfig) or lock original startDate once DB sync finishes
  useEffect(() => {
    const sanitize = (p: Partial<RoadmapConfig>, fallbackStart: string): RoadmapConfig => ({
      startDate: p.startDate || fallbackStart,
      weeksN3: Math.max(1, Math.min(12, Number(p.weeksN3) || 2)),
      weeksN2: Math.max(1, Math.min(16, Number(p.weeksN2) || 3)),
      weeksN1: Math.max(1, Math.min(20, Number(p.weeksN1) || 5)),
      restSunday: p.restSunday ?? true,
      updatedAt: p.updatedAt,
      userEdited: p.userEdited,
    });

    const remoteCfg = strictState.roadmapConfig;
    let localCfg: Partial<RoadmapConfig> | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) localCfg = JSON.parse(raw) as Partial<RoadmapConfig>;
    } catch {
      localCfg = null;
    }

    if (remoteCfg?.startDate) {
      const clean = sanitize(remoteCfg, remoteCfg.startDate);
      setConfig(clean);
      if (!editing) setDraft(clean);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      } catch {
        // ignore
      }
      return;
    }

    if (localCfg?.startDate) {
      const clean = sanitize(localCfg, localCfg.startDate);
      setConfig(clean);
      if (!editing) setDraft(clean);
      if (stateReady && onSaveRoadmapConfig) {
        onSaveRoadmapConfig(clean);
      }
      return;
    }

    // Never saved yet (after Neon DB sync completed): infer earliest startDate from cleared stages or 7-day history and lock it without userEdited
    if (stateReady) {
      let earliestKey = getLocalDateKey();
      Object.values(strictState.stages || {}).forEach((st) => {
        if (st.clearedAt) {
          const d = new Date(st.clearedAt);
          if (!Number.isNaN(d.getTime())) {
            const k = getLocalDateKey(d);
            if (k < earliestKey) earliestKey = k;
          }
        }
      });
      last7Days.forEach((d) => {
        if (d.studied && d.key && d.key < earliestKey) {
          earliestKey = d.key;
        }
      });
      const locked: RoadmapConfig = {
        ...DEFAULT_CONFIG,
        startDate: earliestKey,
        updatedAt: 0,
        userEdited: false,
      };
      setConfig(locked);
      if (!editing) setDraft(locked);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(locked));
      } catch {
        // ignore
      }
      onSaveRoadmapConfig?.(locked);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strictState.roadmapConfig, stateReady]);

  const saveConfig = () => {
    const clean: RoadmapConfig = {
      startDate: draft.startDate || getLocalDateKey(),
      weeksN3: Math.max(1, Math.min(12, Number(draft.weeksN3) || 2)),
      weeksN2: Math.max(1, Math.min(16, Number(draft.weeksN2) || 3)),
      weeksN1: Math.max(1, Math.min(20, Number(draft.weeksN1) || 5)),
      restSunday: Boolean(draft.restSunday),
      updatedAt: Date.now(),
      userEdited: true,
    };
    setConfig(clean);
    setDraft(clean);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    onSaveRoadmapConfig?.(clean);
    setEditing(false);
  };

  const resetConfig = () => {
    const fresh: RoadmapConfig = {
      ...DEFAULT_CONFIG,
      startDate: getLocalDateKey(),
      updatedAt: Date.now(),
      userEdited: true,
    };
    setConfig(fresh);
    setDraft(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    onSaveRoadmapConfig?.(fresh);
    setEditing(false);
  };

  const theme = WORLD_THEMES[activeLv];
  const levelWeeks =
    activeLv === "N3"
      ? config.weeksN3
      : activeLv === "N2"
      ? config.weeksN2
      : config.weeksN1;

  const worldUnlockedMap = useMemo(
    () => ({
      N3: isWorldUnlocked("N3", strictState, config.weeksN3, config.weeksN2),
      N2: isWorldUnlocked("N2", strictState, config.weeksN3, config.weeksN2),
      N1: isWorldUnlocked("N1", strictState, config.weeksN3, config.weeksN2),
    }),
    [strictState, config.weeksN3, config.weeksN2]
  );

  const nodes = useMemo(
    () =>
      buildWorldNodes(
        activeLv,
        levelWeeks,
        grammarPoints,
        strictState,
        worldUnlockedMap[activeLv]
      ),
    [activeLv, levelWeeks, grammarPoints, strictState, worldUnlockedMap]
  );

  const [activeWeek, setActiveWeek] = useState<number | "all">(1);

  useEffect(() => {
    setSelectedNodeId(null);
  }, [activeLv]);

  const stageNodes = useMemo(() => nodes.filter((n) => n.kind === "stage"), [nodes]);
  const bossNodes = useMemo(() => nodes.filter((n) => n.kind === "boss"), [nodes]);
  const clearedStages = stageNodes.filter((n) => n.status === "CLEARED").length;
  const clearedBosses = bossNodes.filter((n) => n.status === "CLEARED").length;

  // Frontier node = first non-CLEARED & non-LOCKED node (where Mario stands!)
  const frontierNode =
    nodes.find((n) => n.status !== "CLEARED" && n.status !== "LOCKED") ||
    nodes[nodes.length - 1] ||
    null;

  // Auto-focus map on the week where Mario currently stands when switching world
  useEffect(() => {
    if (frontierNode) {
      setActiveWeek(frontierNode.weekNum);
    } else {
      setActiveWeek(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLv]);

  const selectedNode =
    nodes.find((n) => n.id === selectedNodeId) || frontierNode;

  const playingNode = useMemo(
    () => nodes.find((n) => n.id === playingNodeId) || null,
    [nodes, playingNodeId]
  );

  // Count due spaced-review items in wrongBank
  const dueWrongCount = useMemo(() => {
    const now = Date.now();
    return Object.values(strictState.wrongBank).filter(
      (w) => w.level === activeLv && w.nextReviewAt <= now
    ).length;
  }, [strictState.wrongBank, activeLv]);

  const totalWeeks = config.weeksN3 + config.weeksN2 + config.weeksN1;

  const startBase = parseLocalDate(config.startDate);
  const offsetDays =
    activeLv === "N3"
      ? 0
      : activeLv === "N2"
      ? config.weeksN3 * 7
      : (config.weeksN3 + config.weeksN2) * 7;
  const levelStart = addDays(startBase, offsetDays);
  const levelEnd = addDays(levelStart, levelWeeks * 7 - 1);
  const todayDate = parseLocalDate(getLocalDateKey());

  // Compute per-node due dates, week summaries, and day-by-day checklist
  const { nodeScheduleMap, weeksSummary } = useMemo(() => {
    type NodeSchedule = {
      dueDate: Date;
      dateStr: string;
      weekday: string;
      dayInWeek: number; // 1..7
      daysLeft: number; // <0 overdue, 0 today, >0 upcoming
      isOverdue: boolean;
      isDueToday: boolean;
    };
    type DayPlan = {
      dayNum: number; // 1..7
      date: Date;
      dateStr: string;
      weekday: string;
      daysLeft: number;
      nodes: WorldMapNode[];
      allCleared: boolean;
      hasOverdue: boolean;
      isToday: boolean;
    };
    type WeekSummary = {
      weekNum: number;
      weekStart: Date;
      weekEnd: Date;
      rangeLabel: string;
      bossDueStr: string;
      bossWeekday: string;
      daysLeftToBoss: number;
      stagesTotal: number;
      stagesCleared: number;
      remainingStages: number;
      stagesPerDayNeeded: string;
      bossCleared: boolean;
      isOverdue: boolean;
      days: DayPlan[];
    };

    const schedMap: Record<string, NodeSchedule> = {};
    const weekNums = Array.from(new Set(nodes.map((n) => n.weekNum))).sort((a, b) => a - b);
    const summaries: WeekSummary[] = [];

    for (const wNum of weekNums) {
      const wStart = addDays(levelStart, (wNum - 1) * 7);
      const wEnd = addDays(levelStart, wNum * 7 - 1);
      const wNodes = nodes.filter((n) => n.weekNum === wNum);
      const wStages = wNodes.filter((n) => n.kind === "stage");
      const wBoss = wNodes.find((n) => n.kind === "boss");

      const dayBuckets = new Map<number, WorldMapNode[]>();

      wStages.forEach((st, idx) => {
        // Spread week stages evenly across 6 study days (day 0..5), reserving day 6 (7th day) for Boss
        const dayOffset = Math.min(5, Math.floor((idx * 6) / Math.max(1, wStages.length)));
        const dueDate = addDays(wStart, dayOffset);
        const daysLeft = diffCalendarDays(dueDate, todayDate);
        schedMap[st.id] = {
          dueDate,
          dateStr: formatShortVi(dueDate),
          weekday: formatWeekdayShort(dueDate),
          dayInWeek: dayOffset + 1,
          daysLeft,
          isOverdue: st.status !== "CLEARED" && daysLeft < 0,
          isDueToday: st.status !== "CLEARED" && daysLeft === 0,
        };
        const list = dayBuckets.get(dayOffset) || [];
        list.push(st);
        dayBuckets.set(dayOffset, list);
      });

      if (wBoss) {
        const daysLeft = diffCalendarDays(wEnd, todayDate);
        schedMap[wBoss.id] = {
          dueDate: wEnd,
          dateStr: formatShortVi(wEnd),
          weekday: formatWeekdayShort(wEnd),
          dayInWeek: 7,
          daysLeft,
          isOverdue: wBoss.status !== "CLEARED" && daysLeft < 0,
          isDueToday: wBoss.status !== "CLEARED" && daysLeft === 0,
        };
        const list = dayBuckets.get(6) || [];
        list.push(wBoss);
        dayBuckets.set(6, list);
      }

      const days: DayPlan[] = [];
      for (let dOff = 0; dOff < 7; dOff++) {
        const dNodes = dayBuckets.get(dOff) || [];
        if (dNodes.length === 0) continue;
        const dDate = addDays(wStart, dOff);
        const dLeft = diffCalendarDays(dDate, todayDate);
        const allCleared = dNodes.every((x) => x.status === "CLEARED");
        days.push({
          dayNum: dOff + 1,
          date: dDate,
          dateStr: formatShortVi(dDate),
          weekday: formatWeekdayShort(dDate),
          daysLeft: dLeft,
          nodes: dNodes,
          allCleared,
          hasOverdue: !allCleared && dLeft < 0,
          isToday: dLeft === 0,
        });
      }

      const stagesCleared = wStages.filter((s) => s.status === "CLEARED").length;
      const remainingStages = Math.max(0, wStages.length - stagesCleared);
      const daysLeftToBoss = diffCalendarDays(wEnd, todayDate);
      const studyDaysLeft = Math.max(1, daysLeftToBoss);
      const perDay = remainingStages / studyDaysLeft;

      summaries.push({
        weekNum: wNum,
        weekStart: wStart,
        weekEnd: wEnd,
        rangeLabel: `${formatShortVi(wStart)}–${formatShortVi(wEnd)}`,
        bossDueStr: formatShortVi(wEnd),
        bossWeekday: formatWeekdayShort(wEnd),
        daysLeftToBoss,
        stagesTotal: wStages.length,
        stagesCleared,
        remainingStages,
        stagesPerDayNeeded: perDay >= 10 ? String(Math.round(perDay)) : perDay.toFixed(1).replace(/\.0$/, ""),
        bossCleared: Boolean(wBoss && wBoss.status === "CLEARED"),
        isOverdue: Boolean(wBoss && wBoss.status !== "CLEARED" && daysLeftToBoss < 0),
        days,
      });
    }

    return { nodeScheduleMap: schedMap, weeksSummary: summaries };
  }, [nodes, levelStart, todayDate]);

  // Chibi mood & pace badge driven by deadline urgency!
  const { chibiMood, chibiBadge } = useMemo((): { chibiMood: ChibiMood; chibiBadge: string } => {
    const fSched = frontierNode ? nodeScheduleMap[frontierNode.id] : null;
    if (frontierNode?.status === "REVIEW_REQUIRED") {
      return { chibiMood: "oops", chibiBadge: "💦 Ôn câu sai!" };
    }
    if (fSched?.isOverdue) {
      return { chibiMood: "oops", chibiBadge: `😢 Trễ ${Math.abs(fSched.daysLeft)} ngày!` };
    }
    if (fSched && fSched.daysLeft > 0) {
      return { chibiMood: "super", chibiBadge: `🚀 Sớm ${fSched.daysLeft} ngày!` };
    }
    if (fSched?.isDueToday && todayCount === 0) {
      return { chibiMood: "sleepy", chibiBadge: "⏰ Hạn hôm nay!" };
    }
    if (todayCount >= dailyTarget) {
      return { chibiMood: "super", chibiBadge: "✨ Sung sức!" };
    }
    if (todayCount > 0) {
      return { chibiMood: "happy", chibiBadge: "🔥 Đúng tiến độ!" };
    }
    return { chibiMood: "sleepy", chibiBadge: "😴 Dậy học nào!" };
  }, [frontierNode, nodeScheduleMap, todayCount, dailyTarget]);

  const visibleNodes = useMemo(
    () => (activeWeek === "all" ? nodes : nodes.filter((n) => n.weekNum === activeWeek)),
    [nodes, activeWeek]
  );

  const activeWeekSummary = useMemo(
    () =>
      activeWeek === "all"
        ? weeksSummary.find((w) => w.weekNum === (frontierNode?.weekNum || 1)) || weeksSummary[0]
        : weeksSummary.find((w) => w.weekNum === activeWeek) || weeksSummary[0],
    [weeksSummary, activeWeek, frontierNode]
  );

  // Compute zig-zag S-curve coordinates for visible nodes (focused by week so dates & steps are crystal clear!)
  const mapLayout = useMemo(() => {
    const cols = 6;
    const totalItems = visibleNodes.length;
    const rows = Math.max(1, Math.ceil(totalItems / cols));
    const width = 600;
    const padX = 68;
    const stepX = (width - padX * 2) / (cols - 1);
    const padTop = 78;
    const rowGap = 86;
    const height = Math.max(230, padTop + (rows - 1) * rowGap + 62);

    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < totalItems; i++) {
      const r = Math.floor(i / cols);
      const cRaw = i % cols;
      const c = r % 2 === 0 ? cRaw : cols - 1 - cRaw;
      const x = padX + c * stepX;
      const wave = cRaw % 2 === 0 ? -4 : 4;
      const y = padTop + r * rowGap + wave;
      positions.push({ x, y });
    }

    const segments: { d: string; cleared: boolean }[] = [];
    for (let i = 0; i < positions.length - 1; i++) {
      const a = positions[i];
      const b = positions[i + 1];
      const isCleared = visibleNodes[i]?.status === "CLEARED";
      let d = "";
      if (Math.abs(a.y - b.y) < 30) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + (i % 2 === 0 ? -5 : 5);
        d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
      } else {
        const bendX = a.x > width / 2 ? a.x + 30 : a.x - 30;
        d = `M ${a.x} ${a.y} C ${bendX} ${a.y + 10}, ${bendX} ${b.y - 10}, ${b.x} ${b.y}`;
      }
      segments.push({ d, cleared: isCleared });
    }

    return { width, height, positions, segments };
  }, [visibleNodes]);

  const frontierIdx = frontierNode ? visibleNodes.findIndex((n) => n.id === frontierNode.id) : -1;
  const marioPos = frontierIdx >= 0 ? mapLayout.positions[frontierIdx] : null;

  const sceneryTrees = [
    { x: 42, y: 66 },
    { x: mapLayout.width - 42, y: 68 },
    { x: 38, y: mapLayout.height - 52 },
    { x: mapLayout.width - 40, y: mapLayout.height - 48 },
    { x: Math.round(mapLayout.width * 0.5), y: 48 },
    { x: Math.round(mapLayout.width * 0.28), y: mapLayout.height - 34 },
    { x: Math.round(mapLayout.width * 0.72), y: mapLayout.height - 34 },
  ];

  const handleOpenNode = (n: WorldMapNode) => {
    if (n.status === "LOCKED") return;
    setPlayingNodeId(n.id);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (playingNode) {
    return (
      <StrictStageModal
        node={playingNode}
        strictState={strictState}
        allGrammarPoints={grammarPoints}
        allGrammarQuiz={grammarQuiz}
        allStarQuestions={starQuestions}
        mimikaraDrills={mimikaraDrills}
        srsMap={srsMap}
        onRateSrs={onRateSrs}
        onEditGrammar={onEditGrammar}
        onClose={() => setPlayingNodeId(null)}
        onCompleteLesson={onCompleteLesson}
        onFinishStageQuiz={onFinishStageQuiz}
        onFinishStagePractice={onFinishStagePractice}
        onClearStageReview={onClearStageReview}
        onFinishBoss={onFinishBoss}
        onClearBossReview={onClearBossReview}
        onRecordAction={onRecordAction}
      />
    );
  }

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#cbd5e1] dark:border-slate-800 shadow-sm overflow-hidden">
        {/* TOP GAME HUD HEADER */}
        <div className="px-3 sm:px-4 py-2.5 bg-gradient-to-r from-[#004646] via-[#0f5c5c] to-[#0d6e6e] text-white flex flex-wrap items-center justify-between gap-2">
          {/* World Switcher */}
          <div className="flex items-center gap-1.5">
            {(["N3", "N2", "N1"] as const).map((lv) => {
              const wt = WORLD_THEMES[lv];
              const active = activeLv === lv;
              const unlocked = worldUnlockedMap[lv];
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setActiveLv(lv)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                    active
                      ? "bg-amber-400 text-slate-950 shadow-sm"
                      : unlocked
                      ? "bg-white/15 hover:bg-white/25 text-white"
                      : "bg-black/25 text-white/65 hover:bg-black/35"
                  }`}
                >
                  <span>{wt.icon}</span>
                  <span>{wt.label}</span>
                  {!unlocked && <Lock className="w-3 h-3 opacity-80" />}
                </button>
              );
            })}
          </div>

          {/* Game HUD Counters */}
          <div className="flex items-center gap-1.5 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-amber-300 whitespace-nowrap" title="Chuỗi ngày liên tiếp">
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              {streak}d
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-emerald-300 whitespace-nowrap" title="Lượt học hôm nay">
              <Star className="w-3.5 h-3.5 text-yellow-300" />
              {todayCount}/{dailyTarget}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-white whitespace-nowrap" title="Ải & Boss đã vượt qua">
              <Flag className="w-3.5 h-3.5 text-rose-300" />
              {clearedStages}/{stageNodes.length} · 👑 {clearedBosses}/{bossNodes.length}
            </span>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              title="Chỉnh lộ trình"
            >
              <Pencil className="w-3 h-3" />
              <span className="hidden sm:inline">Lộ trình</span>
            </button>
          </div>
        </div>

        {/* LOCKED WORLD NOTICE */}
        {!worldUnlockedMap[activeLv] && (
          <div className="px-3.5 py-2 bg-slate-900 text-amber-300 text-xs font-bold flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {activeLv === "N2"
                ? "Thắng Final Boss N3 để mở World 2."
                : "Thắng Final Boss N2 để mở World 3."}
            </span>
          </div>
        )}

        {/* INLINE EDIT ROADMAP PANEL (compact, no overlap on iOS) */}
        {editing && (
          <div className="p-3 bg-teal-50/70 dark:bg-slate-900/80 border-b border-teal-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[#004646] dark:text-teal-300 whitespace-nowrap">
                Lộ trình {totalWeeks} tuần
              </span>
              <button
                type="button"
                onClick={resetConfig}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] hover:text-rose-600 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                Mặc định
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              <label className="col-span-3 sm:col-span-1 space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">Ngày bắt đầu</span>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-semibold"
                />
              </label>
              <label className="space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">N3 (tuần)</span>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={draft.weeksN3}
                  onChange={(e) => setDraft({ ...draft, weeksN3: Number(e.target.value) })}
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
                />
              </label>
              <label className="space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">N2 (tuần)</span>
                <input
                  type="number"
                  min={1}
                  max={16}
                  value={draft.weeksN2}
                  onChange={(e) => setDraft({ ...draft, weeksN2: Number(e.target.value) })}
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
                />
              </label>
              <label className="space-y-1 min-w-0">
                <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">N1 (tuần)</span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={draft.weeksN1}
                  onChange={(e) => setDraft({ ...draft, weeksN1: Number(e.target.value) })}
                  className="w-full min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#64748b] hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={saveConfig}
                className="px-3.5 py-1.5 rounded-lg bg-[#004646] hover:bg-[#005f5f] text-white text-xs font-extrabold cursor-pointer"
              >
                Lưu
              </button>
            </div>
          </div>
        )}

        {/* WEEK FOCUS TABS + WEEKLY BOSS DEADLINE COUNTDOWN */}
        {weeksSummary.length > 0 && (
          <div className="px-3 sm:px-4 py-2 bg-slate-50/90 dark:bg-[#0d161a] border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1 flex-wrap">
              {weeksSummary.map((w) => {
                const isAct = activeWeek === w.weekNum;
                return (
                  <button
                    key={w.weekNum}
                    type="button"
                    onClick={() => setActiveWeek(w.weekNum)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer whitespace-nowrap ${
                      isAct
                        ? "bg-[#004646] text-white shadow-xs"
                        : w.bossCleared
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800 hover:bg-emerald-100"
                        : w.isOverdue
                        ? "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 hover:bg-rose-100"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-teal-400"
                    }`}
                  >
                    Tuần {w.weekNum} ({w.rangeLabel}){w.bossCleared ? " ✓" : ""}
                  </button>
                );
              })}
              {weeksSummary.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveWeek("all")}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    activeWeek === "all"
                      ? "bg-slate-800 text-white"
                      : "bg-white dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-700 hover:border-slate-400"
                  }`}
                >
                  Tất cả
                </button>
              )}
            </div>

            {activeWeekSummary && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  activeWeekSummary.bossCleared
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                    : activeWeekSummary.isOverdue
                    ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                    : activeWeekSummary.daysLeftToBoss <= 1
                    ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
                    : "bg-teal-50 text-[#004646] dark:bg-teal-950/50 dark:text-teal-200"
                }`}
              >
                {activeWeekSummary.bossCleared ? (
                  <span>👑 Đã hạ Boss Tuần {activeWeekSummary.weekNum}!</span>
                ) : activeWeekSummary.isOverdue ? (
                  <span>
                    🚨 Quá hạn Boss W{activeWeekSummary.weekNum} ({activeWeekSummary.bossDueStr}) · Trễ{" "}
                    {Math.abs(activeWeekSummary.daysLeftToBoss)} ngày · Còn {activeWeekSummary.remainingStages} ải!
                  </span>
                ) : activeWeekSummary.daysLeftToBoss === 0 ? (
                  <span>
                    🔥 Hạn chốt Boss W{activeWeekSummary.weekNum}: HÔM NAY ({activeWeekSummary.bossDueStr})
                    {activeWeekSummary.remainingStages > 0
                      ? ` · Còn ${activeWeekSummary.remainingStages} ải!`
                      : " · Đánh Boss ngay!"}
                  </span>
                ) : (
                  <span>
                    ⏰ Hạn Boss W{activeWeekSummary.weekNum}: {activeWeekSummary.bossWeekday}{" "}
                    {activeWeekSummary.bossDueStr} (Còn {activeWeekSummary.daysLeftToBoss} ngày
                    {activeWeekSummary.remainingStages > 0
                      ? ` · ~${activeWeekSummary.stagesPerDayNeeded} ải/ngày`
                      : " · Mở Boss rồi!"}
                    )
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* INTERACTIVE SUPER MARIO 3 STRICT OVERWORLD MAP */}
        <div className="relative w-full overflow-x-auto bg-gradient-to-b from-sky-400/20 to-sky-500/20 py-1.5 px-1.5 flex justify-center">
          {visibleNodes.length === 0 ? (
            <div className="h-[180px] w-full flex items-center justify-center bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200 text-[#004646] text-xs font-bold rounded-xl">
              Đang mở bản đồ {theme.title}...
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${mapLayout.width} ${mapLayout.height}`}
              className="w-full max-w-[560px] h-auto block select-none rounded-xl shadow-xs"
              role="img"
              aria-label={`Bản đồ ${theme.title}`}
            >
              <defs>
                <linearGradient id={`ocean-${activeLv}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.waterTop} />
                  <stop offset="100%" stopColor={theme.waterBottom} />
                </linearGradient>
                <linearGradient id={`land-${activeLv}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.landTop} />
                  <stop offset="100%" stopColor={theme.landBottom} />
                </linearGradient>
              </defs>

              <rect width={mapLayout.width} height={mapLayout.height} fill={`url(#ocean-${activeLv})`} />

              {[
                [44, 18],
                [220, 14],
                [460, 16],
                [510, mapLayout.height - 14],
                [110, mapLayout.height - 15],
                [340, mapLayout.height - 14],
              ].map(([wx, wy], i) => (
                <path
                  key={i}
                  d={`M ${wx} ${wy} q 7 -4 14 0 q 7 4 14 0`}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.4"
                />
              ))}

              <rect x="18" y="22" width={mapLayout.width - 36} height={mapLayout.height - 44} rx="42" fill={theme.shore} />
              <rect
                x="28"
                y="30"
                width={mapLayout.width - 56}
                height={mapLayout.height - 60}
                rx="36"
                fill={`url(#land-${activeLv})`}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="2"
              />

              {/* Background Hills */}
              <path d="M 55 82 Q 80 42 105 82 Z" fill={theme.hill1} opacity="0.35" />
              <path d="M 465 85 Q 497 38 529 85 Z" fill={theme.hill2} opacity="0.32" />
              {activeLv === "N1" && (
                <path d="M 486 54 L 497 38 L 508 54 L 502 51 L 497 55 L 492 51 Z" fill="#ffffff" opacity="0.85" />
              )}

              {/* Progressive Scenery */}
              {sceneryTrees.map((t, idx) => {
                const unlocked = idx < 2 || clearedStages >= idx * 2;
                if (!unlocked) return null;
                return idx % 3 === 2 ? (
                  <MiniMushroom key={`sc-${idx}`} x={t.x} y={t.y} />
                ) : (
                  <MiniWorldTree key={`sc-${idx}`} x={t.x} y={t.y} color1={theme.treeColor1} color2={theme.treeColor2} />
                );
              })}

              {/* Road Segments */}
              {mapLayout.segments.map((seg, idx) => (
                <g key={`seg-${idx}`}>
                  <path d={seg.d} fill="none" stroke={theme.roadOuter} strokeWidth="13" strokeLinecap="round" />
                  <path
                    d={seg.d}
                    fill="none"
                    stroke={seg.cleared ? theme.roadCleared : theme.roadInner}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={seg.cleared ? undefined : "10 8"}
                  />
                </g>
              ))}

              {/* Nodes: Stages & Weekly Boss Fortresses */}
              {visibleNodes.map((n, idx) => {
                const pos = mapLayout.positions[idx];
                if (!pos) return null;
                const isSelected = selectedNode?.id === n.id;
                const sched = nodeScheduleMap[n.id];

                if (n.kind === "boss") {
                  return (
                    <BossFortressSvg
                      key={n.id}
                      x={pos.x}
                      y={pos.y}
                      status={n.status}
                      isFinal={n.isFinalBoss}
                      isSelected={isSelected}
                      weekNum={n.weekNum}
                      dueDateStr={sched?.dateStr}
                      isOverdue={sched?.isOverdue}
                      onClick={() => setSelectedNodeId(n.id)}
                    />
                  );
                }

                const isCleared = n.status === "CLEARED";
                const isLocked = n.status === "LOCKED";
                const isReview = n.status === "REVIEW_REQUIRED";
                const isActive = frontierNode?.id === n.id;
                const isOverdue = Boolean(sched?.isOverdue);
                const isDueToday = Boolean(sched?.isDueToday);

                const datePillFill = isCleared
                  ? "#d1fae5"
                  : isOverdue
                  ? "#be123c"
                  : isDueToday
                  ? "#fef3c7"
                  : "rgba(255,255,255,0.92)";
                const datePillText = isCleared
                  ? "#065f46"
                  : isOverdue
                  ? "#ffffff"
                  : isDueToday
                  ? "#92400e"
                  : "#334155";
                const datePillStroke = isCleared
                  ? "#10b981"
                  : isOverdue
                  ? "#881337"
                  : isDueToday
                  ? "#f59e0b"
                  : "#94a3b8";

                return (
                  <g
                    key={n.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    onClick={() => setSelectedNodeId(n.id)}
                    onDoubleClick={() => handleOpenNode(n)}
                    className="cursor-pointer"
                    role="button"
                  >
                    <title>
                      {`Ải ${n.stageNum}: ${n.groupName}${sched ? ` · Hạn ${sched.weekday} ${sched.dateStr}` : ""} (${n.status})`}
                    </title>

                    {isActive && (
                      <circle cx="0" cy="0" r="25" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.75">
                        <animate attributeName="r" values="20;28;20" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.85;0.15;0.85" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                    )}

                    {isSelected && (
                      <circle cx="0" cy="0" r="23" fill="none" stroke="#ffffff" strokeWidth="3.5" />
                    )}

                    <ellipse cx="0" cy="7" rx="18" ry="12" fill="rgba(0,0,0,0.22)" />

                    <circle
                      cx="0"
                      cy="0"
                      r="18"
                      fill={
                        isCleared
                          ? "#10b981"
                          : isLocked
                          ? "#cbd5e1"
                          : isReview
                          ? "#f59e0b"
                          : isActive
                          ? "#ef4444"
                          : "#ffffff"
                      }
                      stroke={
                        isCleared
                          ? "#065f46"
                          : isLocked
                          ? "#64748b"
                          : isReview
                          ? "#92400e"
                          : isActive
                          ? "#7f1d1d"
                          : "#475569"
                      }
                      strokeWidth="2.6"
                    />

                    <text
                      x="0"
                      y="4.5"
                      textAnchor="middle"
                      fontSize={isLocked ? "11.5" : "13"}
                      fontWeight="900"
                      fill={isCleared || isActive || isReview ? "#ffffff" : "#475569"}
                    >
                      {isLocked ? "🔒" : n.stageNum}
                    </text>

                    {isCleared && (
                      <g transform="translate(10, -24)">
                        <line x1="0" y1="12" x2="0" y2="-3" stroke="#064e3b" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M0,-3 L11,1.5 L0,6 Z" fill="#facc15" stroke="#92400e" strokeWidth="1" />
                      </g>
                    )}

                    {/* Date milestone pill right below each stage circle */}
                    {sched && (
                      <g transform="translate(0, 27)">
                        <rect
                          x="-22"
                          y="-7"
                          width="44"
                          height="14"
                          rx="7"
                          fill={datePillFill}
                          stroke={datePillStroke}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="2.6"
                          textAnchor="middle"
                          fontSize="8.2"
                          fontWeight="900"
                          fill={datePillText}
                        >
                          {isOverdue ? `! ${sched.dateStr}` : sched.dateStr}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Chibi Mario Nấm Lá đầu to rõ mặt đứng trên ải hiện tại */}
              {marioPos && worldUnlockedMap[activeLv] && (
                <RaccoonMarioSprite
                  x={marioPos.x}
                  y={marioPos.y - 16}
                  mood={chibiMood}
                />
              )}
            </svg>
          )}
        </div>

        {/* COMPACT ACTION BAR FOR SELECTED NODE */}
        {selectedNode && (() => {
          const selSched = nodeScheduleMap[selectedNode.id];
          const selWeek = weeksSummary.find((w) => w.weekNum === selectedNode.weekNum);
          return (
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/70 dark:from-slate-900 dark:via-[#111c20] dark:to-teal-950/30 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <ChibiAvatarBadge mood={chibiMood} badgeText={chibiBadge} />
              <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-black uppercase tracking-wide whitespace-nowrap ${
                    selectedNode.kind === "boss"
                      ? "bg-purple-700 text-amber-300"
                      : selectedNode.status === "LOCKED"
                      ? "bg-slate-400 text-white"
                      : "bg-rose-600 text-white"
                  }`}
                >
                  {selectedNode.kind === "boss"
                    ? selectedNode.isFinalBoss
                      ? `FINAL · ${activeLv}`
                      : `BOSS W${selectedNode.weekNum}`
                    : `Ải ${selectedNode.stageNum}`}
                </span>

                {selSched && selectedNode.status !== "CLEARED" && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold whitespace-nowrap ${
                      selSched.isOverdue
                        ? "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-200 border border-rose-300 dark:border-rose-700"
                        : selSched.isDueToday
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 border border-amber-300 dark:border-amber-700"
                        : "bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200 border border-sky-200 dark:border-sky-800"
                    }`}
                  >
                    {selSched.isOverdue
                      ? `🚨 Trễ ${Math.abs(selSched.daysLeft)} ngày · Hạn ${selSched.weekday} ${selSched.dateStr}`
                      : selSched.isDueToday
                      ? `🔥 Hạn hôm nay (${selSched.weekday} ${selSched.dateStr})`
                      : `⏰ Hạn ${selSched.weekday} ${selSched.dateStr} (Còn ${selSched.daysLeft} ngày)`}
                  </span>
                )}

                {selectedNode.status === "CLEARED" && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-emerald-600 whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã qua{selSched ? ` (${selSched.dateStr})` : ""}
                  </span>
                )}
                {selectedNode.status === "REVIEW_REQUIRED" && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-amber-700 whitespace-nowrap">
                    <ShieldAlert className="w-3.5 h-3.5" /> Ôn câu sai
                  </span>
                )}

                {selectedNode.kind === "stage" && selectedNode.stageProgress && (
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    Thẻ {selectedNode.stageProgress.lessonCompleted ? "✓" : "○"} · Quiz{" "}
                    {selectedNode.stageProgress.quizBestPct}% · ★{" "}
                    {selectedNode.stageProgress.practiceBestPct}%
                  </span>
                )}

                {selectedNode.kind === "boss" && selectedNode.bossProgress && (
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    Kỷ lục {selectedNode.bossProgress.totalBest}/20
                  </span>
                )}
              </div>

              <div className="text-sm font-extrabold text-[#004646] dark:text-white truncate mt-0.5">
                {selectedNode.kind === "boss"
                  ? `${selectedNode.bossTitle} · 20 câu`
                  : selectedNode.groupName}
              </div>

              {selectedNode.status === "LOCKED" && (
                <div className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                  {selectedNode.kind === "boss"
                    ? `Còn ${selWeek?.remainingStages ?? 0} ải Tuần ${selectedNode.weekNum} nữa để mở Boss${
                        selSched ? ` · Chốt hạn ${selSched.weekday} ${selSched.dateStr}!` : "."
                      }`
                    : "Qua ải trước để mở khóa."}
                </div>
              )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {frontierNode && selectedNode.id !== frontierNode.id && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNodeId(null);
                    setActiveWeek(frontierNode.weekNum);
                  }}
                  className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
                >
                  Về Mario
                </button>
              )}

              <button
                type="button"
                disabled={selectedNode.status === "LOCKED"}
                onClick={() => handleOpenNode(selectedNode)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-sm transition ${
                  selectedNode.status === "LOCKED"
                    ? "bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                    : selectedNode.kind === "boss"
                    ? "bg-gradient-to-b from-purple-600 to-rose-600 hover:from-purple-700 hover:to-rose-700 text-white border-b-2 border-purple-900 cursor-pointer"
                    : "bg-gradient-to-b from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 text-white border-b-2 border-rose-800 cursor-pointer"
                }`}
              >
                {selectedNode.status === "LOCKED" ? (
                  <>
                    <Lock className="w-4 h-4" />
                    Chưa mở khóa
                  </>
                ) : selectedNode.kind === "boss" ? (
                  <>
                    <Swords className="w-4 h-4" />
                    {selectedNode.status === "CLEARED"
                      ? "Đấu lại Boss"
                      : selectedNode.status === "REVIEW_REQUIRED"
                      ? "Ôn sai & Đấu lại"
                      : "Thách đấu Boss"}
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    {selectedNode.status === "CLEARED"
                      ? "Ôn lại ải này"
                      : selectedNode.status === "REVIEW_REQUIRED"
                      ? "Ôn câu sai"
                      : selectedNode.stageProgress?.lessonCompleted
                      ? "Làm bài kiểm tra"
                      : "Vào học ải này"}
                  </>
                )}
              </button>
            </div>
          </div>
          );
        })()}

        {/* FOOTER: 7-DAY STREAK + SPACED REVIEW BADGE + CALENDAR TOGGLE */}
        <div className="px-3.5 sm:px-4 py-2.5 bg-slate-50/70 dark:bg-[#0b1215] border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
            {last7Days.map((day) => (
              <div key={day.key} className="flex items-center gap-1 shrink-0">
                <span
                  className={`text-[10px] font-bold ${
                    day.isToday
                      ? "text-[#0f766e] dark:text-[#27c4b5]"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {day.label}
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold border ${
                    day.studied
                      ? "bg-emerald-500 text-white border-emerald-500"
                      : day.isToday
                      ? "bg-amber-50 dark:bg-amber-500/10 text-amber-600 border-dashed border-amber-400"
                      : "bg-white dark:bg-slate-900 text-slate-300 border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {day.studied ? "✓" : "·"}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {dueWrongCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-[10.5px] font-extrabold">
                🔄 {dueWrongCount} câu sai đến hạn (tự trộn vào bài test)
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowCalendar((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#004646] dark:text-teal-300 hover:underline cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>
                Lịch từng ngày ({formatShortVi(levelStart)}–{formatShortVi(levelEnd)})
              </span>
              {showCalendar ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* EXPANDABLE DAY-BY-DAY ROADMAP BY WEEK */}
        {showCalendar && (
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111c20] space-y-3 max-h-[380px] overflow-y-auto text-xs">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">
              Strict Mode: Đạt ≥ {STRICT_PASS_STAGE_PCT}% Quiz &amp; ★ để qua ải · Đạt ≥ {STRICT_BOSS_TOTAL_MIN}/20 &amp; ≥ {STRICT_BOSS_ROUND_MIN}/10 mỗi vòng để hạ Boss.
            </div>
            {(activeWeek === "all"
              ? weeksSummary
              : weeksSummary.filter((w) => w.weekNum === activeWeek)
            ).map((week) => (
              <div key={week.weekNum} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                  <span className="font-extrabold text-[#004646] dark:text-teal-300">
                    Tuần {week.weekNum} · {week.rangeLabel} ({week.stagesCleared}/{week.stagesTotal} ải)
                  </span>
                  <span
                    className={`text-[11px] font-extrabold ${
                      week.bossCleared
                        ? "text-emerald-600 dark:text-emerald-400"
                        : week.isOverdue
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-purple-700 dark:text-purple-300"
                    }`}
                  >
                    {week.bossCleared
                      ? "👑 Đã hạ Boss"
                      : week.isOverdue
                      ? `🚨 Quá hạn Boss ${week.bossDueStr} (${Math.abs(week.daysLeftToBoss)} ngày)`
                      : `⏰ Chốt Boss: ${week.bossWeekday} ${week.bossDueStr}`}
                  </span>
                </div>

                <div className="space-y-1.5 pl-1">
                  {week.days.map((d) => (
                    <div
                      key={`${week.weekNum}-d${d.dayNum}`}
                      className={`rounded-xl border p-2 space-y-1.5 ${
                        d.allCleared
                          ? "border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20"
                          : d.hasOverdue
                          ? "border-rose-300 bg-rose-50/50 dark:border-rose-900/70 dark:bg-rose-950/25"
                          : d.isToday
                          ? "border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/25"
                          : "border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-extrabold text-slate-700 dark:text-slate-200">
                          Ngày {d.dayNum} · {d.weekday} {d.dateStr}
                          {d.isToday && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                              HÔM NAY
                            </span>
                          )}
                        </span>
                        <span
                          className={`font-extrabold text-[10.5px] ${
                            d.allCleared
                              ? "text-emerald-600 dark:text-emerald-400"
                              : d.hasOverdue
                              ? "text-rose-600 dark:text-rose-400"
                              : d.isToday
                              ? "text-amber-700 dark:text-amber-300"
                              : "text-slate-400"
                          }`}
                        >
                          {d.allCleared
                            ? "✅ Hoàn thành"
                            : d.hasOverdue
                            ? `🚨 Trễ ${Math.abs(d.daysLeft)} ngày`
                            : d.isToday
                            ? "🔥 Mục tiêu hôm nay"
                            : `Còn ${d.daysLeft} ngày`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {d.nodes.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            disabled={n.status === "LOCKED"}
                            onClick={() => handleOpenNode(n)}
                            className={`text-left px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 transition ${
                              n.status === "CLEARED"
                                ? "border-emerald-300 bg-white dark:border-emerald-800 dark:bg-emerald-950/40 cursor-pointer"
                                : n.status === "LOCKED"
                                ? "border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 opacity-55 cursor-not-allowed"
                                : n.kind === "boss"
                                ? "border-purple-400 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/40 cursor-pointer"
                                : "border-rose-300 bg-white dark:border-rose-800 dark:bg-rose-950/30 cursor-pointer"
                            }`}
                          >
                            <div className="min-w-0 flex items-center gap-1.5">
                              {n.kind === "boss" ? (
                                <Crown className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              ) : n.status === "CLEARED" ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : n.status === "LOCKED" ? (
                                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              ) : (
                                <Play className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                              )}
                              <span className="font-bold truncate">
                                {n.kind === "boss" ? n.bossTitle : `Ải ${n.stageNum}: ${n.groupName}`}
                              </span>
                            </div>
                            <span className="text-[10.5px] font-extrabold shrink-0">
                              {n.kind === "boss"
                                ? `${n.bossProgress?.totalBest || 0}/20`
                                : `${n.stageProgress?.quizBestPct || 0}% / ★${n.stageProgress?.practiceBestPct || 0}%`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
  );
}
