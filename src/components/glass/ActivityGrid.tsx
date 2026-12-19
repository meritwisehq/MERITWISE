"use client";

import React, { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { type ActivityDayRecord, computeStreaks, getActivityLevel } from "@/lib/domain/progress";
import { formatDuration, toISTDayKey } from "@/lib/format";

interface ActivityGridProps {
  records: readonly ActivityDayRecord[];
  year?: number;
  className?: string;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

const LEVEL_VAR = [
  "var(--mw-streak-0)",
  "var(--mw-streak-1)",
  "var(--mw-streak-2)",
  "var(--mw-streak-3)",
  "var(--mw-streak-4)",
  "var(--mw-streak-5)",
] as const;

interface GridCell {
  dayKey: string;
  date: Date;
  level: 0 | 1 | 2 | 3 | 4 | 5;
  isFuture: boolean;
  isToday: boolean;
  record?: ActivityDayRecord;
}

/**
 * GitHub-style Golden Streak Activity Calendar (§08).
 * - 7 rows (Sun–Sat), 52–54 columns as calendar boundaries require
 * - Exact light/dark golden palettes mapped to CSS custom properties
 * - Asia/Kolkata (IST) day grouping, today outline, blank future days
 * - Accessible tooltip on hover/focus/tap and screen-reader summary
 */
export function ActivityGrid({ records, year, className }: ActivityGridProps) {
  const [selected, setSelected] = useState<GridCell | null>(null);
  const todayKey = useMemo(() => toISTDayKey(new Date()), []);
  const stats = useMemo(() => computeStreaks(records), [records]);

  const { weeks, monthLabels } = useMemo(() => {
    const byKey = new Map<string, ActivityDayRecord>();
    for (const r of records) byKey.set(r.dayKey, r);

    const endDate = year ? new Date(Date.UTC(year, 11, 31)) : new Date();
    const startDate = year
      ? new Date(Date.UTC(year, 0, 1))
      : new Date(endDate.getTime() - 364 * 86_400_000);

    // Align start backward to Sunday
    const alignedStart = new Date(startDate);
    alignedStart.setUTCDate(alignedStart.getUTCDate() - alignedStart.getUTCDay());

    const cols: GridCell[][] = [];
    const labels: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    const cursor = new Date(alignedStart);

    for (let col = 0; col < 54; col++) {
      const week: GridCell[] = [];
      for (let row = 0; row < 7; row++) {
        const key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, "0")}-${String(cursor.getUTCDate()).padStart(2, "0")}`;
        const isFuture = key > todayKey;
        const rec = byKey.get(key);
        const count = rec ? rec.lessonsCompleted + rec.assessmentsPassed : 0;
        if (row === 0 && cursor.getUTCMonth() !== lastMonth && cursor >= startDate) {
          labels.push({ col, label: MONTHS[cursor.getUTCMonth()] ?? "" });
          lastMonth = cursor.getUTCMonth();
        }
        week.push({
          dayKey: key,
          date: new Date(cursor),
          level: isFuture ? 0 : getActivityLevel(count),
          isFuture,
          isToday: key === todayKey,
          record: rec,
        });
        cursor.setUTCDate(cursor.getUTCDate() + 1);
      }
      cols.push(week);
      if (cursor > endDate && cols.length >= 52) break;
    }

    return { weeks: cols, monthLabels: labels };
  }, [records, year, todayKey]);

  return (
    <div className={cn("mw-surface rounded-[22px] p-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">
            Learning activity (IST)
          </h3>
          <p className="text-[13px] text-[var(--mw-ink-muted)] mt-0.5 tabular">
            {stats.currentStreak} day current streak · {stats.bestStreak} day best ·{" "}
            {stats.activeDays} active days · {stats.totalCompletedLessons} completed lessons
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--mw-ink-subtle)]" aria-hidden="true">
          <span>Less</span>
          {LEVEL_VAR.map((c, idx) => (
            <span
              key={idx}
              className="w-[11px] h-[11px] rounded-[2px]"
              style={{ backgroundColor: c }}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div
        className="overflow-x-auto pb-2"
        tabIndex={0}
        role="region"
        aria-label="Scrollable golden activity heatmap calendar"
      >
        <div className="inline-block min-w-max">
          {/* Month labels */}
          <div className="flex ml-8 mb-1 h-4 relative text-[11px] text-[var(--mw-ink-subtle)]">
            {monthLabels.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                style={{ position: "absolute", left: `${m.col * 14}px` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            {/* Weekday labels */}
            <div className="flex flex-col gap-[3px] text-[10px] text-[var(--mw-ink-subtle)] w-6 leading-[11px]">
              {WEEKDAYS.map((day, i) => (
                <span key={day} className="h-[11px]">
                  {i === 1 || i === 3 || i === 5 ? day : ""}
                </span>
              ))}
            </div>

            {/* Weeks grid */}
            <div className="flex gap-[3px]" role="grid" aria-label="Daily learning completions">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px]" role="row">
                  {week.map((cell) => {
                    const count = cell.record
                      ? cell.record.lessonsCompleted + cell.record.assessmentsPassed
                      : 0;
                    const ariaText = cell.isFuture
                      ? `${cell.dayKey}: future date`
                      : `${cell.dayKey}: ${count} qualifying event${count === 1 ? "" : "s"}`;
                    return (
                      <button
                        key={cell.dayKey}
                        type="button"
                        role="gridcell"
                        aria-label={ariaText}
                        onMouseEnter={() => !cell.isFuture && setSelected(cell)}
                        onFocus={() => !cell.isFuture && setSelected(cell)}
                        onClick={() => !cell.isFuture && setSelected(cell)}
                        disabled={cell.isFuture}
                        className={cn(
                          "w-[11px] h-[11px] rounded-[2px] transition-transform focus-visible:scale-125 focus-visible:z-10",
                          cell.isFuture && "opacity-25 cursor-default",
                          cell.isToday && "ring-1 ring-[var(--mw-ink)] ring-offset-1 ring-offset-[var(--mw-surface)]"
                        )}
                        style={{ backgroundColor: LEVEL_VAR[cell.level] }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive detail bar (accessible hover/focus/tap equivalent) */}
      <div
        aria-live="polite"
        className="mt-3 pt-3 border-t border-[var(--mw-border)] text-[12px] text-[var(--mw-ink-muted)] flex flex-wrap items-center justify-between gap-2 min-h-[28px]"
      >
        {selected ? (
          <>
            <span>
              <strong className="text-[var(--mw-ink)] tabular">{selected.dayKey} (IST)</strong> —{" "}
              {selected.record?.lessonsCompleted ?? 0} lessons completed,{" "}
              {selected.record?.assessmentsPassed ?? 0} assessment passes,{" "}
              {formatDuration(selected.record?.observedSeconds ?? 0)} observed learning
            </span>
            {selected.record && selected.record.coursesAccessed.length > 0 && (
              <span className="text-[var(--mw-ink-subtle)]">
                Courses: {selected.record.coursesAccessed.join(", ")}
              </span>
            )}
          </>
        ) : (
          <span>
            Select or focus any day to inspect lessons, passes, and observed time. Only first
            lesson completions and first passes per course version count toward your streak.
          </span>
        )}
      </div>
    </div>
  );
}
