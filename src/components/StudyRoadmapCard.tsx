"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calendar, CheckCircle2, ChevronDown, ChevronUp, Pencil, Play, RotateCcw, Save } from "lucide-react";
import type { GrammarPoint } from "@/lib/types";
import { getLocalDateKey, type SrsCardState } from "@/lib/srs";

export interface RoadmapConfig {
  startDate: string; // YYYY-MM-DD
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

const STORAGE_KEY = "jlpt_study_roadmap_v1";

interface Props {
  grammarPoints: GrammarPoint[];
  srsMap: Record<number, SrsCardState>;
  masteredGrammar: Set<number>;
  onStudyGroup: (level: "N3" | "N2" | "N1", groupId: number) => void;
}

function addDays(dateKey: string, offset: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + offset);
  return getLocalDateKey(dt);
}

function formatShortDate(dateKey: string): string {
  const [, m, d] = dateKey.split("-");
  return `${d}/${m}`;
}

function isSunday(dateKey: string): boolean {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, (m || 1) - 1, (d || 1)).getDay() === 0;
}

export default function StudyRoadmapCard({
  grammarPoints,
  srsMap,
  masteredGrammar,
  onStudyGroup,
}: Props) {
  const [config, setConfig] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RoadmapConfig>(DEFAULT_CONFIG);
  const [activeLv, setActiveLv] = useState<"N3" | "N2" | "N1">("N3");
  const [expanded, setExpanded] = useState(true);
  const [showAllDays, setShowAllDays] = useState(false);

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

  // Build group list and daily schedule for the selected level
  const schedule = useMemo(() => {
    const lvPoints = grammarPoints.filter((g) => (g.level || "N1") === activeLv);
    const groupMap = new Map<
      number,
      { id: number; name: string; total: number; learned: number }
    >();

    for (const g of lvPoints) {
      const existing = groupMap.get(g.group_id) || {
        id: g.group_id,
        name: g.group_name,
        total: 0,
        learned: 0,
      };
      existing.total++;
      const st = srsMap[g.id];
      if (masteredGrammar.has(g.id) || (st && st.reps > 0)) {
        existing.learned++;
      }
      groupMap.set(g.group_id, existing);
    }

    const groups = Array.from(groupMap.values()).sort((a, b) => a.id - b.id);

    const offsetDays =
      activeLv === "N3"
        ? 0
        : activeLv === "N2"
        ? config.weeksN3 * 7
        : (config.weeksN3 + config.weeksN2) * 7;

    const totalDays =
      (activeLv === "N3" ? config.weeksN3 : activeLv === "N2" ? config.weeksN2 : config.weeksN1) *
      7;

    const lvStart = addDays(config.startDate, offsetDays);
    const lvEnd = addDays(lvStart, totalDays - 1);

    // Collect study days (skipping Sundays if restSunday is ON)
    const allDayKeys = Array.from({ length: totalDays }, (_, i) => addDays(lvStart, i));
    const studyDayKeys = config.restSunday
      ? allDayKeys.filter((k) => !isSunday(k))
      : allDayKeys;

    const effectiveStudyDays = studyDayKeys.length > 0 ? studyDayKeys : allDayKeys;

    // Distribute groups evenly across study days
    const dayAssignments = new Map<string, typeof groups>();
    if (groups.length > 0) {
      const nDays = effectiveStudyDays.length;
      groups.forEach((grp, idx) => {
        const dayIdx = Math.min(nDays - 1, Math.floor((idx * nDays) / groups.length));
        const key = effectiveStudyDays[dayIdx];
        const arr = dayAssignments.get(key) || [];
        arr.push(grp);
        dayAssignments.set(key, arr);
      });
    }

    const rows = allDayKeys.map((dateKey, idx) => ({
      dayNum: idx + 1,
      dateKey,
      isToday: dateKey === todayKey,
      isPast: dateKey < todayKey,
      isRest: config.restSunday && isSunday(dateKey),
      groups: dayAssignments.get(dateKey) || [],
    }));

    const completedGroups = groups.filter((g) => g.total > 0 && g.learned >= g.total).length;
    const avgGroupsPerDay =
      effectiveStudyDays.length > 0
        ? (groups.length / effectiveStudyDays.length).toFixed(1)
        : "0";

    return {
      lvStart,
      lvEnd,
      totalDays,
      totalGroups: groups.length,
      totalPatterns: lvPoints.length,
      completedGroups,
      avgGroupsPerDay,
      rows,
    };
  }, [grammarPoints, srsMap, masteredGrammar, activeLv, config, todayKey]);

  const totalWeeks = config.weeksN3 + config.weeksN2 + config.weeksN1;

  // By default show upcoming/current 6 days (or first 6 days) to keep Overview compact
  const visibleRows = useMemo(() => {
    if (showAllDays) return schedule.rows;
    const todayIdx = schedule.rows.findIndex((r) => r.isToday);
    const start = todayIdx >= 0 ? Math.max(0, todayIdx - 1) : 0;
    return schedule.rows.slice(start, start + 6);
  }, [schedule.rows, showAllDays]);

  return (
    <div className="rounded-2xl bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-800 p-4 shadow-xs space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-[#0f766e] dark:text-[#27c4b5] flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-[#004646] dark:text-white flex items-center gap-1.5">
              <span>Lộ trình {totalWeeks} tuần theo nhóm</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/50 text-[#0f766e] dark:text-[#27c4b5]">
                N3:{config.weeksN3}t · N2:{config.weeksN2}t · N1:{config.weeksN1}t
              </span>
            </div>
            <div className="text-[11px] text-[#64748b] dark:text-slate-400">
              {schedule.totalGroups} nhóm ({schedule.totalPatterns} mẫu) · ~{schedule.avgGroupsPerDay} nhóm/ngày học · {formatShortDate(schedule.lvStart)} → {formatShortDate(schedule.lvEnd)}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDraft(config);
              setEditing((v) => !v);
              setExpanded(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border border-[#d9e3e4] dark:border-slate-700 text-[#0f766e] dark:text-[#27c4b5] hover:bg-teal-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Pencil className="w-3 h-3" />
            {editing ? "Đóng" : "Sửa lộ trình"}
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1.5 rounded-xl border border-[#d9e3e4] dark:border-slate-700 text-[#64748b] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Thu gọn / mở rộng lộ trình"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Inline Editor */}
      {editing && (
        <div className="rounded-xl bg-[#f8fbfa] dark:bg-[#0b1215] border border-[#cce3df] dark:border-slate-800 p-3 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <label className="space-y-1">
              <span className="block text-[11px] font-bold text-[#64748b]">Ngày bắt đầu</span>
              <input
                type="date"
                value={draft.startDate}
                onChange={(e) => setDraft({ ...draft, startDate: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-bold text-[#64748b]">N3 (tuần)</span>
              <input
                type="number"
                min={1}
                max={12}
                value={draft.weeksN3}
                onChange={(e) => setDraft({ ...draft, weeksN3: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-bold text-[#64748b]">N2 (tuần)</span>
              <input
                type="number"
                min={1}
                max={16}
                value={draft.weeksN2}
                onChange={(e) => setDraft({ ...draft, weeksN2: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-[11px] font-bold text-[#64748b]">N1 (tuần)</span>
              <input
                type="number"
                min={1}
                max={20}
                value={draft.weeksN1}
                onChange={(e) => setDraft({ ...draft, weeksN1: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-[#111c20] border border-[#d9e3e4] dark:border-slate-700"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#334155] dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.restSunday}
                onChange={(e) => setDraft({ ...draft, restSunday: e.target.checked })}
              />
              Chủ nhật chỉ ôn thẻ SRS (không học nhóm mới)
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetConfig}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Mặc định 2-3-5
              </button>
              <button
                type="button"
                onClick={saveConfig}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#004646] text-white hover:bg-[#003838] cursor-pointer"
              >
                <Save className="w-3 h-3" />
                Lưu lộ trình
              </button>
            </div>
          </div>
        </div>
      )}

      {expanded && (
        <>
          {/* Level Tabs (N3 -> N2 -> N1) */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex rounded-xl bg-[#f1f5f9] dark:bg-[#0b1215] p-1 gap-1">
              {(["N3", "N2", "N1"] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => {
                    setActiveLv(lv);
                    setShowAllDays(false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                    activeLv === lv
                      ? "bg-[#004646] text-white shadow-xs"
                      : "text-[#64748b] dark:text-slate-400 hover:text-[#0f766e]"
                  }`}
                >
                  {lv} ({lv === "N3" ? config.weeksN3 : lv === "N2" ? config.weeksN2 : config.weeksN1} tuần)
                </button>
              ))}
            </div>

            <div className="text-[11px] font-bold text-[#0f766e] dark:text-[#27c4b5]">
              Hoàn thành: {schedule.completedGroups}/{schedule.totalGroups} nhóm
            </div>
          </div>

          {/* Daily Schedule Rows */}
          <div className="space-y-1.5">
            {visibleRows.map((row) => (
              <div
                key={row.dateKey}
                className={`rounded-xl border px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  row.isToday
                    ? "bg-[#f0fdfa] dark:bg-teal-950/35 border-[#27c4b5] dark:border-teal-600"
                    : "bg-[#f8fbfa] dark:bg-[#0b1215] border-[#e2e8f0] dark:border-slate-800"
                }`}
              >
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10.5px] font-extrabold whitespace-nowrap ${
                      row.isToday
                        ? "bg-[#004646] text-[#27c4b5]"
                        : "bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {row.isToday ? "Hôm nay" : `Ngày ${row.dayNum}`} · {formatShortDate(row.dateKey)}
                  </span>
                </div>

                {row.isRest ? (
                  <div className="flex-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    🔁 Chủ nhật — Ôn thẻ SRS đến hạn & luyện Điền sao
                  </div>
                ) : row.groups.length === 0 ? (
                  <div className="flex-1 text-xs text-[#64748b] dark:text-slate-400">
                    🔁 Ôn tập tổng hợp {activeLv}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-wrap gap-1.5">
                    {row.groups.map((grp) => {
                      const done = grp.total > 0 && grp.learned >= grp.total;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => onStudyGroup(activeLv, grp.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            done
                              ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                              : "bg-white dark:bg-[#111c20] text-[#0f172a] dark:text-slate-100 border-[#cbd5e1] dark:border-slate-700 hover:border-[#27c4b5]"
                          }`}
                          title={`Nhấn để học Flashcard Nhóm ${grp.id}: ${grp.name}`}
                        >
                          {done ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                          ) : (
                            <Play className="w-2.5 h-2.5 text-[#0f766e] dark:text-[#27c4b5] shrink-0" />
                          )}
                          <span className="truncate max-w-[180px] sm:max-w-[240px]">
                            N{grp.id}: {grp.name}
                          </span>
                          <span className="text-[10px] opacity-75 shrink-0">
                            ({grp.learned}/{grp.total})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>

          {schedule.rows.length > 6 && (
            <button
              type="button"
              onClick={() => setShowAllDays((v) => !v)}
              className="w-full py-1.5 rounded-xl text-xs font-bold text-[#0f766e] dark:text-[#27c4b5] bg-[#f0fdfa] dark:bg-teal-950/30 hover:bg-teal-100/70 dark:hover:bg-teal-950/50 transition cursor-pointer"
            >
              {showAllDays
                ? "Thu gọn bớt"
                : `Xem đầy đủ cả ${schedule.totalDays} ngày của ${activeLv}`}
            </button>
          )}
        </>
      )}
    </div>
  );
}
