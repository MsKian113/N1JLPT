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
import type { GrammarPoint, GrammarQuizItem, StarQuestionItem } from "@/lib/types";
import { getLocalDateKey, type SrsCardState, type SrsRating } from "@/lib/srs";
import {
  STRICT_BOSS_ROUND_MIN,
  STRICT_BOSS_TOTAL_MIN,
  STRICT_PASS_STAGE_PCT,
  buildWorldNodes,
  isWorldUnlocked,
  type JlptLevel,
  type StrictGameState,
  type WorldMapNode,
} from "@/lib/strict-mode";
import StrictStageModal from "./StrictStageModal";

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
  grammarQuiz: GrammarQuizItem[];
  starQuestions: StarQuestionItem[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  strictState: StrictGameState;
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

/** Nội dung nhân vật Chibi Mario Nấm Lá đầu to rõ mặt với 4 biểu cảm ngộ nghĩnh. */
function ChibiMarioBody({ mood }: { mood: ChibiMood }) {
  const isSuper = mood === "super";
  const isOops = mood === "oops";
  const isSleepy = mood === "sleepy";

  return (
    <g>
      {/* Đuôi gấu mèo sọc nâu-vàng to bông */}
      <g transform="translate(-14, -10)">
        <ellipse
          cx="-6"
          cy="1"
          rx="12"
          ry="6.5"
          transform="rotate(-24)"
          fill="#b45309"
          stroke="#3b1d0a"
          strokeWidth="2"
        />
        <path
          d="M-10,-2 L-7,5 M-4,-3 L-1,4"
          stroke="#fde68a"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>

      {/* Giày nâu nhỏ xinh */}
      <ellipse cx="-6.5" cy="1" rx="6" ry="3.8" fill="#78350f" stroke="#3b1d0a" strokeWidth="1.8" />
      <ellipse cx="6.5" cy="1" rx="6" ry="3.8" fill="#78350f" stroke="#3b1d0a" strokeWidth="1.8" />

      {/* Thân chibi gọn (áo đỏ + quần yếm xanh) */}
      <rect x="-11" y="-17" width="22" height="16" rx="7" fill="#ef4444" stroke="#3b1d0a" strokeWidth="2" />
      <rect x="-9" y="-11" width="18" height="11" rx="4.5" fill="#2563eb" stroke="#1e3a8a" strokeWidth="1.6" />
      <rect x="-6.5" y="-16" width="3.5" height="6.5" fill="#2563eb" />
      <rect x="3" y="-16" width="3.5" height="6.5" fill="#2563eb" />
      <circle cx="-4.8" cy="-9" r="1.9" fill="#fde047" />
      <circle cx="4.8" cy="-9" r="1.9" fill="#fde047" />

      {/* Tay găng trắng (giơ cao khi học tốt!) */}
      <circle
        cx="-13"
        cy={isSuper ? -15 : -9}
        r="4.2"
        fill="#ffffff"
        stroke="#3b1d0a"
        strokeWidth="1.7"
      />
      <circle
        cx="13"
        cy={isSuper ? -16 : -10}
        r="4.2"
        fill="#ffffff"
        stroke="#3b1d0a"
        strokeWidth="1.7"
      />

      {/* Tai gấu mèo Nấm Lá */}
      <path
        d="M-12,-42 L-19,-58 L-3,-48 Z"
        fill="#b45309"
        stroke="#3b1d0a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M-12,-45 L-16,-54 L-6,-47.5 Z" fill="#fde68a" />
      <path
        d="M12,-42 L19,-58 L3,-48 Z"
        fill="#b45309"
        stroke="#3b1d0a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12,-45 L16,-54 L6,-47.5 Z" fill="#fde68a" />

      {/* ĐẦU CHIBI TO RÕ MẶT */}
      <ellipse
        cx="0"
        cy="-31"
        rx="19"
        ry="16.5"
        fill="#ffe4c4"
        stroke="#3b1d0a"
        strokeWidth="2.1"
      />

      {/* Mũ đỏ Mario Nấm Lá */}
      <path
        d="M-19.5,-36 C-19.5,-52 19.5,-52 19.5,-36 Z"
        fill="#ef4444"
        stroke="#3b1d0a"
        strokeWidth="2.1"
      />
      {/* Vành mũ */}
      <ellipse cx="2" cy="-36" rx="18" ry="4" fill="#dc2626" stroke="#3b1d0a" strokeWidth="1.9" />
      {/* Huy hiệu M trắng */}
      <circle cx="0" cy="-43.5" r="5" fill="#ffffff" stroke="#b91c1c" strokeWidth="1" />
      <text x="0" y="-40.8" textAnchor="middle" fontSize="7.8" fontWeight="900" fill="#dc2626">
        M
      </text>

      {/* Má hồng chibi */}
      <ellipse
        cx="-11.5"
        cy="-25"
        rx="3.8"
        ry="2.2"
        fill="#fb7185"
        opacity={isSuper ? "0.75" : "0.5"}
      />
      <ellipse
        cx="11.5"
        cy="-25"
        rx="3.8"
        ry="2.2"
        fill="#fb7185"
        opacity={isSuper ? "0.75" : "0.5"}
      />

      {/* BIỂU CẢM MẮT & MIỆNG THEO TRẠNG THÁI HỌC */}
      {isSuper ? (
        <>
          {/* Mắt cười cong tít ^ ^ */}
          <path
            d="M-10.5,-29 Q-7,-34.5 -3.5,-29"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M3.5,-29 Q7,-34.5 10.5,-29"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Mũi tròn nhỏ */}
          <ellipse cx="0" cy="-25.5" rx="3" ry="2.2" fill="#fdba74" stroke="#9a3412" strokeWidth="1.1" />
          {/* Miệng cười toe toét */}
          <path
            d="M-5.5,-21.5 Q0,-15.5 5.5,-21.5 Z"
            fill="#e11d48"
            stroke="#3b1d0a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Sao lấp lánh + Lá Nấm Vàng bay quanh đầu */}
          <g transform="translate(22, -46)">
            <path
              d="M0,0 C5,-6 11,-5 10,1 C8.5,6 2.5,7.5 0,5 C-2.5,7.5 -7.5,5 -6,0 C-5,-5 -1.5,-3.5 0,0 Z"
              fill="#f59e0b"
              stroke="#78350f"
              strokeWidth="1.3"
            />
            <path d="M0,5 L0,10" stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <text x="-23" y="-44" fontSize="11">
            ✨
          </text>
        </>
      ) : isOops ? (
        <>
          {/* Mắt > < ngộ nghĩnh khi cần ôn câu sai */}
          <path
            d="M-10,-32 L-5,-29 L-10,-26"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10,-32 L5,-29 L10,-26"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <ellipse cx="0" cy="-25.5" rx="3" ry="2.2" fill="#fdba74" stroke="#9a3412" strokeWidth="1.1" />
          {/* Miệng chữ o nhỏ */}
          <circle cx="0" cy="-20" r="2.8" fill="#e11d48" stroke="#3b1d0a" strokeWidth="1.4" />
          {/* Giọt mồ hôi xanh */}
          <path
            d="M17,-37 Q21,-31 17,-28 Q13,-31 17,-37 Z"
            fill="#38bdf8"
            stroke="#0284c7"
            strokeWidth="1.2"
          />
        </>
      ) : isSleepy ? (
        <>
          {/* Mắt lim dim buồn ngủ */}
          <path d="M-10.5,-29 L-3.5,-29" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M3.5,-29 L10.5,-29" stroke="#1e293b" strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="0" cy="-25.5" rx="3" ry="2.2" fill="#fdba74" stroke="#9a3412" strokeWidth="1.1" />
          {/* Miệng ngáp o */}
          <ellipse cx="0" cy="-20" rx="2.6" ry="3.2" fill="#fb7185" stroke="#3b1d0a" strokeWidth="1.4" />
          {/* Chữ zZ nhỏ */}
          <text x="17" y="-42" fontSize="11" fontWeight="900" fill="#1e293b" stroke="#ffffff" strokeWidth="0.6">
            zZ
          </text>
        </>
      ) : (
        <>
          {/* Happy: Mắt chibi to tròn long lanh có đốm sáng */}
          <circle cx="-7" cy="-29.5" r="3.6" fill="#1e293b" />
          <circle cx="-8.1" cy="-30.8" r="1.4" fill="#ffffff" />
          <circle cx="-5.8" cy="-28.3" r="0.7" fill="#ffffff" />
          <circle cx="7" cy="-29.5" r="3.6" fill="#1e293b" />
          <circle cx="5.9" cy="-30.8" r="1.4" fill="#ffffff" />
          <circle cx="8.2" cy="-28.3" r="0.7" fill="#ffffff" />
          <ellipse cx="0" cy="-25.5" rx="3" ry="2.2" fill="#fdba74" stroke="#9a3412" strokeWidth="1.1" />
          {/* Nụ cười chibi tươi tắn */}
          <path
            d="M-5,-21 Q0,-17 5,-21"
            fill="none"
            stroke="#3b1d0a"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  );
}

/** Nhân vật Chibi Mario Nấm Lá đứng trên bản đồ (to rõ nét, có vầng sáng nổi bật). */
function RaccoonMarioSprite({
  x,
  y,
  mood,
}: {
  x: number;
  y: number;
  mood: ChibiMood;
}) {
  const hopDur = mood === "super" ? "0.85s" : mood === "sleepy" ? "2.2s" : "1.2s";
  const hopY = mood === "super" ? -7 : mood === "sleepy" ? -2 : -5;
  return (
    <g transform={`translate(${x}, ${y})`} className="pointer-events-none">
      {/* Vầng sáng trắng nhẹ giúp nhân vật nổi bật hẳn trên nền đảo */}
      <circle cx="0" cy="-26" r="27" fill="rgba(255,255,255,0.28)" />
      <ellipse cx="0" cy="5" rx="16" ry="5" fill="rgba(0,0,0,0.28)" />
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0; 0 ${hopY}; 0 0`}
          dur={hopDur}
          repeatCount="indefinite"
        />
        <ChibiMarioBody mood={mood} />
      </g>
    </g>
  );
}

/** Avatar Chibi phóng to ở thanh hành động để nhìn rõ mặt & trạng thái học ngay trên điện thoại. */
function ChibiAvatarBadge({ mood }: { mood: ChibiMood }) {
  return (
    <div
      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-xs ${
        mood === "super"
          ? "bg-amber-100 border-amber-400 dark:bg-amber-950/50 dark:border-amber-600"
          : mood === "oops"
          ? "bg-rose-100 border-rose-300 dark:bg-rose-950/50 dark:border-rose-600"
          : mood === "sleepy"
          ? "bg-sky-100 border-sky-300 dark:bg-sky-950/50 dark:border-sky-700"
          : "bg-emerald-100 border-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-700"
      }`}
    >
      <svg viewBox="-34 -64 68 72" className="w-11 h-11 block">
        <ChibiMarioBody mood={mood} />
      </svg>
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
  onClick,
}: {
  x: number;
  y: number;
  status: WorldMapNode["status"];
  isFinal?: boolean;
  isSelected: boolean;
  weekNum: number;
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
      <g transform="translate(0, 24)">
        <rect x="-24" y="-7.5" width="48" height="14" rx="7" fill="rgba(15,23,42,0.86)" />
        <text x="0" y="2.5" textAnchor="middle" fontSize="8.8" fontWeight="900" fill={isFinal ? "#fde047" : "#f9a8d4"}>
          {isFinal ? "FINAL" : `BOSS W${weekNum}`}
        </text>
      </g>
    </g>
  );
}

export default function MarioWorldMapCard({
  grammarPoints,
  grammarQuiz,
  starQuestions,
  srsMap,
  strictState,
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
  onRecordAction,
}: Props) {
  const [config, setConfig] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [draft, setDraft] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [editing, setEditing] = useState(false);
  const [activeLv, setActiveLv] = useState<JlptLevel>("N3");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [playingNodeId, setPlayingNodeId] = useState<string | null>(null);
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

  // Compute zig-zag S-curve coordinates for ALL nodes (Stages + Boss Fortresses!)
  const mapLayout = useMemo(() => {
    const cols = 6;
    const totalItems = nodes.length;
    const rows = Math.max(1, Math.ceil(totalItems / cols));
    const width = 760;
    const padX = 88;
    const stepX = (width - padX * 2) / (cols - 1);
    const padTop = 104;
    const rowGap = 98;
    const height = Math.max(260, padTop + (rows - 1) * rowGap + 78);

    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < totalItems; i++) {
      const r = Math.floor(i / cols);
      const cRaw = i % cols;
      const c = r % 2 === 0 ? cRaw : cols - 1 - cRaw;
      const x = padX + c * stepX;
      const wave = cRaw % 2 === 0 ? -5 : 5;
      const y = padTop + r * rowGap + wave;
      positions.push({ x, y });
    }

    const segments: { d: string; cleared: boolean }[] = [];
    for (let i = 0; i < positions.length - 1; i++) {
      const a = positions[i];
      const b = positions[i + 1];
      const isCleared = nodes[i]?.status === "CLEARED";
      let d = "";
      if (Math.abs(a.y - b.y) < 30) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 + (i % 2 === 0 ? -6 : 6);
        d = `M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`;
      } else {
        const bendX = a.x > width / 2 ? a.x + 36 : a.x - 36;
        d = `M ${a.x} ${a.y} C ${bendX} ${a.y + 12}, ${bendX} ${b.y - 12}, ${b.x} ${b.y}`;
      }
      segments.push({ d, cleared: isCleared });
    }

    return { width, height, positions, segments };
  }, [nodes]);

  const frontierIdx = frontierNode ? nodes.findIndex((n) => n.id === frontierNode.id) : -1;
  const marioPos = frontierIdx >= 0 ? mapLayout.positions[frontierIdx] : null;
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

  const sceneryTrees = [
    { x: 42, y: 66 },
    { x: 720, y: 68 },
    { x: 38, y: mapLayout.height - 52 },
    { x: 724, y: mapLayout.height - 48 },
    { x: 380, y: 40 },
    { x: 210, y: mapLayout.height - 32 },
    { x: 550, y: mapLayout.height - 32 },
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

        {/* INTERACTIVE SUPER MARIO 3 STRICT OVERWORLD MAP */}
        <div className="relative w-full overflow-x-auto bg-sky-400/20">
          {nodes.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200 text-[#004646] text-xs font-bold">
              Đang mở bản đồ {theme.title}...
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${mapLayout.width} ${mapLayout.height}`}
              className="w-full h-auto block select-none min-w-[320px]"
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
              <path d="M 640 85 Q 672 38 704 85 Z" fill={theme.hill2} opacity="0.32" />
              {activeLv === "N1" && (
                <path d="M 661 54 L 672 38 L 683 54 L 677 51 L 672 55 L 667 51 Z" fill="#ffffff" opacity="0.85" />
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
              {nodes.map((n, idx) => {
                const pos = mapLayout.positions[idx];
                if (!pos) return null;
                const isSelected = selectedNode?.id === n.id;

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
                      onClick={() => setSelectedNodeId(n.id)}
                    />
                  );
                }

                const isCleared = n.status === "CLEARED";
                const isLocked = n.status === "LOCKED";
                const isReview = n.status === "REVIEW_REQUIRED";
                const isActive = frontierNode?.id === n.id;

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
                      {`Ải ${n.stageNum}: ${n.groupName} (${n.status})`}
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
                  </g>
                );
              })}

              {/* Chibi Mario Nấm Lá đầu to rõ mặt đứng trên ải hiện tại */}
              {marioPos && worldUnlockedMap[activeLv] && (
                <RaccoonMarioSprite
                  x={marioPos.x}
                  y={marioPos.y - 16}
                  mood={
                    frontierNode?.status === "REVIEW_REQUIRED"
                      ? "oops"
                      : todayCount >= dailyTarget
                      ? "super"
                      : todayCount > 0
                      ? "happy"
                      : "sleepy"
                  }
                />
              )}
            </svg>
          )}
        </div>

        {/* COMPACT ACTION BAR FOR SELECTED NODE */}
        {selectedNode && (
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-amber-50/90 via-white to-emerald-50/70 dark:from-slate-900 dark:via-[#111c20] dark:to-teal-950/30 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <ChibiAvatarBadge
                mood={
                  frontierNode?.status === "REVIEW_REQUIRED"
                    ? "oops"
                    : todayCount >= dailyTarget
                    ? "super"
                    : todayCount > 0
                    ? "happy"
                    : "sleepy"
                }
              />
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

                {selectedNode.status === "CLEARED" && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-emerald-600 whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đã qua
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
                    ? `Qua đủ ải Tuần ${selectedNode.weekNum} để mở Boss.`
                    : "Qua ải trước để mở khóa."}
                </div>
              )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {frontierNode && selectedNode.id !== frontierNode.id && (
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(null)}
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
        )}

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
                Lộ trình {levelWeeks} tuần ({formatShortVi(levelStart)}–{formatShortVi(levelEnd)})
              </span>
              {showCalendar ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* EXPANDABLE STRICT CHECKLIST BY WEEK */}
        {showCalendar && (
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111c20] space-y-2 max-h-[320px] overflow-y-auto text-xs">
            <div className="text-[11px] text-slate-500 font-semibold">
              Quy tắc Strict Mode: Đạt ≥ {STRICT_PASS_STAGE_PCT}% Kiểm tra &amp; Giải Sao ★ để qua ải · Đạt ≥ {STRICT_BOSS_TOTAL_MIN}/20 &amp; ≥ {STRICT_BOSS_ROUND_MIN}/10 mỗi vòng để hạ Boss Chủ Nhật.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {nodes.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  disabled={n.status === "LOCKED"}
                  onClick={() => handleOpenNode(n)}
                  className={`text-left px-3 py-2 rounded-xl border flex items-center justify-between gap-2 transition ${
                    n.status === "CLEARED"
                      ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30 cursor-pointer"
                      : n.status === "LOCKED"
                      ? "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 opacity-55 cursor-not-allowed"
                      : n.kind === "boss"
                      ? "border-purple-400 bg-purple-50 dark:border-purple-800 dark:bg-purple-950/30 cursor-pointer"
                      : "border-rose-300 bg-rose-50/50 dark:border-rose-800 dark:bg-rose-950/20 cursor-pointer"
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
        )}
      </div>
  );
}
