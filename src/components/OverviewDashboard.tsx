"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellOff,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Play,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
} from "lucide-react";
import type {
  GrammarPoint,
  GrammarQuizItem,
  MimikaraDrillItem,
  StarQuestionItem,
} from "@/lib/types";
import { getLocalDateKey, type SrsCardState, type SrsRating } from "@/lib/srs";
import type { JlptLevel, RoadmapConfig, StrictGameState } from "@/lib/strict-mode";
import MarioWorldMapCard from "./MarioWorldMapCard";

export const ACTIONS_PER_WATER = 20;
const WATERS_PER_TREE = 30;
export const GARDEN_RESET_VERSION = 2;
const GARDEN_IMG_VERSION = "chibi1";

export function getGardenImageSrc(waterUsed: number): string {
  const safeUsed = Math.max(0, Number(waterUsed || 0));
  const completed = Math.floor(safeUsed / WATERS_PER_TREE);
  const current = safeUsed % WATERS_PER_TREE;
  const idx =
    current >= 25 ? 4 : current >= 16 ? 3 : current >= 8 ? 2 : current >= 3 ? 1 : 0;
  const speciesId = (["sakura", "momiji", "matsu", "take"] as const)[completed % 4];
  if (idx <= 3) return `/garden/avenue${idx}.webp?v=${GARDEN_IMG_VERSION}`;
  return speciesId === "sakura"
    ? `/garden/avenue4.webp?v=${GARDEN_IMG_VERSION}`
    : `/garden/${speciesId}.webp?v=${GARDEN_IMG_VERSION}`;
}

export interface StudyActivity {
  dates: string[]; // YYYY-MM-DD (giờ địa phương)
  wateredDates?: string[]; // YYYY-MM-DD những ngày đã tưới cây
  todayDate: string;
  todayCount: number;
  waterUsed: number;
  waterPoints?: number; // điểm tích nước chưa dùng (mỗi 20 lượt học = 1 bình)
  lastWateredDate?: string;
  todayWaterCount?: number;
  gardenResetVersion?: number;
}

interface Props {
  grammarPoints: GrammarPoint[];
  grammarQuiz: GrammarQuizItem[];
  starQuestions: StarQuestionItem[];
  mimikaraDrills?: MimikaraDrillItem[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  strictState: StrictGameState;
  activity: StudyActivity;
  activityReady?: boolean;
  remoteSyncDone?: boolean;
  onWaterTree: () => void;
  onRateSrs: (grammarId: number, rating: SrsRating) => void;
  onEditGrammar?: (grammar: GrammarPoint) => void;
  onJumpToLevel: (lv: "N3" | "N2" | "N1") => void;
  onStudyGroup?: (lv: "N3" | "N2" | "N1", groupId: number) => void;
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
  focusActive: boolean;
  onStartFocus: (minutes: number) => void;
  onStopFocus: () => void;
}

interface TreeSpecies {
  id: "sakura" | "momiji" | "matsu" | "take";
  name: string;
  jp: string;
  icon: string;
  canopyColors: [string, string, string];
  accentColor: string;
}

const TREE_SPECIES: TreeSpecies[] = [
  {
    id: "sakura",
    name: "Anh Đào Sakura",
    jp: "桜",
    icon: "🌸",
    canopyColors: ["#ec4899", "#f472b6", "#fbcfe8"],
    accentColor: "#f9a8d4",
  },
  {
    id: "momiji",
    name: "Phong Đỏ Momiji",
    jp: "紅葉",
    icon: "🍁",
    canopyColors: ["#dc2626", "#ea580c", "#fb923c"],
    accentColor: "#fdba74",
  },
  {
    id: "matsu",
    name: "Tùng Bonsai",
    jp: "松",
    icon: "🌲",
    canopyColors: ["#0f766e", "#15803d", "#22c55e"],
    accentColor: "#4ade80",
  },
  {
    id: "take",
    name: "Tre Trúc Take",
    jp: "竹",
    icon: "🎋",
    canopyColors: ["#15803d", "#16a34a", "#4ade80"],
    accentColor: "#86efac",
  },
];

const GROWTH_LABELS = [
  "Chồi non đầu tiên",
  "Cây anh đào thứ 1",
  "Hàng 3 cây anh đào",
  "Con đường hoa anh đào",
  "Đại lộ hoa anh đào nở rộ",
];

type TreeMood = "hydrated" | "thirsty" | "wilting" | "critical";

function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  const today = new Date();
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const key = getLocalDateKey(d);
    if (set.has(key)) {
      streak++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }
  return streak;
}

function daysBetweenLocalKeys(fromKey: string, toKey: string): number {
  if (!fromKey || !toKey) return 0;
  const [fy, fm, fd] = fromKey.split("-").map(Number);
  const [ty, tm, td] = toKey.split("-").map(Number);
  if (!fy || !ty) return 0;
  const fromDate = new Date(fy, fm - 1, fd);
  const toDate = new Date(ty, tm - 1, td);
  return Math.max(0, Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000));
}

function getWeekdayShortVi(d: Date): string {
  const day = d.getDay();
  return day === 0 ? "CN" : `T${day + 1}`;
}

function downloadDailyIcs(timeStr: string) {
  const [hhStr, mmStr] = timeStr.split(":");
  const hh = Number(hhStr || "20");
  const mm = Number(mmStr || "0");
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0);
  const end = new Date(start.getTime() + 25 * 60_000);

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate()
    ).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(
      d.getMinutes()
    ).padStart(2, "0")}00`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//JLPT Master//Daily Study Reminder//VI",
    "BEGIN:VEVENT",
    `UID:jlpt-master-daily-${Date.now()}@n1-jlpt.vercel.app`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    "RRULE:FREQ=DAILY",
    "SUMMARY:🌱 Đến giờ học JLPT N3–N1 & tưới cây!",
    "DESCRIPTION:Mở JLPT Master để ôn 20 mẫu Flashcard SRS và tưới nước cho cây: https://n1-jlpt.vercel.app/",
    "URL:https://n1-jlpt.vercel.app/",
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Cây JLPT đang khát nước! Học 20 từ để tưới nhé 💧",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nhac-hoc-jlpt-hang-ngay.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Biểu tượng bình tưới nước SVG có thể hiển thị đầy hoặc mức nước đang tích */
function WateringCanIcon({
  fillPercent = 100,
  className = "w-8 h-8",
  clipId,
}: {
  fillPercent?: number;
  className?: string;
  clipId: string;
}) {
  const clamped = Math.max(0, Math.min(100, fillPercent));
  const bodyTop = 18;
  const bodyBottom = 40;
  const fillHeight = ((bodyBottom - bodyTop) * clamped) / 100;
  const fillY = bodyBottom - fillHeight;
  const isFull = clamped >= 100;

  return (
    <svg viewBox="0 0 56 48" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x="17" y="18" width="24" height="22" rx="4" />
        </clipPath>
      </defs>
      <path d="M17 29 L6 20 L8 17 L18 24 Z" fill={isFull ? "#0284c7" : "#94a3b8"} />
      <ellipse
        cx="6.5"
        cy="18"
        rx="3.2"
        ry="4.8"
        transform="rotate(-38 6.5 18)"
        fill={isFull ? "#0369a1" : "#64748b"}
      />
      <path
        d="M23 18 C23 10, 36 10, 36 18 M41 22 C49 22, 49 36, 41 36"
        fill="none"
        stroke={isFull ? "#0284c7" : "#94a3b8"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <rect
        x="17"
        y="18"
        width="24"
        height="22"
        rx="4"
        fill={isFull ? "#38bdf8" : "#e2e8f0"}
        stroke={isFull ? "#0284c7" : "#94a3b8"}
        strokeWidth="2"
      />
      {clamped > 0 && (
        <rect
          x="17"
          y={fillY}
          width="24"
          height={fillHeight + 2}
          fill={isFull ? "#0ea5e9" : "#38bdf8"}
          clipPath={`url(#${clipId})`}
        />
      )}
      <path
        d="M22 23 L22 33"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={isFull ? 0.65 : 0.45}
      />
      {isFull && <path d="M30 24 Q33 29 30 32 Q27 29 30 24 Z" fill="#e0f2fe" />}
    </svg>
  );
}

function StudyTreeSvg({
  species,
  growthIdx,
  mood,
  streak,
  watering,
  hasWater,
  ready = true,
  onClickWater,
}: {
  species: TreeSpecies;
  growthIdx: number; // 0..4
  mood: TreeMood;
  streak: number;
  watering: boolean;
  hasWater: boolean;
  ready?: boolean;
  onClickWater: () => void;
}) {
  const isWilting = !watering && (mood === "wilting" || mood === "critical");
  const isCritical = !watering && mood === "critical";

  const imageSrc =
    growthIdx <= 3
      ? `/garden/avenue${growthIdx}.webp?v=${GARDEN_IMG_VERSION}`
      : species.id === "sakura"
      ? `/garden/avenue4.webp?v=${GARDEN_IMG_VERSION}`
      : `/garden/${species.id}.webp?v=${GARDEN_IMG_VERSION}`;

  const filterClass = watering
    ? "brightness-105 saturate-115 scale-[1.02]"
    : isCritical
    ? "saturate-[0.35] sepia-[0.35] brightness-85"
    : isWilting
    ? "saturate-[0.65] sepia-[0.18] brightness-95"
    : mood === "hydrated"
    ? "brightness-[1.03] saturate-108"
    : "brightness-100 saturate-100";

  const statusBadge = watering
    ? {
        label: "Đang tưới nước…",
        cls: "bg-sky-500/90 text-white border-sky-300/60",
      }
    : mood === "hydrated"
    ? {
        label: "💧 Đã tưới hôm nay",
        cls: "bg-emerald-600/85 text-white border-emerald-300/40",
      }
    : mood === "critical"
    ? {
        label: "🍂 Cây bị héo — tưới để cứu",
        cls: "bg-rose-600/90 text-white border-rose-300/50 animate-pulse",
      }
    : mood === "wilting"
    ? {
        label: "🥀 Cây đang khát nước",
        cls: "bg-amber-600/90 text-white border-amber-300/50",
      }
    : {
        label: hasWater ? "💧 Chạm vườn để tưới" : "☀️ Chưa tưới hôm nay",
        cls: "bg-black/50 text-white border-white/25",
      };

  const petalColor =
    species.id === "sakura"
      ? "#f9a8d4"
      : species.id === "momiji"
      ? "#f97316"
      : species.id === "matsu"
      ? "#4ade80"
      : "#86efac";

  const stageLabel = GROWTH_LABELS[Math.min(growthIdx, GROWTH_LABELS.length - 1)];

  return (
    <div
      onClick={() => {
        if (hasWater) onClickWater();
      }}
      className={`relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden shadow-md ring-1 ring-black/10 dark:ring-white/10 bg-gradient-to-b from-[#fde7f3] via-[#fef9e7] to-[#dcfce7] dark:from-slate-800 dark:to-emerald-950 select-none ${
        hasWater ? "cursor-pointer group" : ""
      }`}
      title={hasWater ? "Chạm vào khu vườn hoặc bình nước để tưới" : "Học đủ 20 từ để tích bình nước"}
    >
      {ready && (
        <img
          src={imageSrc}
          alt={`Khu vườn ${species.name} — ${stageLabel}`}
          width={720}
          height={405}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className={`w-full h-full object-cover transition-all duration-500 ${filterClass} ${
            hasWater ? "group-hover:scale-[1.02]" : ""
          }`}
          draggable={false}
        />
      )}

      {/* Subtle Drifting Petals / Leaves when healthy */}
      {!isWilting && growthIdx >= 2 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {[
            { left: "12%", delay: "0s", dur: "6.2s", size: 7 },
            { left: "38%", delay: "1.8s", dur: "7.0s", size: 6 },
            { left: "65%", delay: "3.1s", dur: "6.5s", size: 8 },
            { left: "84%", delay: "0.9s", dur: "7.2s", size: 6 },
          ].map((p, i) => (
            <span
              key={i}
              className="animate-garden-petal absolute top-0 block rounded-tl-full rounded-br-full opacity-80"
              style={{
                left: p.left,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 0.65)}px`,
                backgroundColor: petalColor,
                animationDelay: p.delay,
                animationDuration: p.dur,
              }}
            />
          ))}
        </div>
      )}

      {/* Rain Overlay when watering */}
      {watering && (
        <div className="pointer-events-none absolute inset-0 bg-sky-400/15 overflow-hidden">
          {[12, 24, 36, 48, 60, 72, 84, 30, 54, 78].map((leftPct, i) => (
            <span
              key={i}
              className="animate-garden-rain absolute top-0 block w-[2px] h-6 rounded-full bg-gradient-to-b from-white/80 to-sky-400"
              style={{
                left: `${leftPct}%`,
                animationDelay: `${(i * 0.09).toFixed(2)}s`,
                animationDuration: `${0.6 + (i % 3) * 0.12}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Top-Left: Single Clean Status Pill */}
      <div
        className={`absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md shadow-xs ${statusBadge.cls}`}
      >
        {statusBadge.label}
      </div>

      {/* Top-Right: Interactive Watering Can */}
      <div
        className={`absolute top-3 right-3 z-20 flex items-center justify-center w-10 h-10 rounded-xl border backdrop-blur-md transition-all duration-300 shadow-md ${
          watering
            ? "bg-sky-500/95 border-sky-300 -rotate-24 scale-110"
            : hasWater
            ? "bg-white/90 dark:bg-slate-900/90 border-sky-300 ring-2 ring-sky-400/50 animate-pulse"
            : "bg-white/75 dark:bg-slate-900/75 border-white/50 opacity-85"
        }`}
      >
        <WateringCanIcon
          fillPercent={hasWater || watering ? 100 : 15}
          className="w-6 h-6"
          clipId="garden-corner-can"
        />
      </div>

      {/* Bottom-Left: Single Species & Stage Title (no duplicate below) */}
      <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent pt-8 pb-3 px-4 flex items-end justify-between gap-2">
        <div>
          <div className="text-sm sm:text-base font-extrabold text-white leading-tight drop-shadow-sm">
            {species.icon} Khu vườn {species.name}
          </div>
          <div className="text-[11px] sm:text-xs font-semibold text-white/85 leading-tight mt-0.5">
            Giai đoạn: {stageLabel}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OverviewDashboard({
  grammarPoints,
  grammarQuiz,
  starQuestions,
  mimikaraDrills = [],
  srsMap,
  masteredGrammar,
  strictState,
  activity,
  activityReady = true,
  remoteSyncDone = false,
  onWaterTree,
  onRateSrs,
  onEditGrammar,
  onJumpToLevel,
  onStudyGroup,
  onCompleteLesson,
  onFinishStageQuiz,
  onFinishStagePractice,
  onClearStageReview,
  onFinishBoss,
  onClearBossReview,
  onSaveRoadmapConfig,
  onRecordAction,
  focusActive,
  onStartFocus,
  onStopFocus,
}: Props) {
  const [wateringAnim, setWateringAnim] = useState(false);
  const [justWatered, setJustWatered] = useState(false);
  const [focusMins, setFocusMins] = useState<number>(25);
  const [showDndGuide, setShowDndGuide] = useState(false);

  // Daily reminder state
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("20:00");
  const [notifMsg, setNotifMsg] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("n1_daily_reminder");
      if (saved) {
        const parsed = JSON.parse(saved);
        setReminderEnabled(Boolean(parsed.enabled));
        if (parsed.time) setReminderTime(parsed.time);
      }
    } catch {
      // ignore
    }
  }, []);

  const saveReminder = (enabled: boolean, time: string) => {
    setReminderEnabled(enabled);
    setReminderTime(time);
    localStorage.setItem("n1_daily_reminder", JSON.stringify({ enabled, time }));
  };

  const handleEnableBrowserNotif = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifMsg("Trình duyệt này chưa hỗ trợ thông báo đẩy — hãy dùng nút Thêm vào Lịch (.ics) bên dưới nhé!");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      saveReminder(true, reminderTime);
      setNotifMsg(`Đã bật nhắc học lúc ${reminderTime} mỗi ngày trên trình duyệt!`);
      new Notification("🌱 JLPT Master", {
        body: `Đã hẹn nhắc học lúc ${reminderTime} hằng ngày. Cố lên nhé!`,
      });
    } else {
      setNotifMsg("Bạn chưa cấp quyền thông báo — hãy dùng nút Thêm vào Lịch (.ics) để iPhone tự nhắc chuẩn giờ nhé!");
    }
  };

  // Watering & multi-tree collection math (20 từ = 1 bình, 10 bình = 1 cây trưởng thành)
  const waterPoints = Math.max(0, activity.waterPoints ?? 0);
  const waterAvailable = Math.floor(waterPoints / ACTIONS_PER_WATER);
  const unitsTowardNextWater = waterPoints % ACTIONS_PER_WATER;
  const nextCanPercent = Math.round((unitsTowardNextWater / ACTIONS_PER_WATER) * 100);

  const completedTrees = Math.floor(activity.waterUsed / WATERS_PER_TREE);
  const currentTreeWaters = activity.waterUsed % WATERS_PER_TREE;
  const activeSpecies = TREE_SPECIES[completedTrees % TREE_SPECIES.length];
  const growthIdx =
    currentTreeWaters >= 25
      ? 4
      : currentTreeWaters >= 16
      ? 3
      : currentTreeWaters >= 8
      ? 2
      : currentTreeWaters >= 3
      ? 1
      : 0;
  const treeProgressPct = Math.round((currentTreeWaters / WATERS_PER_TREE) * 100);

  const todayKey = getLocalDateKey();
  const wateredToday =
    activity.lastWateredDate === todayKey && (activity.todayWaterCount || 0) > 0;

  // Mood: hydrated / thirsty / wilting / critical
  const mood: TreeMood = useMemo(() => {
    if (wateredToday) return "hydrated";
    if (!activity.lastWateredDate) return "thirsty";
    const gap = daysBetweenLocalKeys(activity.lastWateredDate, todayKey);
    if (gap >= 3) return "critical";
    if (gap === 2) return "wilting";
    return "thirsty";
  }, [wateredToday, activity.lastWateredDate, todayKey]);

  const streak = useMemo(() => calcStreak(activity.dates), [activity.dates]);

  // 7 ngày gần nhất (GitHub Streak Strip)
  const last7Days = useMemo(() => {
    const studySet = new Set(activity.dates || []);
    const waterSet = new Set(activity.wateredDates || []);
    if (activity.lastWateredDate) waterSet.add(activity.lastWateredDate);
    const today = new Date();
    return Array.from({ length: 7 }).map((_, idx) => {
      const offset = 6 - idx;
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
      const key = getLocalDateKey(d);
      return {
        key,
        label: offset === 0 ? "Nay" : getWeekdayShortVi(d),
        isToday: offset === 0,
        watered: waterSet.has(key),
        studied: studySet.has(key),
      };
    });
  }, [activity.dates, activity.wateredDates, activity.lastWateredDate]);

  const levelSummaries = useMemo(() => {
    const now = Date.now();
    return (["N3", "N2", "N1"] as const).map((lv) => {
      const list = grammarPoints.filter((g) => (g.level || "N1") === lv);
      let mastered = 0;
      let learning = 0;
      let due = 0;
      for (const g of list) {
        const st = srsMap[g.id];
        if (masteredGrammar.has(g.id) || (st && st.box >= 3)) {
          mastered++;
        } else if (st && st.reps > 0) {
          learning++;
        }
        if (st && st.reps > 0 && st.dueAt <= now) {
          due++;
        }
      }
      const pct = list.length > 0 ? Math.round((mastered / list.length) * 100) : 0;
      return { lv, total: list.length, mastered, learning, due, pct };
    });
  }, [grammarPoints, srsMap, masteredGrammar]);

  const handleWaterClick = () => {
    if (waterAvailable <= 0 || wateringAnim) return;
    setWateringAnim(true);
    setJustWatered(true);
    onWaterTree();
    setTimeout(() => setWateringAnim(false), 1400);
    setTimeout(() => setJustWatered(false), 2600);
  };

  const visibleFullCans = Math.min(waterAvailable, 6);
  const extraCans = Math.max(0, waterAvailable - visibleFullCans);

  void onWaterTree;
  void activityReady;
  void handleWaterClick;
  void visibleFullCans;
  void extraCans;
  void StudyTreeSvg;

  return (
    <div className="max-w-[900px] mx-auto space-y-4">
      {/* 1. BẢN ĐỒ PHIÊU LƯU MARIO NẤM LÁ + STRICT MODE + BOSS CHỦ NHẬT */}
      <MarioWorldMapCard
        grammarPoints={grammarPoints}
        grammarQuiz={grammarQuiz}
        starQuestions={starQuestions}
        mimikaraDrills={mimikaraDrills}
        srsMap={srsMap}
        masteredGrammar={masteredGrammar}
        strictState={strictState}
        stateReady={remoteSyncDone}
        streak={streak}
        todayCount={activity.todayCount}
        dailyTarget={ACTIONS_PER_WATER}
        last7Days={last7Days}
        onRateSrs={onRateSrs}
        onEditGrammar={onEditGrammar}
        onStudyGroup={(lv, groupId) => {
          if (onStudyGroup) onStudyGroup(lv, groupId);
          else onJumpToLevel(lv);
        }}
        onJumpToLevel={onJumpToLevel}
        onCompleteLesson={onCompleteLesson}
        onFinishStageQuiz={onFinishStageQuiz}
        onFinishStagePractice={onFinishStagePractice}
        onClearStageReview={onClearStageReview}
        onFinishBoss={onFinishBoss}
        onClearBossReview={onClearBossReview}
        onSaveRoadmapConfig={onSaveRoadmapConfig}
        onRecordAction={onRecordAction}
      />

      {/* 2. LỘ TRÌNH NGỮ PHÁP N3 -> N2 -> N1 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {levelSummaries.map((item) => (
          <div
            key={item.lv}
            className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 space-y-2.5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#004646] text-[#27c4b5] text-xs font-extrabold">
                JLPT {item.lv}
              </span>
              <span className="text-xs font-extrabold text-[#004646] dark:text-teal-300">
                {item.pct}%
              </span>
            </div>

            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0d9488] to-[#27c4b5] transition-all duration-500"
                style={{ width: `${item.pct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748b] dark:text-slate-400">
              <span>
                Thuộc <b className="text-emerald-600 dark:text-emerald-400">{item.mastered}</b>/{item.total}
              </span>
              <span>
                {item.due > 0 ? (
                  <b className="text-rose-600 dark:text-rose-400">Hạn: {item.due}</b>
                ) : (
                  `Học: ${item.learning}`
                )}
              </span>
            </div>

            <button
              onClick={() => onJumpToLevel(item.lv)}
              className="w-full py-1.5 rounded-xl text-xs font-bold bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 border border-[#ccfbf1] dark:border-teal-500/30 hover:bg-[#ccfbf1]/70 cursor-pointer transition"
            >
              Học {item.lv} ngay →
            </button>
          </div>
        ))}
      </div>

      {/* 3. CHẾ ĐỘ TẬP TRUNG (KHÔNG LÀM PHIỀN) & NHẮC HỌC MỖI NGÀY */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Focus Mode Card */}
        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#004646] text-[#27c4b5] flex items-center justify-center shrink-0">
                <BellOff className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#004646] dark:text-white">
                  Chế độ Tập Trung
                </h3>
                <p className="text-[11px] text-[#64748b] dark:text-slate-400">
                  Ẩn menu thừa · Giữ sáng màn hình · Đếm giờ
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[15, 25, 45].map((m) => (
              <button
                key={m}
                onClick={() => setFocusMins(m)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition ${
                  focusMins === m
                    ? "bg-[#004646] text-[#27c4b5] border-[#004646]"
                    : "bg-[#f8fbfa] dark:bg-[#0b1215] text-slate-600 dark:text-slate-300 border-[#d9e3e4] dark:border-slate-700"
                }`}
              >
                {m} phút
              </button>
            ))}
          </div>

          {focusActive ? (
            <button
              onClick={onStopFocus}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer transition"
            >
              Đang bật Tập Trung — Nhấn để tắt
            </button>
          ) : (
            <button
              onClick={() => onStartFocus(focusMins)}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Play className="w-3.5 h-3.5" />
              Bật Tập Trung ({focusMins} phút)
            </button>
          )}

          <div className="pt-1 border-t border-dashed border-[#d9e3e4] dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowDndGuide((s) => !s)}
              className="w-full flex items-center justify-between text-[11px] font-bold text-[#0f766e] dark:text-teal-300 cursor-pointer"
            >
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Chặn thông báo app khác trên iPhone/Android
              </span>
              {showDndGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            {showDndGuide && (
              <div className="mt-2 p-2.5 rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5 leading-relaxed">
                <p>
                  Trình duyệt web không có quyền tự chặn thông báo Zalo/Facebook của điện thoại. Bạn chỉ cần cài 1 lần (30 giây):
                </p>
                <p>
                  <strong>1. Cài web thành App:</strong> Mở Safari → bấm nút <b>Chia sẻ (↑)</b> → chọn <b>Thêm vào Màn hình chính</b>.
                </p>
                <p>
                  <strong>2. Tự động bật Không làm phiền (iPhone):</strong> Vào <b>Cài đặt → Tập trung → Không làm phiền → Thêm lịch trình → Ứng dụng → chọn JLPT Master</b>. Từ sau cứ mở web học là iPhone tự chặn mọi thông báo khác!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Daily Reminder Card */}
        <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#004646] dark:text-white">
                  Nhắc học mỗi ngày
                </h3>
                <p className="text-[11px] text-[#64748b] dark:text-slate-400">
                  Giữ chuỗi ngày học &amp; tưới cây đều đặn
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 bg-[#f8fbfa] dark:bg-[#0b1215] px-3 py-2 rounded-xl border border-[#d9e3e4] dark:border-slate-800">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              ⏰ Giờ nhắc mỗi ngày
            </span>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => saveReminder(reminderEnabled, e.target.value)}
              className="px-2 py-1 rounded-lg text-xs font-bold bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700 text-[#004646] dark:text-teal-300"
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => downloadDailyIcs(reminderTime)}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-bold bg-[#004646] hover:bg-[#003838] text-white inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <CalendarPlus className="w-4 h-4" />
              Thêm nhắc hằng ngày vào Lịch iPhone (.ics)
            </button>
            <button
              onClick={handleEnableBrowserNotif}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 border border-[#ccfbf1] dark:border-teal-500/30 hover:bg-[#ccfbf1]/60 cursor-pointer transition"
            >
              {reminderEnabled ? `✓ Đã bật nhắc web (${reminderTime})` : "Bật thông báo trên trình duyệt"}
            </button>
          </div>

          {notifMsg && (
            <p className="text-[11px] text-[#0f766e] dark:text-teal-300 leading-relaxed">
              {notifMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
