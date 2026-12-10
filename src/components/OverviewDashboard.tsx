"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  BellOff,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import type { SrsCardState } from "@/lib/srs";

export interface StudyActivity {
  dates: string[]; // YYYY-MM-DD
  todayDate: string;
  todayCount: number;
  waterUsed: number;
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
      // Nếu hôm nay chưa học nhưng hôm qua có học thì vẫn tính chuỗi đến hôm qua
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

function StudyTreeSvg({ stageIdx, watering }: { stageIdx: number; watering: boolean }) {
  return (
    <div className="relative w-36 h-36 sm:w-44 sm:h-44 mx-auto flex items-center justify-center select-none">
      <svg viewBox="0 0 200 200" className="w-full h-full">
        {/* Ground & Pot */}
        <ellipse cx="100" cy="172" rx="64" ry="12" fill="#ccfbf1" className="dark:fill-teal-950/70" />
        <path d="M68 152 L132 152 L124 176 L76 176 Z" fill="#b45309" />
        <rect x="64" y="145" width="72" height="9" rx="4" fill="#d97706" />
        <ellipse cx="100" cy="152" rx="30" ry="4" fill="#78350f" />

        {/* Stage 0: Hạt giống */}
        {stageIdx === 0 && (
          <g>
            <ellipse cx="100" cy="144" rx="10" ry="7" fill="#92400e" />
            <path d="M100 139 Q104 128 112 126" stroke="#16a34a" strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        )}

        {/* Stage 1: Chồi non */}
        {stageIdx === 1 && (
          <g>
            <path d="M100 150 Q100 128 100 112" stroke="#15803d" strokeWidth="5" fill="none" strokeLinecap="round" />
            <ellipse cx="86" cy="118" rx="14" ry="8" transform="rotate(-25 86 118)" fill="#22c55e" />
            <ellipse cx="114" cy="114" rx="14" ry="8" transform="rotate(25 114 114)" fill="#4ade80" />
          </g>
        )}

        {/* Stage 2: Cây non xanh tốt */}
        {stageIdx === 2 && (
          <g>
            <path d="M100 150 L100 94" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />
            <circle cx="100" cy="86" r="28" fill="#16a34a" />
            <circle cx="80" cy="96" r="20" fill="#22c55e" />
            <circle cx="120" cy="96" r="20" fill="#22c55e" />
            <circle cx="100" cy="70" r="18" fill="#4ade80" />
          </g>
        )}

        {/* Stage 3: Tán xanh N2 */}
        {stageIdx === 3 && (
          <g>
            <path d="M100 150 L100 84" stroke="#78350f" strokeWidth="12" strokeLinecap="round" />
            <path d="M100 112 L78 96 M100 105 L122 92" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
            <circle cx="100" cy="74" r="36" fill="#0f766e" />
            <circle cx="70" cy="90" r="26" fill="#15803d" />
            <circle cx="130" cy="90" r="26" fill="#15803d" />
            <circle cx="100" cy="54" r="24" fill="#22c55e" />
            <circle cx="82" cy="72" r="14" fill="#4ade80" opacity="0.85" />
          </g>
        )}

        {/* Stage 4: Anh Đào chớm nở */}
        {stageIdx === 4 && (
          <g>
            <path d="M100 150 L100 80" stroke="#713f12" strokeWidth="13" strokeLinecap="round" />
            <path d="M100 112 L74 92 M100 106 L126 88" stroke="#713f12" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="70" r="38" fill="#f472b6" />
            <circle cx="68" cy="88" r="28" fill="#f9a8d4" />
            <circle cx="132" cy="88" r="28" fill="#f9a8d4" />
            <circle cx="100" cy="48" r="26" fill="#fbcfe8" />
            <circle cx="84" cy="66" r="5" fill="#fff" opacity="0.8" />
            <circle cx="118" cy="72" r="5" fill="#fff" opacity="0.8" />
            <circle cx="102" cy="52" r="4" fill="#fff" opacity="0.9" />
          </g>
        )}

        {/* Stage 5: Đại thụ Sakura N1 */}
        {stageIdx >= 5 && (
          <g>
            <path d="M100 150 L100 76" stroke="#581c87" strokeWidth="15" strokeLinecap="round" opacity="0.2" />
            <path d="M100 150 L100 76" stroke="#713f12" strokeWidth="14" strokeLinecap="round" />
            <path d="M100 112 L68 88 M100 104 L132 86 M100 94 L82 68" stroke="#713f12" strokeWidth="6" strokeLinecap="round" />
            <circle cx="100" cy="64" r="42" fill="#ec4899" />
            <circle cx="62" cy="84" r="30" fill="#f472b6" />
            <circle cx="138" cy="84" r="30" fill="#f472b6" />
            <circle cx="100" cy="42" r="28" fill="#f9a8d4" />
            <circle cx="76" cy="56" r="20" fill="#fbcfe8" />
            <circle cx="124" cy="56" r="20" fill="#fbcfe8" />
            {/* Falling petals + Golden star */}
            <circle cx="48" cy="126" r="3.5" fill="#f9a8d4" />
            <circle cx="154" cy="118" r="3" fill="#fbcfe8" />
            <circle cx="144" cy="138" r="3.5" fill="#f472b6" />
            <text x="100" y="47" textAnchor="middle" fontSize="18">⭐</text>
          </g>
        )}

        {/* Animated Water Droplets when watering */}
        {watering && (
          <g className="animate-bounce">
            <path d="M72 34 Q76 44 72 48 Q68 44 72 34 Z" fill="#0ea5e9" />
            <path d="M100 22 Q104 32 100 36 Q96 32 100 22 Z" fill="#38bdf8" />
            <path d="M128 36 Q132 46 128 50 Q124 46 128 36 Z" fill="#0284c7" />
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
  const remainingForNextWater = ACTIONS_PER_WATER - unitsTowardNextWater;

  const stageIdx = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < TREE_STAGES.length; i++) {
      if (activity.waterUsed >= TREE_STAGES[i].minWater) idx = i;
    }
    return idx;
  }, [activity.waterUsed]);

  const currentStage = TREE_STAGES[stageIdx];
  const nextStage = TREE_STAGES[stageIdx + 1];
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
    if (waterAvailable <= 0) return;
    setWateringAnim(true);
    onWaterTree();
    setTimeout(() => setWateringAnim(false), 1200);
  };

  return (
    <div className="max-w-[900px] mx-auto space-y-4">
      {/* 1. KHU VƯỜN JLPT — CÂY HỌC TẬP & TƯỚI NƯỚC */}
      <div className="rounded-2xl bg-gradient-to-br from-[#f0fdfa] via-white to-[#fffbeb] dark:from-[#0f2626] dark:via-[#111c20] dark:to-[#1e1b18] border border-[#99f6e4] dark:border-teal-900 p-4 sm:p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* Tree Illustration */}
          <div className="sm:col-span-5 text-center space-y-1">
            <StudyTreeSvg stageIdx={stageIdx} watering={wateringAnim} />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#004646] text-[#27c4b5] text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" />
              Lv.{stageIdx + 1} · {currentStage.name}
            </div>
            <p className="text-[11px] text-[#64748b] dark:text-slate-400">{currentStage.subtitle}</p>
          </div>

          {/* Watering & Daily Stats */}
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
                  Lần tưới cây
                </div>
              </div>
            </div>

            {/* Water progress bar */}
            <div className="rounded-xl bg-white dark:bg-[#0b1215] border border-[#e2e8f0] dark:border-slate-800 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-200">
                  💧 Tích nước (mỗi {ACTIONS_PER_WATER} lượt học = 1 bình)
                </span>
                <span className="text-sky-600 dark:text-sky-400">
                  {unitsTowardNextWater}/{ACTIONS_PER_WATER}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-teal-500 transition-all duration-300"
                  style={{ width: `${(unitsTowardNextWater / ACTIONS_PER_WATER) * 100}%` }}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] text-[#64748b] dark:text-slate-400">
                  {waterAvailable > 0
                    ? `Bạn đang có ${waterAvailable} bình nước sẵn sàng!`
                    : `Học thêm ${remainingForNextWater} lượt nữa để nhận 1 bình nước.`}
                  {nextStage ? ` (Cần ${Math.max(0, nextStage.minWater - activity.waterUsed)} lần tưới nữa lên ${nextStage.name})` : ""}
                </span>

                <button
                  onClick={handleWaterClick}
                  disabled={waterAvailable <= 0}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                    waterAvailable > 0
                      ? "bg-sky-500 hover:bg-sky-600 text-white shadow-sm"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  Tưới cây ({waterAvailable})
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
