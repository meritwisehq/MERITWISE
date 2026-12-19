/**
 * Live Progress Engine & Golden Activity Calendar Calculator.
 *
 * Implements §08 of MERITWISE_Master_Prompt.md:
 * - Monotonic sampling validation (rejects seeks/skips & implausible jumps)
 * - Disjoint interval merging across tabs and devices
 * - Active wall-clock time separate from playback rate (2x != 2x study time)
 * - Required lesson coverage cap at 0.999 until explicit completion
 * - Downward-rounded course percentage (10 completed + half of 11 among 20 = 52.5%)
 * - Equivalent track uses max normalized coverage, never sums
 * - IST (Asia/Kolkata) calendar day grouping, midnight rollover, leap day & streak logic
 */

import { toISTDayKey } from "@/lib/format";

export interface TimeRange {
  start: number;
  end: number;
}

export interface ProgressSampleValidation {
  valid: boolean;
  reason?: string;
  range?: TimeRange;
  activeSeconds?: number;
}

/**
 * Validates a single playback delta using monotonic elapsed time and playback rate.
 * Seeking forward (e.g. 5s -> 95s in 1.1s elapsed) is rejected and earns 0 credit.
 */
export function validatePlaybackSample(params: {
  prevPosition: number;
  nextPosition: number;
  elapsedWallSeconds: number;
  playbackRate: number;
  durationSeconds: number;
}): ProgressSampleValidation {
  const { prevPosition, nextPosition, elapsedWallSeconds, playbackRate, durationSeconds } = params;

  if (durationSeconds <= 0) {
    return { valid: false, reason: "invalid_duration" };
  }
  if (elapsedWallSeconds <= 0 || elapsedWallSeconds > 20) {
    // Long sampling gap (>20s) or invalid clock resets baseline without inferring viewing
    return { valid: false, reason: "sampling_gap" };
  }
  const safeRate = Math.max(0.25, Math.min(4, Number.isFinite(playbackRate) ? playbackRate : 1));
  const deltaMedia = nextPosition - prevPosition;
  if (deltaMedia <= 0) {
    // Backward seek or pause — valid playback heartbeat reset, no forward range
    return { valid: false, reason: "non_forward" };
  }
  // Allow modest timing jitter (max 1.5s + 1.35 * rate * wall)
  const maxPlausibleMedia = elapsedWallSeconds * safeRate * 1.35 + 1.5;
  if (deltaMedia > maxPlausibleMedia) {
    return { valid: false, reason: "implausible_jump_or_seek" };
  }

  const start = Math.max(0, Math.min(durationSeconds, prevPosition));
  const end = Math.max(start, Math.min(durationSeconds, nextPosition));
  if (end <= start) {
    return { valid: false, reason: "out_of_bounds" };
  }

  // Active wall time is capped to actual elapsed time (never multiplied by 2x speed)
  const activeSeconds = Math.min(elapsedWallSeconds, deltaMedia / safeRate + 0.5);

  return {
    valid: true,
    range: { start: Number(start.toFixed(3)), end: Number(end.toFixed(3)) },
    activeSeconds: Number(Math.max(0, activeSeconds).toFixed(3)),
  };
}

/**
 * Merges overlapping or adjacent [start, end] ranges into minimal sorted disjoint ranges.
 */
export function mergeRanges(ranges: readonly TimeRange[], epsilon = 0.05): TimeRange[] {
  const clean = ranges
    .filter((r) => Number.isFinite(r.start) && Number.isFinite(r.end) && r.end > r.start)
    .map((r) => ({ start: Math.max(0, r.start), end: r.end }))
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: TimeRange[] = [];
  for (const r of clean) {
    const last = merged[merged.length - 1];
    if (!last || r.start > last.end + epsilon) {
      merged.push({ ...r });
    } else {
      last.end = Math.max(last.end, r.end);
    }
  }
  return merged;
}

export function sumCoveredSeconds(ranges: readonly TimeRange[], durationSeconds: number): number {
  if (durationSeconds <= 0) return 0;
  const clamped = ranges.map((r) => ({
    start: Math.max(0, Math.min(durationSeconds, r.start)),
    end: Math.max(0, Math.min(durationSeconds, r.end)),
  }));
  const merged = mergeRanges(clamped);
  const total = merged.reduce((acc, r) => acc + Math.max(0, r.end - r.start), 0);
  return Math.min(durationSeconds, total);
}

/**
 * Computes normalized coverage fraction for a lesson, handling optional equivalent tracks.
 * Per spec: "For equivalents use maximum normalized coverage, never sum both."
 */
export function computeLessonCoverage(params: {
  primaryCoveredSeconds: number;
  primaryDurationSeconds: number;
  equivalentCoveredSeconds?: number;
  equivalentDurationSeconds?: number;
}): number {
  const primary =
    params.primaryDurationSeconds > 0
      ? Math.max(0, Math.min(1, params.primaryCoveredSeconds / params.primaryDurationSeconds))
      : 0;
  const eq =
    params.equivalentDurationSeconds && params.equivalentDurationSeconds > 0
      ? Math.max(0, Math.min(1, (params.equivalentCoveredSeconds ?? 0) / params.equivalentDurationSeconds))
      : 0;
  return Math.max(primary, eq);
}

export function isEligibleForCompletion(coverageFraction: number, threshold = 0.9): boolean {
  return coverageFraction + 1e-9 >= threshold;
}

export interface RequiredLessonState {
  id: string;
  required: boolean;
  completed: boolean;
  /** Raw unique coverage fraction [0..1] */
  coverageFraction: number;
}

/**
 * Computes exact live course progress fraction averaged equally across required lessons.
 * - Completed lesson = 1
 * - Pending lesson = min(0.999, coverageFraction)
 * - Display is floored to 1 decimal (so 10 completed + 0.5 of 11 among 20 = 52.5%)
 */
export function computeCourseProgress(lessons: readonly RequiredLessonState[]): {
  requiredCount: number;
  completedCount: number;
  fraction: number;
  percentDisplay: string;
  canCompleteCourse: boolean;
} {
  const required = lessons.filter((l) => l.required);
  if (required.length === 0) {
    return {
      requiredCount: 0,
      completedCount: 0,
      fraction: 0,
      percentDisplay: "0.0%",
      canCompleteCourse: false,
    };
  }
  let completedCount = 0;
  let sum = 0;
  for (const lesson of required) {
    if (lesson.completed) {
      completedCount++;
      sum += 1;
    } else {
      sum += Math.max(0, Math.min(0.999, lesson.coverageFraction));
    }
  }
  const fraction = sum / required.length;
  const canCompleteCourse = completedCount === required.length;
  const pct = canCompleteCourse ? 100 : Math.floor(fraction * 1000 + 1e-9) / 10;

  return {
    requiredCount: required.length,
    completedCount,
    fraction: canCompleteCourse ? 1 : fraction,
    percentDisplay: `${pct.toFixed(1)}%`,
    canCompleteCourse,
  };
}

export interface ActivityDayRecord {
  /** YYYY-MM-DD in Asia/Kolkata (IST) */
  dayKey: string;
  lessonsCompleted: number;
  assessmentsPassed: number;
  observedSeconds: number;
  coursesAccessed: string[];
}

export function getActivityLevel(count: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  if (count <= 8) return 4;
  return 5;
}

function parseDayKeyUTC(dayKey: string): Date {
  const [y, m, d] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

function addDaysKey(dayKey: string, delta: number): string {
  const dt = parseDayKeyUTC(dayKey);
  dt.setUTCDate(dt.getUTCDate() + delta);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calculates current streak and best streak in IST.
 * Rules per §08:
 * - Only first lesson completion & first assessment pass per course version qualify (count > 0).
 * - Yesterday's streak stays alive until today ends in IST.
 * - One fully missed day breaks the current streak.
 */
export function computeStreaks(
  days: readonly ActivityDayRecord[],
  now: Date = new Date()
): {
  currentStreak: number;
  bestStreak: number;
  activeDays: number;
  totalCompletedLessons: number;
  totalPasses: number;
  totalObservedSeconds: number;
} {
  const qualified = new Set<string>();
  let totalCompletedLessons = 0;
  let totalPasses = 0;
  let totalObservedSeconds = 0;

  for (const day of days) {
    const score = day.lessonsCompleted + day.assessmentsPassed;
    totalCompletedLessons += day.lessonsCompleted;
    totalPasses += day.assessmentsPassed;
    totalObservedSeconds += day.observedSeconds;
    if (score > 0) qualified.add(day.dayKey);
  }

  const sorted = Array.from(qualified).sort();
  let bestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of sorted) {
    if (prev && addDaysKey(prev, 1) === key) {
      run++;
    } else {
      run = 1;
    }
    if (run > bestStreak) bestStreak = run;
    prev = key;
  }

  const todayKey = toISTDayKey(now);
  const yesterdayKey = addDaysKey(todayKey, -1);
  let cursor = qualified.has(todayKey) ? todayKey : qualified.has(yesterdayKey) ? yesterdayKey : null;
  let currentStreak = 0;
  while (cursor && qualified.has(cursor)) {
    currentStreak++;
    cursor = addDaysKey(cursor, -1);
  }

  return {
    currentStreak,
    bestStreak,
    activeDays: qualified.size,
    totalCompletedLessons,
    totalPasses,
    totalObservedSeconds,
  };
}
