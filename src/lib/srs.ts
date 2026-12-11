export interface SrsCardState {
  box: number; // 0..5 (Anki / Leitner levels)
  dueAt: number; // epoch ms
  reps: number;
}

export type SrsRating = "again" | "hard" | "good" | "easy";

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

const GOOD_DAYS = [1, 1, 3, 7, 14, 30];
const EASY_DAYS = [4, 4, 10, 21, 35, 45];

export function formatDurationVi(ms: number): string {
  if (ms <= MINUTE) return "< 1 phút";
  if (ms < HOUR) return `${Math.round(ms / MINUTE)} phút`;
  if (ms < DAY) return `${Math.round(ms / HOUR)} giờ`;
  return `${Math.round(ms / DAY)} ngày`;
}

export function previewNextSrs(
  prev: SrsCardState | undefined,
  rating: SrsRating
): { nextBox: number; delayMs: number; label: string } {
  const curBox = prev?.box ?? 0;

  if (rating === "again") {
    return { nextBox: 0, delayMs: MINUTE, label: "< 1 phút" };
  }
  if (rating === "hard") {
    const nextBox = Math.max(1, curBox);
    const delayMs = curBox >= 2 ? 12 * HOUR : 10 * MINUTE;
    return { nextBox, delayMs, label: formatDurationVi(delayMs) };
  }
  if (rating === "good") {
    const nextBox = Math.min(5, curBox + 1);
    const days = GOOD_DAYS[nextBox] || 1;
    return { nextBox, delayMs: days * DAY, label: `${days} ngày` };
  }
  // easy
  const nextBox = Math.min(5, curBox + 2);
  const days = EASY_DAYS[nextBox] || 4;
  return { nextBox, delayMs: days * DAY, label: `${days} ngày` };
}

export function computeNextSrsState(
  prev: SrsCardState | undefined,
  rating: SrsRating,
  now = Date.now()
): SrsCardState {
  const { nextBox, delayMs } = previewNextSrs(prev, rating);
  return {
    box: nextBox,
    dueAt: now + delayMs,
    reps: (prev?.reps ?? 0) + 1,
  };
}

export function getSrsBadge(
  st: SrsCardState | undefined,
  now = Date.now()
): {
  kind: "new" | "due" | "learning" | "scheduled";
  label: string;
} {
  if (!st || st.reps === 0) {
    return { kind: "new", label: "Mới" };
  }
  const diff = st.dueAt - now;
  if (diff <= 0) {
    return { kind: "due", label: `Hạn · H${st.box}` };
  }
  if (st.box < 3) {
    return { kind: "learning", label: `Sau ${formatDurationVi(diff)}` };
  }
  return { kind: "scheduled", label: `Thuộc · ${formatDurationVi(diff)}` };
}

/** Trả về ngày YYYY-MM-DD theo múi giờ địa phương (tránh lỗi reset streak do lệch UTC ở Nhật/VN) */
export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
