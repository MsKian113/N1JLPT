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
import type { GrammarPoint } from "@/lib/types";
import { getLocalDateKey, type SrsCardState } from "@/lib/srs";

export const ACTIONS_PER_WATER = 20;
const WATERS_PER_TREE = 10;

export interface StudyActivity {
  dates: string[]; // YYYY-MM-DD (giờ địa phương)
  wateredDates?: string[]; // YYYY-MM-DD những ngày đã tưới cây
  todayDate: string;
  todayCount: number;
  waterUsed: number;
  waterPoints?: number; // điểm tích nước chưa dùng (mỗi 20 lượt học = 1 bình)
  lastWateredDate?: string;
  todayWaterCount?: number;
}

interface Props {
  grammarPoints: GrammarPoint[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  activity: StudyActivity;
  onWaterTree: () => void;
  onJumpToLevel: (lv: "N3" | "N2" | "N1") => void;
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
  "Hạt giống",
  "Chồi non",
  "Cây nhỏ",
  "Sắp trưởng thành",
  "Nở rộ hoàn mỹ",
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
  onClickWater,
}: {
  species: TreeSpecies;
  growthIdx: number; // 0..4
  mood: TreeMood;
  streak: number;
  watering: boolean;
  hasWater: boolean;
  onClickWater: () => void;
}) {
  const isWilting = !watering && (mood === "wilting" || mood === "critical");
  const isCritical = !watering && mood === "critical";

  const imageSrc =
    growthIdx === 0
      ? "/garden/seed.webp"
      : growthIdx === 1
      ? "/garden/sapling.webp"
      : `/garden/${species.id}.webp`;

  const speechText = watering
    ? "Đã quá! Cảm ơn bạn 💧"
    : mood === "critical"
    ? "🆘 Học 20 từ cứu mình!"
    : mood === "wilting"
    ? "🥺 Mình khát lắm rồi…"
    : mood === "thirsty" && hasWater
    ? "💧 Chạm vào cây để tưới!"
    : null;

  const filterClass = watering
    ? "brightness-105 saturate-115 scale-[1.03]"
    : isCritical
    ? "saturate-[0.38] sepia-[0.35] brightness-90"
    : isWilting
    ? "saturate-[0.65] sepia-[0.18] brightness-95"
    : mood === "hydrated"
    ? "brightness-[1.03] saturate-110"
    : "brightness-100 saturate-100";

  const frameRingClass = watering
    ? "ring-sky-400 shadow-sky-200/70 dark:shadow-sky-900/40"
    : isCritical
    ? "ring-rose-300 dark:ring-rose-800 shadow-rose-100/60"
    : isWilting
    ? "ring-amber-300 dark:ring-amber-800 shadow-amber-100/60"
    : growthIdx >= 4
    ? "ring-emerald-400/80 dark:ring-emerald-600/70 shadow-emerald-200/60 dark:shadow-emerald-950/50"
    : "ring-[#cce3df] dark:ring-slate-700";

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
      className={`relative w-56 h-56 sm:w-64 sm:h-64 mx-auto select-none ${
        hasWater ? "cursor-pointer group" : ""
      }`}
      title={hasWater ? "Chạm vào cây hoặc bình nước để tưới" : "Học đủ 20 từ để tích bình nước"}
    >
      {/* Speech Bubble (khát nước / vừa tưới) */}
      {speechText && (
        <div
          className={`absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-full text-[11px] font-extrabold shadow-md whitespace-nowrap border backdrop-blur-sm ${
            watering
              ? "bg-sky-500/95 text-white border-sky-300 animate-bounce"
              : mood === "critical"
              ? "bg-rose-50/95 dark:bg-rose-950/95 text-rose-700 dark:text-rose-200 border-rose-300 dark:border-rose-700 animate-pulse"
              : mood === "wilting"
              ? "bg-amber-50/95 dark:bg-amber-950/95 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700"
              : "bg-sky-50/95 dark:bg-sky-950/95 text-sky-700 dark:text-sky-200 border-sky-200 dark:border-sky-700"
          }`}
        >
          {speechText}
        </div>
      )}

      {/* Living Watercolor Garden Frame */}
      <div
        className={`relative w-full h-full rounded-3xl overflow-hidden ring-2 shadow-lg transition-all duration-500 bg-[#eef6f4] dark:bg-[#0d1c20] ${frameRingClass} ${
          hasWater ? "group-hover:scale-[1.015]" : ""
        }`}
      >
        <img
          src={imageSrc}
          alt={`${species.name} — ${stageLabel}`}
          className={`w-full h-full object-cover transition-all duration-700 ${filterClass} ${
            !isWilting && !watering ? "animate-garden-breathe" : ""
          }`}
          draggable={false}
        />

        {/* Soft Sunlight Shimmer when hydrated */}
        {mood === "hydrated" && !watering && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 22% 16%, rgba(255,250,220,0.28) 0%, rgba(255,255,255,0) 56%)",
            }}
          />
        )}

        {/* Organic Drifting Petals / Leaves when healthy */}
        {!isWilting && growthIdx >= 2 && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {[
              { left: "14%", delay: "0s", dur: "5.2s", size: 8 },
              { left: "42%", delay: "1.6s", dur: "6.1s", size: 7 },
              { left: "68%", delay: "2.9s", dur: "5.6s", size: 9 },
              { left: "82%", delay: "0.8s", dur: "6.5s", size: 7 },
            ].map((p, i) => (
              <span
                key={i}
                className="animate-garden-petal absolute top-0 block rounded-tl-full rounded-br-full shadow-xs"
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

        {/* Pouring Water Rain Overlay when watering */}
        {watering && (
          <div className="pointer-events-none absolute inset-0 bg-sky-400/15 backdrop-blur-[0.5px] overflow-hidden">
            {[18, 30, 44, 56, 68, 78, 36, 62].map((leftPct, i) => (
              <span
                key={i}
                className="animate-garden-rain absolute top-2 block w-[2.5px] h-5 rounded-full bg-gradient-to-b from-sky-200 to-sky-500 shadow-xs"
                style={{
                  left: `${leftPct}%`,
                  animationDelay: `${(i * 0.11).toFixed(2)}s`,
                  animationDuration: `${0.62 + (i % 3) * 0.12}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Interactive Watering Can Corner Badge */}
        <div
          className={`absolute top-2.5 right-2.5 z-20 flex items-center justify-center w-10 h-10 rounded-2xl border backdrop-blur-md transition-all duration-300 shadow-md ${
            watering
              ? "bg-sky-500/95 border-sky-300 -rotate-24 scale-110"
              : hasWater
              ? "bg-white/90 dark:bg-slate-900/90 border-sky-300 dark:border-sky-600 ring-2 ring-sky-400/50 animate-pulse"
              : "bg-white/75 dark:bg-slate-900/75 border-white/60 dark:border-slate-700 opacity-85"
          }`}
        >
          <WateringCanIcon
            fillPercent={hasWater || watering ? 100 : 15}
            className="w-6 h-6"
            clipId="garden-corner-can"
          />
        </div>

        {/* Hydrated Dew Pill (top-left) */}
        {mood === "hydrated" && !watering && (
          <div className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600/85 text-white text-[10px] font-bold backdrop-blur-md shadow-xs">
            <span>💧</span>
            <span>Tươi tốt</span>
          </div>
        )}

        {/* Bottom Glassmorphic Info Strip (Stage + Streak Milestones) */}
        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/70 via-black/35 to-transparent pt-6 pb-2.5 px-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold text-white leading-tight truncate drop-shadow-xs">
              {species.icon} {species.name}
            </div>
            <div className="text-[10px] font-semibold text-white/85 leading-tight truncate">
              {stageLabel}
            </div>
          </div>
          {streak >= 3 && !isCritical && (
            <div className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 border border-white/30 text-[10px] font-bold text-white backdrop-blur-md">
              <span>{streak >= 14 ? "✨" : streak >= 7 ? "🐦" : "🦋"}</span>
              <span>{streak}d</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OverviewDashboard({
  grammarPoints,
  srsMap,
  masteredGrammar,
  activity,
  onWaterTree,
  onJumpToLevel,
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
    currentTreeWaters >= 8
      ? 4
      : currentTreeWaters >= 6
      ? 3
      : currentTreeWaters >= 4
      ? 2
      : currentTreeWaters >= 2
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

  return (
    <div className="max-w-[900px] mx-auto space-y-4">
      {/* 1. KHU VƯỜN JLPT — CÂY KHÁT NƯỚC · BỘ SƯU TẬP 4 LOÀI · LỊCH 7 NGÀY */}
      <div className="rounded-2xl bg-gradient-to-br from-[#f0fdfa] via-white to-[#fffbeb] dark:from-[#0f2626] dark:via-[#111c20] dark:to-[#1e1b18] border border-[#99f6e4] dark:border-teal-900 p-4 sm:p-5 shadow-xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Tree + Interactive Watering Can Illustration */}
          <div className="sm:col-span-5 text-center space-y-2">
            <StudyTreeSvg
              species={activeSpecies}
              growthIdx={growthIdx}
              mood={mood}
              streak={streak}
              watering={wateringAnim}
              hasWater={waterAvailable > 0}
              onClickWater={handleWaterClick}
            />

            {/* Nhãn loài cây & trạng thái đã tưới / khát nước */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#004646] text-[#27c4b5] text-[11px] font-extrabold">
                <span>{activeSpecies.icon}</span>
                {activeSpecies.name} · {GROWTH_LABELS[growthIdx]}
              </span>
              {mood === "hydrated" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-extrabold">
                  <CheckCircle2 className="w-3 h-3" />
                  Đã tưới{(activity.todayWaterCount || 0) > 1 ? ` ×${activity.todayWaterCount}` : ""}
                </span>
              ) : mood === "critical" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[11px] font-extrabold">
                  🍂 Bị héo — tưới để cứu!
                </span>
              ) : mood === "wilting" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-extrabold">
                  🥀 Đang khát nước
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-extrabold">
                  <Sun className="w-3 h-3" />
                  Chưa tưới hôm nay
                </span>
              )}
            </div>
          </div>

          {/* Watering Shelf, Streak Milestones & 7-Day Calendar */}
          <div className="sm:col-span-7 space-y-2.5">
            {/* Streak / Today / Trees */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-orange-500 font-extrabold text-base">
                  <Flame className="w-4 h-4" />
                  {streak}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Ngày liên tiếp
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-[#0f766e] dark:text-[#27c4b5] font-extrabold text-base">
                  <Target className="w-4 h-4" />
                  {activity.todayCount}/{ACTIONS_PER_WATER}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Hôm nay
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-emerald-600 dark:text-emerald-400 font-extrabold text-base">
                  <Sparkles className="w-4 h-4" />
                  {completedTrees}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Cây nở rộ
                </div>
              </div>
            </div>

            {/* Khay bình nước trực quan + tiến độ nở hoa cây hiện tại */}
            <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-3 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                  <span>
                    {activeSpecies.icon} {activeSpecies.name}
                  </span>
                  <span className="text-[#0f766e] dark:text-[#27c4b5]">
                    {currentTreeWaters}/{WATERS_PER_TREE} 💧
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                    style={{ width: `${treeProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1 flex-wrap">
                  {Array.from({ length: visibleFullCans }).map((_, idx) => (
                    <button
                      key={`full-${idx}`}
                      type="button"
                      onClick={handleWaterClick}
                      className="p-0.5 rounded-lg hover:bg-sky-50 dark:hover:bg-sky-950/50 active:scale-90 transition cursor-pointer"
                      title="Chạm bình nước để tưới cây"
                    >
                      <WateringCanIcon
                        fillPercent={100}
                        className="w-8 h-7"
                        clipId={`can-full-${idx}`}
                      />
                    </button>
                  ))}
                  {extraCans > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-900/50 text-sky-700 dark:text-sky-300 text-[11px] font-extrabold">
                      +{extraCans}
                    </span>
                  )}

                  {/* Bình đang tích nước (0/20 -> 19/20) */}
                  <div
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700"
                    title={`${unitsTowardNextWater}/${ACTIONS_PER_WATER} lượt học`}
                  >
                    <WateringCanIcon
                      fillPercent={nextCanPercent}
                      className="w-7 h-6"
                      clipId="can-charging"
                    />
                    <span className="text-[10.5px] font-bold text-[#64748b] dark:text-slate-400">
                      {unitsTowardNextWater}/{ACTIONS_PER_WATER}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleWaterClick}
                  disabled={waterAvailable <= 0 || wateringAnim}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    justWatered
                      ? "bg-emerald-500 text-white shadow-sm"
                      : waterAvailable > 0
                      ? "bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  {justWatered ? "✓ Đã tưới!" : "Tưới cây"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lịch 7 ngày gần nhất — trải ngang đồng nhất trên cả máy tính & điện thoại */}
        <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 px-3 py-2">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
            {last7Days.map((day) => (
              <div
                key={day.key}
                className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5"
              >
                <span
                  className={`text-[10px] sm:text-xs font-bold ${
                    day.isToday
                      ? "text-[#0f766e] dark:text-[#27c4b5]"
                      : "text-[#64748b] dark:text-slate-400"
                  }`}
                >
                  {day.label}
                </span>
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-extrabold border transition shrink-0 ${
                    day.watered
                      ? "bg-sky-500 text-white border-sky-500 shadow-xs"
                      : day.studied
                      ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40"
                      : day.isToday
                      ? "bg-amber-50 dark:bg-amber-500/10 text-amber-500 border-dashed border-amber-300 dark:border-amber-600"
                      : "bg-slate-50 dark:bg-slate-900 text-slate-300 dark:text-slate-600 border-dashed border-slate-200 dark:border-slate-800"
                  }`}
                  title={
                    day.watered
                      ? "Đã học & tưới cây"
                      : day.studied
                      ? "Đã học (chưa tưới)"
                      : "Chưa học"
                  }
                >
                  {day.watered ? "💧" : day.studied ? "✓" : "·"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bộ sưu tập 4 loài cây + Mốc thưởng Streak (gom gọn 1 hàng duy nhất, không rớt dòng) */}
        <div className="pt-2 border-t border-dashed border-[#99f6e4] dark:border-teal-900/70 flex items-center justify-between gap-1.5 overflow-x-auto flex-nowrap text-[10px] sm:text-[11px]">
          <div className="flex items-center gap-1 shrink-0">
            {TREE_SPECIES.map((sp, idx) => {
              const count =
                Math.floor(completedTrees / TREE_SPECIES.length) +
                (completedTrees % TREE_SPECIES.length > idx ? 1 : 0);
              const isCurrent = completedTrees % TREE_SPECIES.length === idx;
              return (
                <span
                  key={sp.id}
                  className={`inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full font-bold border whitespace-nowrap ${
                    count > 0
                      ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                      : isCurrent
                      ? "bg-[#f0fdfa] dark:bg-teal-500/15 text-[#0f766e] dark:text-teal-300 border-[#5eead4] dark:border-teal-500/40"
                      : "bg-white/60 dark:bg-slate-900/50 text-slate-400 border-slate-200 dark:border-slate-800 opacity-65"
                  }`}
                >
                  <span>{sp.icon}</span>
                  <span>{sp.jp}</span>
                  {count > 0 && <span>×{count}</span>}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span
              className={`px-1.5 sm:px-2 py-0.5 rounded-full font-bold border whitespace-nowrap ${
                streak >= 3
                  ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                  : "bg-white/60 dark:bg-slate-900/50 text-slate-400 border-slate-200 dark:border-slate-800"
              }`}
              title="Chuỗi 3 ngày mở khóa Bướm ghé vườn"
            >
              3d🦋
            </span>
            <span
              className={`px-1.5 sm:px-2 py-0.5 rounded-full font-bold border whitespace-nowrap ${
                streak >= 7
                  ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                  : "bg-white/60 dark:bg-slate-900/50 text-slate-400 border-slate-200 dark:border-slate-800"
              }`}
              title="Chuỗi 7 ngày mở khóa Mèo ghé vườn"
            >
              7d🐈
            </span>
            <span
              className={`inline-flex items-center gap-0.5 px-1.5 sm:px-2 py-0.5 rounded-full font-bold border whitespace-nowrap ${
                streak >= 14
                  ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                  : "bg-white/60 dark:bg-slate-900/50 text-slate-400 border-slate-200 dark:border-slate-800"
              }`}
              title="Chuỗi 14 ngày mở khóa Mưa hoa & Khiên bảo vệ"
            >
              14d<Shield className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            </span>
          </div>
        </div>
      </div>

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
