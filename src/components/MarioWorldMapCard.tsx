"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flag,
  Flame,
  Pencil,
  Play,
  RotateCcw,
  Star,
} from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import { getLocalDateKey, type SrsCardState } from "@/lib/srs";

const STORAGE_KEY = "jlpt_study_roadmap_v1";

interface RoadmapConfig {
  startDate: string;
  weeksN3: number;
  weeksN2: number;
  weeksN1: number;
  restSunday: boolean;
}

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
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  streak: number;
  todayCount: number;
  dailyTarget: number;
  last7Days: DayBadge[];
  onStudyGroup: (lv: "N3" | "N2" | "N1", groupId: number) => void;
  onJumpToLevel: (lv: "N3" | "N2" | "N1") => void;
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

interface WorldTheme {
  id: "N3" | "N2" | "N1";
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
  accentBg: string;
  accentText: string;
}

const WORLD_THEMES: Record<"N3" | "N2" | "N1", WorldTheme> = {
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
    accentBg: "bg-emerald-600",
    accentText: "text-emerald-700 dark:text-emerald-300",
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
    accentBg: "bg-orange-600",
    accentText: "text-orange-700 dark:text-orange-300",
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
    accentBg: "bg-indigo-600",
    accentText: "text-indigo-700 dark:text-indigo-300",
  },
};

/**
 * Nhân vật Mario Nấm Lá (Super Mario Bros. 3 Raccoon Mario) vẽ bằng SVG vector siêu nét.
 */
function RaccoonMarioSprite({
  x,
  y,
  poweredUp,
}: {
  x: number;
  y: number;
  poweredUp: boolean;
}) {
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      {/* Shadow on stage pad */}
      <ellipse cx="0" cy="4" rx="13" ry="4.5" fill="rgba(0,0,0,0.28)" />

      {/* Bouncing character body */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0; 0 -5; 0 0"
          dur="1.15s"
          repeatCount="indefinite"
        />

        {/* Raccoon Tail (đuôi gấu mèo sọc nâu-vàng vẫy phía sau) */}
        <g transform="translate(-11, -11)">
          <ellipse
            cx="-5"
            cy="2"
            rx="9"
            ry="5"
            transform="rotate(-22)"
            fill="#b45309"
            stroke="#451a03"
            strokeWidth="1.4"
          />
          <path d="M-8,-1 L-6,4 M-3,-2 L-1,3" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" />
        </g>

        {/* Boots */}
        <ellipse cx="-5.5" cy="0" rx="5" ry="3.2" fill="#78350f" stroke="#451a03" strokeWidth="1.3" />
        <ellipse cx="5.5" cy="0" rx="5" ry="3.2" fill="#78350f" stroke="#451a03" strokeWidth="1.3" />

        {/* Red shirt & blue overalls */}
        <rect
          x="-9"
          y="-16"
          width="18"
          height="14"
          rx="5"
          fill="#dc2626"
          stroke="#451a03"
          strokeWidth="1.4"
        />
        <rect
          x="-7.5"
          y="-11"
          width="15"
          height="10"
          rx="3"
          fill="#2563eb"
          stroke="#1e3a8a"
          strokeWidth="1.2"
        />
        {/* Overall straps & gold buttons */}
        <rect x="-5.5" y="-15" width="3" height="6" fill="#2563eb" />
        <rect x="2.5" y="-15" width="3" height="6" fill="#2563eb" />
        <circle cx="-4" cy="-9.5" r="1.5" fill="#facc15" />
        <circle cx="4" cy="-9.5" r="1.5" fill="#facc15" />

        {/* White gloves */}
        <circle cx="-11" cy="-10" r="3.4" fill="#ffffff" stroke="#451a03" strokeWidth="1.2" />
        <circle cx="11" cy="-12" r="3.4" fill="#ffffff" stroke="#451a03" strokeWidth="1.2" />

        {/* Head */}
        <circle cx="0" cy="-24" r="10.2" fill="#fed7aa" stroke="#451a03" strokeWidth="1.4" />

        {/* Raccoon Ears sticking out of the red cap (tai Nấm Lá!) */}
        <path
          d="M-8,-31 L-12,-41 L-2,-35 Z"
          fill="#b45309"
          stroke="#451a03"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M-8,-33 L-10,-38 L-4.5,-34.5 Z" fill="#fde68a" />
        <path
          d="M8,-31 L12,-41 L2,-35 Z"
          fill="#b45309"
          stroke="#451a03"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M8,-33 L10,-38 L4.5,-34.5 Z" fill="#fde68a" />

        {/* Classic Red Cap */}
        <path
          d="M-11,-27 C-11,-36 11,-36 11,-27 Z"
          fill="#ef4444"
          stroke="#451a03"
          strokeWidth="1.4"
        />
        {/* Cap Brim */}
        <ellipse cx="3" cy="-27" rx="10" ry="2.8" fill="#dc2626" stroke="#451a03" strokeWidth="1.3" />
        {/* White M emblem */}
        <circle cx="0" cy="-31.5" r="3.2" fill="#ffffff" />
        <text
          x="0"
          y="-29.8"
          textAnchor="middle"
          fontSize="5"
          fontWeight="900"
          fill="#dc2626"
        >
          M
        </text>

        {/* Eyes & Classic Mustache */}
        <ellipse cx="-3" cy="-23.5" rx="1.3" ry="2" fill="#1e293b" />
        <ellipse cx="3.2" cy="-23.5" rx="1.3" ry="2" fill="#1e293b" />
        {/* Big cute nose */}
        <ellipse cx="0.6" cy="-21" rx="3" ry="2.2" fill="#fdba74" stroke="#9a3412" strokeWidth="0.9" />
        {/* Mustache */}
        <path
          d="M-5.5,-19 Q-2,-17 0.5,-19 Q3,-17 6,-19 Q4,-16 0.5,-17 Q-3,-16 -5.5,-19 Z"
          fill="#451a03"
        />

        {/* Floating Super Leaf sparkle when daily target reached */}
        {poweredUp && (
          <g transform="translate(15, -35)">
            <path
              d="M0,0 C4,-5 9,-4 8,1 C7,5 2,6 0,4 C-2,6 -6,4 -5,0 C-4,-4 -1,-3 0,0 Z"
              fill="#f59e0b"
              stroke="#78350f"
              strokeWidth="1"
            />
            <path d="M0,4 L0,8" stroke="#78350f" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        )}
      </g>
    </g>
  );
}

/** Cute mini tree / sakura / maple decoration on the island */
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

/** Cute Super Mushroom decoration */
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

/** Castle at the end of each World */
function CastleNode({
  x,
  y,
  unlocked,
  onClick,
}: {
  x: number;
  y: number;
  unlocked: boolean;
  onClick: () => void;
}) {
  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      className="cursor-pointer group"
      role="button"
    >
      <title>Lâu đài tổng kết World — chạm để ôn toàn cấp độ</title>
      <ellipse cx="0" cy="14" rx="22" ry="7" fill="rgba(0,0,0,0.22)" />
      {/* Base */}
      <rect
        x="-18"
        y="-12"
        width="36"
        height="24"
        rx="3"
        fill={unlocked ? "#fbbf24" : "#cbd5e1"}
        stroke="#475569"
        strokeWidth="1.6"
      />
      {/* Upper turret */}
      <rect
        x="-11"
        y="-24"
        width="22"
        height="13"
        rx="2"
        fill={unlocked ? "#f59e0b" : "#94a3b8"}
        stroke="#475569"
        strokeWidth="1.5"
      />
      {/* Battlements */}
      <rect x="-18" y="-17" width="6" height="5" fill={unlocked ? "#fbbf24" : "#cbd5e1"} stroke="#475569" strokeWidth="1.2" />
      <rect x="12" y="-17" width="6" height="5" fill={unlocked ? "#fbbf24" : "#cbd5e1"} stroke="#475569" strokeWidth="1.2" />
      <rect x="-10" y="-29" width="5" height="5" fill={unlocked ? "#f59e0b" : "#94a3b8"} stroke="#475569" strokeWidth="1.2" />
      <rect x="-2.5" y="-29" width="5" height="5" fill={unlocked ? "#f59e0b" : "#94a3b8"} stroke="#475569" strokeWidth="1.2" />
      <rect x="5" y="-29" width="5" height="5" fill={unlocked ? "#f59e0b" : "#94a3b8"} stroke="#475569" strokeWidth="1.2" />
      {/* Door */}
      <path d="M-5.5,12 L-5.5,2 A5.5,5.5 0 0,1 5.5,2 L5.5,12 Z" fill="#1e293b" />
      {/* Flag on top */}
      <line x1="0" y1="-29" x2="0" y2="-40" stroke="#475569" strokeWidth="1.8" />
      <path d="M0,-40 L11,-36 L0,-32 Z" fill={unlocked ? "#ef4444" : "#64748b"} />
    </g>
  );
}

export default function MarioWorldMapCard({
  grammarPoints,
  srsMap,
  masteredGrammar,
  streak,
  todayCount,
  dailyTarget,
  last7Days,
  onStudyGroup,
  onJumpToLevel,
}: Props) {
  const [config, setConfig] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [draft, setDraft] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [editing, setEditing] = useState(false);
  const [activeLv, setActiveLv] = useState<"N3" | "N2" | "N1">("N3");
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<RoadmapConfig>;
        const merged: RoadmapConfig = {
          startDate: parsed.startDate || getLocalDateKey(),
          weeksN3: Math.max(1, Math.min(12, Number(parsed.weeksN3) || 2)),
          weeksN2: Math.max(1, Math.min(16, Number(parsed.weeksN2) || 3)),
          weeksN1: Math.max(1, Math.min(20, Number(parsed.weeksN1) || 5)),
          restSunday: parsed.restSunday ?? true,
        };
        setConfig(merged);
        setDraft(merged);
      }
    } catch {
      // ignore
    }
  }, []);

  const saveConfig = () => {
    const clean: RoadmapConfig = {
      startDate: draft.startDate || getLocalDateKey(),
      weeksN3: Math.max(1, Math.min(12, Number(draft.weeksN3) || 2)),
      weeksN2: Math.max(1, Math.min(16, Number(draft.weeksN2) || 3)),
      weeksN1: Math.max(1, Math.min(20, Number(draft.weeksN1) || 5)),
      restSunday: Boolean(draft.restSunday),
    };
    setConfig(clean);
    setDraft(clean);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // ignore
    }
    setEditing(false);
  };

  const resetConfig = () => {
    const fresh: RoadmapConfig = { ...DEFAULT_CONFIG, startDate: getLocalDateKey() };
    setConfig(fresh);
    setDraft(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    setEditing(false);
  };

  const todayKey = getLocalDateKey();
  const theme = WORLD_THEMES[activeLv];

  // Build groups & daily schedule for active World
  const worldData = useMemo(() => {
    const lvPoints = grammarPoints.filter((g) => (g.level || "N1") === activeLv);
    const groupMap = new Map<
      number,
      { id: number; name: string; total: number; learned: number }
    >();
    lvPoints.forEach((g) => {
      const gid = g.group_id || 1;
      const cur = groupMap.get(gid) || {
        id: gid,
        name: g.group_name || `Nhóm ${gid}`,
        total: 0,
        learned: 0,
      };
      cur.total += 1;
      const s = srsMap[g.id];
      const isLearned = masteredGrammar.has(g.id) || (s && s.reps >= 1);
      if (isLearned) cur.learned += 1;
      groupMap.set(gid, cur);
    });
    const groups = Array.from(groupMap.values()).sort((a, b) => a.id - b.id);

    const startBase = parseLocalDate(config.startDate);
    const offsetDays =
      activeLv === "N3"
        ? 0
        : activeLv === "N2"
        ? config.weeksN3 * 7
        : (config.weeksN3 + config.weeksN2) * 7;
    const levelWeeks =
      activeLv === "N3"
        ? config.weeksN3
        : activeLv === "N2"
        ? config.weeksN2
        : config.weeksN1;
    const totalCalDays = levelWeeks * 7;
    const levelStart = addDays(startBase, offsetDays);
    const levelEnd = addDays(levelStart, totalCalDays - 1);

    const studyDates: { date: Date; key: string; dayNum: number }[] = [];
    for (let i = 0; i < totalCalDays; i++) {
      const d = addDays(levelStart, i);
      if (config.restSunday && d.getDay() === 0) continue;
      studyDates.push({ date: d, key: getLocalDateKey(d), dayNum: i + 1 });
    }
    const effectiveDays =
      studyDates.length > 0
        ? studyDates
        : [{ date: levelStart, key: getLocalDateKey(levelStart), dayNum: 1 }];

    const dayBuckets: {
      date: Date;
      key: string;
      dayNum: number;
      groups: typeof groups;
    }[] = effectiveDays.map((d) => ({ ...d, groups: [] }));

    const groupDateMap = new Map<number, { label: string; isToday: boolean }>();
    groups.forEach((grp, idx) => {
      const bucketIdx = Math.min(
        dayBuckets.length - 1,
        Math.floor((idx * dayBuckets.length) / Math.max(1, groups.length))
      );
      const b = dayBuckets[bucketIdx];
      b.groups.push(grp);
      const isT = b.key === todayKey;
      groupDateMap.set(grp.id, {
        label: isT ? `Hôm nay (${formatShortVi(b.date)})` : `Ngày ${b.dayNum} (${formatShortVi(b.date)})`,
        isToday: isT,
      });
    });

    const clearedCount = groups.filter((g) => g.total > 0 && g.learned >= g.total).length;
    const firstUncleared = groups.find((g) => !(g.total > 0 && g.learned >= g.total)) || groups[groups.length - 1] || null;

    return {
      groups,
      dayBuckets,
      groupDateMap,
      clearedCount,
      firstUncleared,
      levelWeeks,
      levelStart,
      levelEnd,
    };
  }, [grammarPoints, srsMap, masteredGrammar, activeLv, config, todayKey]);

  // Reset selected stage when switching World
  useEffect(() => {
    setSelectedGroupId(null);
  }, [activeLv]);

  const activeStage = worldData.firstUncleared;
  const selectedStage =
    worldData.groups.find((g) => g.id === selectedGroupId) || activeStage;

  // Compute zig-zag S-curve coordinates for SVG Overworld Map
  const mapLayout = useMemo(() => {
    const groups = worldData.groups;
    const cols = 6;
    const totalItems = groups.length + 1; // +1 for Castle at the end
    const rows = Math.max(1, Math.ceil(totalItems / cols));
    const width = 760;
    const padX = 88;
    const stepX = (width - padX * 2) / (cols - 1);
    const padTop = 78;
    const rowGap = 92;
    const height = Math.max(240, padTop + (rows - 1) * rowGap + 74);

    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < totalItems; i++) {
      const r = Math.floor(i / cols);
      const cRaw = i % cols;
      const c = r % 2 === 0 ? cRaw : cols - 1 - cRaw;
      const x = padX + c * stepX;
      // Subtle gentle wave on y for organic Mario map feel
      const wave = cRaw % 2 === 0 ? -5 : 5;
      const y = padTop + r * rowGap + wave;
      positions.push({ x, y });
    }

    // Build SVG polyline/curved segments between consecutive nodes
    const segments: { d: string; cleared: boolean }[] = [];
    for (let i = 0; i < positions.length - 1; i++) {
      const a = positions[i];
      const b = positions[i + 1];
      const grp = groups[i];
      const isCleared = Boolean(grp && grp.total > 0 && grp.learned >= grp.total);
      let d = "";
      if (Math.abs(a.y - b.y) < 30) {
        // Horizontal segment with tiny gentle arc
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + (i % 2 === 0 ? -6 : 6);
        d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
      } else {
        // Row-turn U-bend on left or right edge
        const bendX = a.x > width / 2 ? a.x + 36 : a.x - 36;
        const my = (a.y + b.y) / 2;
        d = `M ${a.x} ${a.y} C ${bendX} ${a.y + 12}, ${bendX} ${b.y - 12}, ${b.x} ${b.y}`;
        void my;
      }
      segments.push({ d, cleared: isCleared });
    }

    return { width, height, positions, segments, castlePos: positions[positions.length - 1] };
  }, [worldData.groups]);

  const totalWeeks = config.weeksN3 + config.weeksN2 + config.weeksN1;
  const activeStageIdx = activeStage
    ? worldData.groups.findIndex((g) => g.id === activeStage.id)
    : -1;
  const marioPos =
    activeStageIdx >= 0 ? mapLayout.positions[activeStageIdx] : mapLayout.castlePos;
  const allCleared =
    worldData.groups.length > 0 && worldData.clearedCount >= worldData.groups.length;

  // Decorative scenery positions around the island edges (grow more vibrant as stages clear!)
  const sceneryTrees = [
    { x: 42, y: 66 },
    { x: 720, y: 68 },
    { x: 38, y: mapLayout.height - 52 },
    { x: 724, y: mapLayout.height - 48 },
    { x: 380, y: 40 },
    { x: 210, y: mapLayout.height - 32 },
    { x: 550, y: mapLayout.height - 32 },
  ];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#cbd5e1] dark:border-slate-800 shadow-sm overflow-hidden">
      {/* TOP GAME HUD HEADER */}
      <div className="px-3.5 sm:px-4 py-3 bg-gradient-to-r from-[#004646] via-[#0f5c5c] to-[#0d6e6e] text-white flex flex-wrap items-center justify-between gap-2">
        {/* World Switcher */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["N3", "N2", "N1"] as const).map((lv) => {
            const wt = WORLD_THEMES[lv];
            const active = activeLv === lv;
            return (
              <button
                key={lv}
                type="button"
                onClick={() => setActiveLv(lv)}
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-1 ${
                  active
                    ? "bg-amber-400 text-slate-950 shadow-sm scale-[1.02]"
                    : "bg-white/12 hover:bg-white/20 text-white/90"
                }`}
              >
                <span>{wt.icon}</span>
                <span>{wt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Game HUD Counters + Edit Roadmap */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs font-extrabold">
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-amber-300"
            title="Chuỗi ngày học liên tiếp"
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            {streak}d
          </span>
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-emerald-300"
            title="Mục tiêu lượt học hôm nay"
          >
            <Star className="w-3.5 h-3.5 text-yellow-300" />
            {todayCount}/{dailyTarget}
          </span>
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/25 text-white"
            title="Số ải đã hoàn thành trong World này"
          >
            <Flag className="w-3.5 h-3.5 text-rose-300" />
            {worldData.clearedCount}/{worldData.groups.length}
          </span>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition cursor-pointer"
            title={`Lộ trình ${totalWeeks} tuần (N3:${config.weeksN3}t · N2:${config.weeksN2}t · N1:${config.weeksN1}t)`}
          >
            <Pencil className="w-3 h-3" />
            <span className="hidden sm:inline">Lộ trình</span>
          </button>
        </div>
      </div>

      {/* INLINE EDIT ROADMAP PANEL */}
      {editing && (
        <div className="p-3.5 bg-teal-50/70 dark:bg-slate-900/80 border-b border-teal-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#004646] dark:text-teal-300">
              ⚙️ Chỉnh lộ trình {totalWeeks} tuần (tự chia ải theo ngày)
            </span>
            <button
              type="button"
              onClick={resetConfig}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748b] hover:text-rose-600 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Mặc định (2-3-5 tuần)
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                Ngày bắt đầu
              </span>
              <input
                type="date"
                value={draft.startDate}
                onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                N3 (tuần)
              </span>
              <input
                type="number"
                min={1}
                max={12}
                value={draft.weeksN3}
                onChange={(e) => setDraft({ ...draft, weeksN3: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                N2 (tuần)
              </span>
              <input
                type="number"
                min={1}
                max={16}
                value={draft.weeksN2}
                onChange={(e) => setDraft({ ...draft, weeksN2: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#64748b] dark:text-slate-400">
                N1 (tuần)
              </span>
              <input
                type="number"
                min={1}
                max={20}
                value={draft.weeksN1}
                onChange={(e) => setDraft({ ...draft, weeksN1: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-xs font-bold"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.restSunday}
                onChange={(e) => setDraft({ ...draft, restSunday: e.target.checked })}
                className="rounded accent-[#004646]"
              />
              Nghỉ / ôn nhẹ Chủ nhật (học 6 ngày/tuần)
            </label>
            <div className="flex items-center gap-2">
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
                Lưu lộ trình
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE SUPER MARIO 3 OVERWORLD MAP (PURE SVG — 0MS INSTANT LOAD!) */}
      <div className="relative w-full overflow-x-auto bg-sky-400/20">
        {worldData.groups.length === 0 ? (
          <div className="h-[220px] flex items-center justify-center bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200 text-[#004646] text-xs font-bold">
            Đang mở bản đồ {theme.title}...
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${mapLayout.width} ${mapLayout.height}`}
            className="w-full h-auto block select-none min-w-[320px]"
            role="img"
            aria-label={`Bản đồ phiêu lưu ${theme.title}`}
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

            {/* Ocean Background */}
            <rect width={mapLayout.width} height={mapLayout.height} fill={`url(#ocean-${activeLv})`} />

            {/* Subtle Mario-style ocean ripples */}
            {[
              [48, 22],
              [210, 18],
              [620, 20],
              [710, mapLayout.height - 14],
              [120, mapLayout.height - 16],
              [460, mapLayout.height - 14],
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

            {/* Sandy Island Shore */}
            <rect
              x="18"
              y="22"
              width={mapLayout.width - 36}
              height={mapLayout.height - 44}
              rx="42"
              fill={theme.shore}
            />
            {/* Main Green/Autumn/Snow Island */}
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

            {/* World Banner Pill inside map top-left */}
            <g transform="translate(46, 12)">
              <rect x="0" y="0" width="218" height="24" rx="12" fill="rgba(15, 23, 42, 0.78)" />
              <text x="12" y="16" fill="#fde047" fontSize="11.5" fontWeight="900">
                WORLD {theme.worldNum} · {theme.title.toUpperCase()}
              </text>
            </g>

            {/* Cute Mario-style background hills */}
            <path
              d="M 55 82 Q 80 42 105 82 Z"
              fill={theme.hill1}
              opacity="0.35"
            />
            <path
              d="M 640 85 Q 672 38 704 85 Z"
              fill={theme.hill2}
              opacity="0.32"
            />
            {activeLv === "N1" && (
              /* Mini Mt. Fuji snow cap */
              <path d="M 661 54 L 672 38 L 683 54 L 677 51 L 672 55 L 667 51 Z" fill="#ffffff" opacity="0.85" />
            )}

            {/* Progressive Scenery: Trees & Mushrooms bloom as you clear stages! */}
            {sceneryTrees.map((t, idx) => {
              const unlocked = idx < 2 || worldData.clearedCount >= idx * 2;
              if (!unlocked) return null;
              return idx % 3 === 2 ? (
                <MiniMushroom key={`sc-${idx}`} x={t.x} y={t.y} />
              ) : (
                <MiniWorldTree
                  key={`sc-${idx}`}
                  x={t.x}
                  y={t.y}
                  color1={theme.treeColor1}
                  color2={theme.treeColor2}
                />
              );
            })}

            {/* Road Path (outer border + inner path + cleared golden highlight) */}
            {mapLayout.segments.map((seg, idx) => (
              <g key={`seg-${idx}`}>
                <path
                  d={seg.d}
                  fill="none"
                  stroke={theme.roadOuter}
                  strokeWidth="13"
                  strokeLinecap="round"
                />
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

            {/* Stage Nodes */}
            {worldData.groups.map((grp, idx) => {
              const pos = mapLayout.positions[idx];
              if (!pos) return null;
              const isCleared = grp.total > 0 && grp.learned >= grp.total;
              const isActive = activeStage?.id === grp.id;
              const isSelected = selectedStage?.id === grp.id;
              const isPartial = !isCleared && grp.learned > 0;
              const stageNum = idx + 1;

              return (
                <g
                  key={grp.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => setSelectedGroupId(grp.id)}
                  onDoubleClick={() => onStudyGroup(activeLv, grp.id)}
                  className="cursor-pointer"
                  role="button"
                >
                  <title>{`Ải ${stageNum}: ${grp.name} (${grp.learned}/${grp.total})`}</title>

                  {/* Pulsing ring for Active Stage */}
                  {isActive && (
                    <circle
                      cx="0"
                      cy="0"
                      r="25"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="3"
                      opacity="0.7"
                    >
                      <animate
                        attributeName="r"
                        values="20;28;20"
                        dur="1.5s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        values="0.85;0.15;0.85"
                        dur="1.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}

                  {/* Selected ring */}
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="23"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="3.5"
                    />
                  )}

                  {/* Node base shadow */}
                  <ellipse cx="0" cy="7" rx="18" ry="12" fill="rgba(0,0,0,0.22)" />

                  {/* Mario-style circular stage pad */}
                  <circle
                    cx="0"
                    cy="0"
                    r="18"
                    fill={
                      isCleared
                        ? "#10b981"
                        : isActive
                        ? "#ef4444"
                        : isPartial
                        ? "#f59e0b"
                        : "#ffffff"
                    }
                    stroke={
                      isCleared
                        ? "#065f46"
                        : isActive
                        ? "#7f1d1d"
                        : isPartial
                        ? "#92400e"
                        : "#475569"
                    }
                    strokeWidth="2.6"
                  />

                  {/* Stage Number or Checkmark */}
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="900"
                    fill={isCleared || isActive || isPartial ? "#ffffff" : "#1e293b"}
                  >
                    {stageNum}
                  </text>

                  {/* Cute waving Flag on Cleared Stages */}
                  {isCleared && (
                    <g transform="translate(10, -24)">
                      <line x1="0" y1="12" x2="0" y2="-3" stroke="#064e3b" strokeWidth="2.2" strokeLinecap="round" />
                      <path d="M0,-3 L11,1.5 L0,6 Z" fill="#facc15" stroke="#92400e" strokeWidth="1" />
                    </g>
                  )}

                  {/* Mini fraction pill under in-progress or selected stage */}
                  {(isPartial || isSelected) && !isCleared && (
                    <g transform="translate(0, 27)">
                      <rect
                        x="-18"
                        y="-8"
                        width="36"
                        height="15"
                        rx="7.5"
                        fill="rgba(15,23,42,0.82)"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="800"
                        fill="#fde047"
                      >
                        {grp.learned}/{grp.total}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Final Castle Node */}
            {mapLayout.castlePos && (
              <CastleNode
                x={mapLayout.castlePos.x}
                y={mapLayout.castlePos.y}
                unlocked={allCleared}
                onClick={() => onJumpToLevel(activeLv)}
              />
            )}

            {/* Raccoon Mario (Mario Nấm Lá) standing on the current active stage! */}
            {marioPos && (
              <RaccoonMarioSprite
                x={marioPos.x}
                y={marioPos.y - 14}
                poweredUp={todayCount >= dailyTarget}
              />
            )}
          </svg>
        )}
      </div>

      {/* QUICK 1-TAP ACTION BAR FOR SELECTED / CURRENT STAGE */}
      {selectedStage && (
        <div className="px-3.5 sm:px-4 py-3 bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/70 dark:from-slate-900 dark:via-[#111c20] dark:to-teal-950/30 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10.5px] font-black uppercase tracking-wide">
                Ải {worldData.groups.findIndex((g) => g.id === selectedStage.id) + 1}/{worldData.groups.length}
              </span>
              {worldData.groupDateMap.get(selectedStage.id) && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                    worldData.groupDateMap.get(selectedStage.id)?.isToday
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {worldData.groupDateMap.get(selectedStage.id)?.label}
                </span>
              )}
              <span className="text-[11px] font-extrabold text-[#0f766e] dark:text-[#27c4b5]">
                {selectedStage.learned}/{selectedStage.total} mẫu
              </span>
              {selectedStage.learned >= selectedStage.total && selectedStage.total > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đã qua ải
                </span>
              )}
            </div>
            <div className="text-sm font-extrabold text-[#004646] dark:text-white truncate mt-0.5">
              {selectedStage.name}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeStage && selectedStage.id !== activeStage.id && (
              <button
                type="button"
                onClick={() => setSelectedGroupId(null)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 cursor-pointer"
              >
                Về Mario
              </button>
            )}
            <button
              type="button"
              onClick={() => onStudyGroup(activeLv, selectedStage.id)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-b from-rose-500 to-rose-600 hover:from-rose-600 hover:to-rose-700 active:translate-y-[1px] text-white text-xs sm:text-sm font-extrabold shadow-sm border-b-2 border-rose-800 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {selectedStage.learned >= selectedStage.total
                ? "Ôn lại ải này"
                : selectedStage.learned > 0
                ? "Chơi tiếp ải này"
                : "Vào ải này"}
            </button>
          </div>
        </div>
      )}

      {/* COMPACT FOOTER: 7-DAY STREAK STRIP + OPTIONAL CALENDAR TOGGLE */}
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
                title={day.studied ? "Đã học" : "Chưa học"}
              >
                {day.studied ? "✓" : "·"}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowCalendar((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#004646] dark:text-teal-300 hover:underline cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Lịch {worldData.levelWeeks} tuần ({formatShortVi(worldData.levelStart)}–{formatShortVi(worldData.levelEnd)})</span>
          {showCalendar ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* OPTIONAL EXPANDABLE DAY-BY-DAY LIST */}
      {showCalendar && (
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111c20] space-y-1.5 max-h-[320px] overflow-y-auto">
          {worldData.dayBuckets.map((day) => {
            const isToday = day.key === todayKey;
            return (
              <div
                key={day.key}
                className={`rounded-xl border px-3 py-2 flex flex-col sm:flex-row sm:items-center gap-2 ${
                  isToday
                    ? "border-teal-500 bg-teal-50/60 dark:bg-teal-950/30"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="shrink-0 sm:w-28">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold ${
                      isToday
                        ? "bg-[#004646] text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {isToday
                      ? `Hôm nay · ${formatShortVi(day.date)}`
                      : `Ngày ${day.dayNum} · ${formatShortVi(day.date)}`}
                  </span>
                </div>
                <div className="flex-1 flex flex-wrap gap-1.5">
                  {day.groups.map((grp) => {
                    const done = grp.total > 0 && grp.learned >= grp.total;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => onStudyGroup(activeLv, grp.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-bold transition cursor-pointer ${
                          done
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b1215] text-slate-800 dark:text-slate-100 hover:border-teal-500"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Play className="w-3 h-3 text-teal-600" />
                        )}
                        <span className="truncate max-w-[200px]">{grp.name}</span>
                        <span className="text-[10.5px] opacity-75">
                          ({grp.learned}/{grp.total})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
