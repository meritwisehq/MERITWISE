import { describe, expect, it } from "vitest";
import {
  computeCourseProgress,
  computeLessonCoverage,
  computeStreaks,
  isEligibleForCompletion,
  mergeRanges,
  sumCoveredSeconds,
  validatePlaybackSample,
} from "@/lib/domain/progress";
import { formatProgressPercent, toISTDayKey } from "@/lib/format";

describe("Live progress validation & interval merging (§08)", () => {
  it("rejects forward seek from 5s to 95s in 1.1s elapsed wall time", () => {
    const res = validatePlaybackSample({
      prevPosition: 5,
      nextPosition: 95,
      elapsedWallSeconds: 1.1,
      playbackRate: 1,
      durationSeconds: 100,
    });
    expect(res.valid).toBe(false);
    expect(res.reason).toBe("implausible_jump_or_seek");
  });

  it("accepts 2x playback coverage without doubling active wall-clock study time", () => {
    const res = validatePlaybackSample({
      prevPosition: 10,
      nextPosition: 20,
      elapsedWallSeconds: 5,
      playbackRate: 2,
      durationSeconds: 120,
    });
    expect(res.valid).toBe(true);
    expect(res.range).toEqual({ start: 10, end: 20 });
    expect(res.activeSeconds).toBeLessThanOrEqual(5);
  });

  it("merges disjoint and overlapping ranges across devices without double counting replay", () => {
    const merged = mergeRanges([
      { start: 0, end: 30 },
      { start: 20, end: 45 },
      { start: 60, end: 90 },
      { start: 0, end: 15 },
    ]);
    expect(merged).toEqual([
      { start: 0, end: 45 },
      { start: 60, end: 90 },
    ]);
    expect(sumCoveredSeconds(merged, 100)).toBe(75);
  });

  it("enforces 89.9% vs 90% completion threshold strictly", () => {
    expect(isEligibleForCompletion(0.899, 0.9)).toBe(false);
    expect(isEligibleForCompletion(0.9, 0.9)).toBe(true);
  });

  it("computes exact 52.5% for 10 completed + half of lesson 11 among 20 required lessons", () => {
    const lessons = Array.from({ length: 20 }, (_, i) => ({
      id: `l-${i + 1}`,
      required: true,
      completed: i < 10,
      coverageFraction: i === 10 ? 0.5 : 0,
    }));
    const res = computeCourseProgress(lessons);
    expect(res.completedCount).toBe(10);
    expect(res.percentDisplay).toBe("52.5%");
    expect(res.canCompleteCourse).toBe(false);
  });

  it("never rounds a pending course up to 100.0%", () => {
    expect(formatProgressPercent(0.9999)).toBe("99.9%");
    const res = computeCourseProgress([
      { id: "1", required: true, completed: false, coverageFraction: 0.9999 },
    ]);
    expect(res.percentDisplay).toBe("99.9%");
    expect(res.canCompleteCourse).toBe(false);
  });

  it("uses maximum normalized coverage for equivalent tracks (never sums)", () => {
    const cov = computeLessonCoverage({
      primaryCoveredSeconds: 60,
      primaryDurationSeconds: 100,
      equivalentCoveredSeconds: 80,
      equivalentDurationSeconds: 100,
    });
    expect(cov).toBe(0.8);
  });
});

describe("Golden calendar IST boundaries & streaks (§08)", () => {
  it("groups UTC 18:30 as next day midnight in Asia/Kolkata (IST)", () => {
    expect(toISTDayKey("2026-12-31T18:29:59Z")).toBe("2026-12-31");
    expect(toISTDayKey("2026-12-31T18:30:00Z")).toBe("2027-01-01");
  });

  it("handles leap day 2028-02-29 and keeps yesterday's streak alive", () => {
    const days = [
      { dayKey: "2028-02-28", lessonsCompleted: 1, assessmentsPassed: 0, observedSeconds: 300, coursesAccessed: ["c1"] },
      { dayKey: "2028-02-29", lessonsCompleted: 2, assessmentsPassed: 0, observedSeconds: 600, coursesAccessed: ["c1"] },
    ];
    // On 2028-03-01 IST (before day ends), streak from Feb 28–29 stays alive = 2
    const alive = computeStreaks(days, new Date("2028-03-01T06:00:00Z"));
    expect(alive.currentStreak).toBe(2);
    expect(alive.bestStreak).toBe(2);

    // After one fully missed day (2028-03-02 IST), current streak resets to 0
    const broken = computeStreaks(days, new Date("2028-03-02T06:00:00Z"));
    expect(broken.currentStreak).toBe(0);
    expect(broken.bestStreak).toBe(2);
  });
});
