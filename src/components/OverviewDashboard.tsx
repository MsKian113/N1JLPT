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
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
} from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import type { SrsCardState } from "@/lib/srs";

export interface StudyActivity {
  dates: string[]; // YYYY-MM-DD
  todayDate: string;
  todayCount: number;
  waterUsed: number;
  lastWateredDate?: string;
  todayWaterCount?: number;
}

interface Props {
  grammarPoints: GrammarPoint[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  totalAnswered: number;
  activity: StudyActivity;
  onWaterTree: () => void;
  onJumpToLevel: (lv: "N3" | "N2" | "N1") => void;
  focusActive: boolean;
  onStartFocus: (minutes: number) => void;
  onStopFocus: () => void;
}

const TREE_STAGES = [
  { minWater: 0, name: "Hạt giống N3", subtitle: "Bắt đầu gieo mầm tiếng Nhật" },
  { minWater: 2, name: "Chồi non", subtitle: "Những mẫu ngữ pháp đầu tiên đã nảy mầm" },
  { minWater: 5, name: "Cây non xanh tốt", subtitle: "Đang xây nền vững chắc N3" },
  { minWater: 10, name: "Tán xanh N2", subtitle: "Kiến thức ngày càng sum suê" },
  { minWater: 18, name: "Anh Đào chớm nở", subtitle: "Sắp chạm đỉnh JLPT N1" },
  { minWater: 30, name: "Đại thụ Sakura N1", subtitle: "Bậc thầy ngữ pháp JLPT!" },
];

const ACTIONS_PER_WATER = 5;

function calcStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const set = new Set(dates);
  const today = new Date();
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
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
    "DESCRIPTION:Mở JLPT Master để ôn Flashcard SRS 15 phút và tưới nước cho cây: https://n1-jlpt.vercel.app/",
    "URL:https://n1-jlpt.vercel.app/",
    "BEGIN:VALARM",
    "TRIGGER:-PT0M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Đến giờ ôn ngữ pháp JLPT rồi! 💧",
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
      {/* Spout (vòi tưới) */}
      <path
        d="M17 29 L6 20 L8 17 L18 24 Z"
        fill={isFull ? "#0284c7" : "#94a3b8"}
      />
      {/* Rose head (đầu vòi sen) */}
      <ellipse
        cx="6.5"
        cy="18"
        rx="3.2"
        ry="4.8"
        transform="rotate(-38 6.5 18)"
        fill={isFull ? "#0369a1" : "#64748b"}
      />
      {/* Top & side handle (quai cầm) */}
      <path
        d="M23 18 C23 10, 36 10, 36 18 M41 22 C49 22, 49 36, 41 36"
        fill="none"
        stroke={isFull ? "#0284c7" : "#94a3b8"}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Can body background */}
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
      {/* Water fill inside body */}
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
      {/* Shine highlight */}
      <path
        d="M22 23 L22 33"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={isFull ? 0.65 : 0.45}
      />
      {/* Tiny droplet on full can */}
      {isFull && (
        <path
          d="M30 24 Q33 29 30 32 Q27 29 30 24 Z"
          fill="#e0f2fe"
        />
      )}
    </svg>
  );
}

function StudyTreeSvg({
  stageIdx,
  watering,
  wateredToday,
  hasWater,
  onClickWater,
}: {
  stageIdx: number;
  watering: boolean;
  wateredToday: boolean;
  hasWater: boolean;
  onClickWater: () => void;
}) {
  return (
    <div
      onClick={() => {
        if (hasWater) onClickWater();
      }}
      className={`relative w-44 h-44 sm:w-48 sm:h-48 mx-auto flex items-center justify-center select-none ${
        hasWater ? "cursor-pointer group" : ""
      }`}
      title={hasWater ? "Chạm bình nước để tưới cây" : "Học thêm để tích bình nước"}
    >
      {/* Floating +1 💧 feedback when watering */}
      {watering && (
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-sky-500 text-white text-[11px] font-extrabold shadow-md animate-bounce whitespace-nowrap">
          +1 💧 Đã tưới!
        </div>
      )}

      <svg viewBox="0 0 220 200" className="w-full h-full overflow-visible">
        {/* Ground shadow */}
        <ellipse
          cx="96"
          cy="174"
          rx="66"
          ry="12"
          fill={wateredToday ? "#bae6fd" : "#ccfbf1"}
          className="dark:fill-teal-950/70 transition-colors duration-500"
        />

        {/* Pot */}
        <path d="M64 152 L128 152 L120 176 L72 176 Z" fill="#b45309" />
        <rect x="60" y="145" width="72" height="9" rx="4" fill="#d97706" />
        {/* Soil: dark rich moist earth when watered today, dry sandy when not */}
        <ellipse
          cx="96"
          cy="152"
          rx="30"
          ry="4.5"
          fill={wateredToday || watering ? "#451a03" : "#a16207"}
          className="transition-colors duration-500"
        />
        {/* Moist water sheen on soil when watered today */}
        {(wateredToday || watering) && (
          <ellipse cx="96" cy="152" rx="18" ry="2" fill="#38bdf8" opacity="0.55" />
        )}

        {/* Tree body (bounces slightly when watered) */}
        <g className={watering ? "origin-bottom animate-pulse" : ""}>
          {/* Stage 0: Hạt giống */}
          {stageIdx === 0 && (
            <g>
              <ellipse cx="96" cy="144" rx="10" ry="7" fill="#92400e" />
              <path
                d="M96 139 Q100 128 108 126"
                stroke="#16a34a"
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Stage 1: Chồi non */}
          {stageIdx === 1 && (
            <g>
              <path
                d="M96 150 Q96 128 96 112"
                stroke="#15803d"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              <ellipse cx="82" cy="118" rx="14" ry="8" transform="rotate(-25 82 118)" fill="#22c55e" />
              <ellipse cx="110" cy="114" rx="14" ry="8" transform="rotate(25 110 114)" fill="#4ade80" />
            </g>
          )}

          {/* Stage 2: Cây non xanh tốt */}
          {stageIdx === 2 && (
            <g>
              <path d="M96 150 L96 94" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />
              <circle cx="96" cy="86" r="28" fill="#16a34a" />
              <circle cx="76" cy="96" r="20" fill="#22c55e" />
              <circle cx="116" cy="96" r="20" fill="#22c55e" />
              <circle cx="96" cy="70" r="18" fill="#4ade80" />
            </g>
          )}

          {/* Stage 3: Tán xanh N2 */}
          {stageIdx === 3 && (
            <g>
              <path d="M96 150 L96 84" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
              <path d="M96 112 L74 96 M96 105 L118 92" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
              <circle cx="96" cy="74" r="36" fill="#0f766e" />
              <circle cx="66" cy="90" r="26" fill="#15803d" />
              <circle cx="126" cy="90" r="26" fill="#15803d" />
              <circle cx="96" cy="54" r="24" fill="#22c55e" />
              <circle cx="78" cy="72" r="14" fill="#4ade80" opacity="0.85" />
            </g>
          )}

          {/* Stage 4: Anh Đào chớm nở */}
          {stageIdx === 4 && (
            <g>
              <path d="M96 150 L96 80" stroke="#713f12" strokeWidth="13" strokeLinecap="round" />
              <path d="M96 112 L70 92 M96 106 L122 88" stroke="#713f12" strokeWidth="6" strokeLinecap="round" />
              <circle cx="96" cy="70" r="38" fill="#f472b6" />
              <circle cx="64" cy="88" r="28" fill="#f9a8d4" />
              <circle cx="128" cy="88" r="28" fill="#f9a8d4" />
              <circle cx="96" cy="48" r="26" fill="#fbcfe8" />
              <circle cx="80" cy="66" r="5" fill="#fff" opacity="0.8" />
              <circle cx="114" cy="72" r="5" fill="#fff" opacity="0.8" />
            </g>
          )}

          {/* Stage 5: Đại thụ Sakura N1 */}
          {stageIdx >= 5 && (
            <g>
              <path d="M96 150 L96 76" stroke="#713f12" strokeWidth="14" strokeLinecap="round" />
              <path
                d="M96 112 L64 88 M96 104 L128 86 M96 94 L78 68"
                stroke="#713f12"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <circle cx="96" cy="64" r="42" fill="#ec4899" />
              <circle cx="58" cy="84" r="30" fill="#f472b6" />
              <circle cx="134" cy="84" r="30" fill="#f472b6" />
              <circle cx="96" cy="42" r="28" fill="#f9a8d4" />
              <circle cx="72" cy="56" r="20" fill="#fbcfe8" />
              <circle cx="120" cy="56" r="20" fill="#fbcfe8" />
              <text x="96" y="47" textAnchor="middle" fontSize="18">
                ⭐
              </text>
            </g>
          )}
        </g>

        {/* Dew sparkles when watered today */}
        {wateredToday && !watering && (
          <g>
            <path d="M46 66 Q49 72 46 75 Q43 72 46 66 Z" fill="#38bdf8" opacity="0.85" />
            <circle cx="54" cy="54" r="2.5" fill="#0ea5e9" opacity="0.7" />
            <path d="M138 118 Q141 124 138 127 Q135 124 138 118 Z" fill="#38bdf8" opacity="0.85" />
          </g>
        )}

        {/* Watering Can right inside the Garden Scene! */}
        <g
          transform={
            watering
              ? "translate(126, 22) rotate(-32 32 28)"
              : "translate(142, 40) rotate(-6 32 28)"
          }
          style={{ transition: "transform 350ms ease" }}
        >
          {/* Glow ring when ready to water */}
          {hasWater && !watering && (
            <circle
              cx="30"
              cy="28"
              r="28"
              fill="#38bdf8"
              opacity="0.16"
              className="animate-pulse"
            />
          )}
          {/* Spout */}
          <path
            d="M20 30 L5 20 L8 16 L22 25 Z"
            fill={hasWater || watering ? "#0284c7" : "#94a3b8"}
          />
          {/* Sprinkler rose */}
          <ellipse
            cx="6"
            cy="18"
            rx="3.8"
            ry="5.5"
            transform="rotate(-38 6 18)"
            fill={hasWater || watering ? "#0369a1" : "#64748b"}
          />
          {/* Handle */}
          <path
            d="M26 18 C26 9, 41 9, 41 18 M46 22 C56 22, 56 38, 46 38"
            fill="none"
            stroke={hasWater || watering ? "#0284c7" : "#94a3b8"}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Body */}
          <rect
            x="20"
            y="18"
            width="27"
            height="24"
            rx="5"
            fill={hasWater || watering ? "#0ea5e9" : "#cbd5e1"}
            stroke={hasWater || watering ? "#0369a1" : "#94a3b8"}
            strokeWidth="2"
          />
          {/* Droplet emblem on can */}
          <path
            d="M33.5 24 Q37 30 33.5 34 Q30 30 33.5 24 Z"
            fill="#e0f2fe"
            opacity={hasWater || watering ? 0.95 : 0.6}
          />
        </g>

        {/* Animated Pouring Water Streams & Droplets when watering */}
        {watering && (
          <g className="animate-bounce">
            <path d="M122 52 Q112 72 104 94" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
            <path d="M116 56 Q102 78 92 104" stroke="#0ea5e9" strokeWidth="2.5" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
            <path d="M112 62 Q94 86 82 110" stroke="#7dd3fc" strokeWidth="2.2" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
            <path d="M100 100 Q104 109 100 113 Q96 109 100 100 Z" fill="#0ea5e9" />
            <path d="M84 114 Q88 123 84 127 Q80 123 84 114 Z" fill="#38bdf8" />
            <path d="M114 106 Q118 115 114 119 Q110 115 114 106 Z" fill="#0284c7" />
          </g>
        )}
      </svg>
    </div>
  );
}

export default function OverviewDashboard({
  grammarPoints,
  srsMap,
  masteredGrammar,
  totalAnswered,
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

  // Watering & tree growth math
  const totalSrsReps = useMemo(
    () => Object.values(srsMap).reduce((sum, s) => sum + (s.reps || 0), 0),
    [srsMap]
  );
  const totalProgressUnits = totalSrsReps + masteredGrammar.size + Math.floor(totalAnswered / 2);
  const totalWaterEarned = Math.floor(totalProgressUnits / ACTIONS_PER_WATER);
  const waterAvailable = Math.max(0, totalWaterEarned - activity.waterUsed);
  const unitsTowardNextWater = totalProgressUnits % ACTIONS_PER_WATER;
  const nextCanPercent = Math.round((unitsTowardNextWater / ACTIONS_PER_WATER) * 100);

  const todayKey = new Date().toISOString().slice(0, 10);
  const wateredToday =
    activity.lastWateredDate === todayKey && (activity.todayWaterCount || 0) > 0;

  const stageIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < TREE_STAGES.length; i++) {
      if (activity.waterUsed >= TREE_STAGES[i].minWater) idx = i;
    }
    return idx;
  }, [activity.waterUsed]);

  const currentStage = TREE_STAGES[stageIdx];
  const nextStage = TREE_STAGES[stageIdx + 1];
  const stageProgressPct = useMemo(() => {
    if (!nextStage) return 100;
    const span = nextStage.minWater - currentStage.minWater;
    const done = activity.waterUsed - currentStage.minWater;
    return Math.min(100, Math.max(0, Math.round((done / Math.max(1, span)) * 100)));
  }, [activity.waterUsed, currentStage, nextStage]);

  const streak = useMemo(() => calcStreak(activity.dates), [activity.dates]);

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
      {/* 1. KHU VƯỜN JLPT — CÂY HỌC TẬP & BÌNH TƯỚI NƯỚC */}
      <div className="rounded-2xl bg-gradient-to-br from-[#f0fdfa] via-white to-[#fffbeb] dark:from-[#0f2626] dark:via-[#111c20] dark:to-[#1e1b18] border border-[#99f6e4] dark:border-teal-900 p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Tree + Interactive Watering Can Illustration */}
          <div className="sm:col-span-5 text-center space-y-2">
            <StudyTreeSvg
              stageIdx={stageIdx}
              watering={wateringAnim}
              wateredToday={wateredToday}
              hasWater={waterAvailable > 0}
              onClickWater={handleWaterClick}
            />

            {/* Trạng thái đã tưới / chưa tưới rõ ràng ngay dưới cây */}
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#004646] text-[#27c4b5] text-[11px] font-extrabold">
                <Sparkles className="w-3 h-3" />
                Lv.{stageIdx + 1} · {currentStage.name}
              </span>
              {wateredToday ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-extrabold">
                  <CheckCircle2 className="w-3 h-3" />
                  Đã tưới hôm nay{(activity.todayWaterCount || 0) > 1 ? ` ×${activity.todayWaterCount}` : ""}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-extrabold">
                  <Sun className="w-3 h-3" />
                  Chưa tưới hôm nay
                </span>
              )}
            </div>
          </div>

          {/* Watering Shelf & Daily Stats */}
          <div className="sm:col-span-7 space-y-3">
            {/* Streak & Today mini pills */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2.5 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-orange-500 font-extrabold text-base">
                  <Flame className="w-4 h-4" />
                  {streak}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Ngày liên tiếp
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2.5 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-[#0f766e] dark:text-[#27c4b5] font-extrabold text-base">
                  <Target className="w-4 h-4" />
                  {activity.todayCount}/10
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Hôm nay
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-2.5 text-center">
                <div className="inline-flex items-center justify-center gap-1 text-sky-500 font-extrabold text-base">
                  <Droplets className="w-4 h-4" />
                  {activity.waterUsed}
                </div>
                <div className="text-[10.5px] font-semibold text-[#64748b] dark:text-slate-400">
                  Tổng lần tưới
                </div>
              </div>
            </div>

            {/* Khay bình nước trực quan (không chữ chú thích dài dòng) */}
            <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-3 space-y-2.5">
              {/* Thanh trưởng thành cây lên cấp kế tiếp */}
              {nextStage && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                    <span>🌱 {currentStage.name} → {nextStage.name}</span>
                    <span className="text-[#0f766e] dark:text-[#27c4b5]">
                      {activity.waterUsed}/{nextStage.minWater} 💧
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                      style={{ width: `${stageProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Hàng biểu tượng bình nước + nút Tưới cây */}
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

                  {/* Bình nước đang tích (mực nước dâng dần 0/5 -> 4/5) */}
                  <div
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700"
                    title={`Đang tích bình mới: ${unitsTowardNextWater}/${ACTIONS_PER_WATER}`}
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

          {/* Hướng dẫn chặn thông báo Zalo/FB trên iPhone/Android */}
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
