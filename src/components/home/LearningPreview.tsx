"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, FileText, Presentation, Check, Volume2, RotateCcw, RotateCw } from "lucide-react";
import { SquashToggle } from "@/components/glass/SquashToggle";
import { GoldAccent } from "@/components/brand/GoldAccent";

type ModeId = "video" | "audio" | "notes" | "slides";

const MODES: { id: ModeId; label: string }[] = [
  { id: "video", label: "Video" },
  { id: "audio", label: "Audio" },
  { id: "notes", label: "PDF notes" },
  { id: "slides", label: "Slides" },
];

const OUTLINE_LESSONS: Array<{
  title: string;
  meta: string;
  mode: ModeId;
  done: boolean;
}> = [
  { title: "Focus order & landmarks", meta: "7 min · Video", mode: "video", done: true },
  { title: "Review by ear", meta: "5 min · Audio", mode: "audio", done: true },
  { title: "Accessible labels & errors", meta: "8 min · PDF notes", mode: "notes", done: true },
  { title: "Visual hierarchy & contrast", meta: "6 min · Slides", mode: "slides", done: false },
];

// Deterministic visual pattern for learning-rhythm preview (labelled illustrative preview)
const HEATMAP_PATTERN = [
  0, 1, 2, 1, 0, 3, 4,
  2, 3, 4, 2, 1, 0, 2,
  1, 0, 2, 3, 5, 4, 2,
  0, 2, 3, 4, 3, 1, 0,
  1, 2, 4, 5, 4, 3, 2,
  2, 1, 0, 2, 3, 4, 3,
  3, 4, 5, 3, 2, 1, 2,
  0, 1, 2, 3, 4, 4, 5,
];

const WAVE_BARS = [
  24, 42, 36, 58, 72, 48, 66, 84, 52, 38, 62, 78, 92, 64, 46, 70, 56, 40, 74, 86, 60, 44, 68, 50,
  34, 56, 78, 62, 48, 30, 44, 60, 52, 36, 26, 40,
];

function streakColor(level: number): string {
  switch (level) {
    case 1:
      return "var(--mw-streak-1)";
    case 2:
      return "var(--mw-streak-2)";
    case 3:
      return "var(--mw-streak-3)";
    case 4:
      return "var(--mw-streak-4)";
    case 5:
      return "var(--mw-streak-5)";
    default:
      return "var(--mw-streak-0)";
  }
}

export function LearningPreview() {
  const [mode, setMode] = useState<ModeId>("video");
  const [playingAudio, setPlayingAudio] = useState(false);

  const completedCount = OUTLINE_LESSONS.filter((l) => l.done).length;
  const progressPercent = Math.round((completedCount / OUTLINE_LESSONS.length) * 100);

  return (
    <section
      className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28 border-t border-[var(--mw-border)]"
      aria-labelledby="learning-experience-heading"
    >
      {/* Editorial Section Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-10 sm:mb-14">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            Connected workspace
          </p>
          <h2
            id="learning-experience-heading"
            className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(38px, 4.6vw, 64px)" }}
          >
            Learning, in your <em className="italic">rhythm</em>
            <GoldAccent variant="punctuation" className="text-[var(--mw-gold)]" />
          </h2>
        </div>
        <div className="lg:col-span-5 lg:justify-self-end">
          <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[440px]">
            Watch, listen and read in one calm, focused workspace—and pick up right where you left
            off on any device.
          </p>
        </div>
      </div>

      {/* Elevated Studio Preview Shell */}
      <div className="rounded-[28px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden shadow-[0_30px_70px_-32px_rgba(17,16,14,0.16)] dark:shadow-[0_32px_72px_-28px_rgba(0,0,0,0.82)]">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/60">
          <SquashToggle
            role="tablist"
            layoutId="mw-preview-squash-tab"
            ariaLabel="Lesson format preview"
            value={mode}
            onChange={setMode}
            options={MODES.map((m) => ({ value: m.id, label: m.label }))}
          />

          <div className="flex items-center gap-3.5 shrink-0">
            <span className="text-[12.5px] font-medium text-[var(--mw-ink-muted)] tabular">
              {completedCount} of {OUTLINE_LESSONS.length} complete
            </span>
            <div className="w-28 sm:w-32 h-[6px] rounded-full bg-[var(--mw-border)] overflow-hidden">
              <motion.div
                className="h-full mw-gold-fill rounded-full"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="text-[12.5px] font-semibold text-[var(--mw-ink)] tabular">
              {progressPercent}%
            </span>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Active Format Stage */}
          <div className="lg:col-span-8 p-6 sm:p-8 lg:p-10 min-h-[380px] flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[var(--mw-border)] bg-[var(--mw-bg)]/30">
            <AnimatePresence mode="wait">
              {mode === "video" && (
                <motion.div
                  key="video"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <div
                    className="relative aspect-[16/9] w-full rounded-[20px] overflow-hidden flex flex-col justify-between p-5 sm:p-7 border border-white/10 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.45)]"
                    style={{
                      background:
                        "radial-gradient(65% 65% at 50% 35%, #242320 0%, #121210 62%, #0B0B0A 100%)",
                    }}
                  >
                    {/* Top overlay pills */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="px-3 py-1 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 text-[12px] font-medium text-white/85">
                        Module 02 · Focus order &amp; landmarks
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 text-[11px] font-medium tabular text-[#E6C987]">
                        1080p HD
                      </span>
                    </div>

                    {/* Center glass play control */}
                    <div className="flex items-center justify-center">
                      <span className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-white/95 text-[#111110] flex items-center justify-center shadow-[0_14px_36px_-8px_rgba(0,0,0,0.6),0_0_0_8px_rgba(255,255,255,0.08)]">
                        <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
                      </span>
                    </div>

                    {/* Bottom frosted timeline */}
                    <div className="space-y-3 rounded-[14px] bg-black/35 backdrop-blur-md border border-white/10 px-4 py-3">
                      <div className="relative h-[3px] w-full rounded-full bg-white/18 overflow-hidden">
                        <div className="h-full w-[58%] mw-gold-fill rounded-full" />
                      </div>
                      <div className="flex items-center justify-between text-[12px] text-white/80">
                        <span className="font-medium text-white">Structured video lecture</span>
                        <span className="tabular text-white/65">04:12 / 07:15 · Preview</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {mode === "audio" && (
                <motion.div
                  key="audio"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9 space-y-9"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[12px] font-medium uppercase tracking-[0.14em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        <Volume2 className="w-3.5 h-3.5" />
                        Audio lesson
                      </span>
                      <h3 className="font-editorial text-[30px] sm:text-[36px] leading-[1.08] text-[var(--mw-ink)]">
                        Review by ear
                      </h3>
                      <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[440px]">
                        Listen to how screen readers announce navigation landmarks, form errors, and
                        live state updates while commuting.
                      </p>
                    </div>
                  </div>

                  {/* Clean waveform bar visualizer */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-[3px] sm:gap-1 h-[76px]">
                      {WAVE_BARS.map((h, i) => {
                        const active = i < (playingAudio ? 22 : 16);
                        return (
                          <span
                            key={i}
                            className="flex-1 rounded-full transition-colors duration-300"
                            style={{
                              height: `${h}%`,
                              backgroundColor: active ? "var(--mw-gold)" : "var(--mw-border-strong)",
                            }}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[12.5px] tabular text-[var(--mw-ink-subtle)]">
                        {playingAudio ? "02:34" : "02:11"} / 05:00
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-[var(--mw-ink-subtle)]" aria-hidden="true">
                          <RotateCcw className="w-4 h-4" />
                        </span>
                        <button
                          type="button"
                          onClick={() => setPlayingAudio((p) => !p)}
                          aria-label={playingAudio ? "Pause preview" : "Play preview"}
                          className="w-12 h-12 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] flex items-center justify-center shrink-0 transition-transform active:scale-95"
                        >
                          {playingAudio ? (
                            <Pause className="w-4 h-4" fill="currentColor" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                          )}
                        </button>
                        <span className="text-[var(--mw-ink-subtle)]" aria-hidden="true">
                          <RotateCw className="w-4 h-4" />
                        </span>
                      </div>
                      <span className="text-[12.5px] tabular font-medium text-[var(--mw-ink)]">
                        1.0×
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {mode === "notes" && (
                <motion.div
                  key="notes"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-10 space-y-5"
                >
                  <div className="flex items-center justify-between gap-3 text-[12px] text-[var(--mw-ink-subtle)] pb-4 border-b border-[var(--mw-border)]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] uppercase tracking-[0.14em]">
                      <FileText className="w-3.5 h-3.5" />
                      PDF study notes
                    </span>
                    <span className="tabular">Page 04 / 18</span>
                  </div>
                  <h3 className="font-editorial text-[30px] sm:text-[34px] leading-[1.1] text-[var(--mw-ink)]">
                    Natural DOM focus order
                  </h3>
                  <p className="text-[15.5px] leading-[1.72] text-[var(--mw-ink-muted)] max-w-[60ch]">
                    Interactive elements should receive focus in the sequence they appear visually.
                    Reserve <code className="font-mono text-[13.5px] px-1.5 py-0.5 rounded bg-[var(--mw-bg-alt)] text-[var(--mw-ink)]">tabindex=&quot;-1&quot;</code>{" "}
                    solely for programmatic focus restoration inside dialogs and skip links, and
                    ensure every focus ring maintains clear visual contrast across light and dark
                    themes.
                  </p>
                  <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-[var(--mw-ink-subtle)]">
                    <span>Reference PDF included</span>
                    <span>Comfortable reading measure</span>
                    <span>Illustrative preview</span>
                  </div>
                </motion.div>
              )}

              {mode === "slides" && (
                <motion.div
                  key="slides"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4 w-full"
                >
                  <div className="flex items-center justify-between text-[12.5px] text-[var(--mw-ink-subtle)] px-1">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] uppercase tracking-[0.14em]">
                      <Presentation className="w-3.5 h-3.5" />
                      Presentation slides
                    </span>
                    <span className="tabular">Slide 08 / 24</span>
                  </div>
                  <div className="aspect-[16/9] rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 sm:p-12 flex flex-col justify-between shadow-[0_18px_40px_-24px_rgba(17,16,14,0.12)]">
                    <span className="text-[12px] font-medium uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      Module 02 · Visual Hierarchy
                    </span>
                    <p
                      className="font-editorial font-normal leading-[1.08] tracking-[-0.02em] text-[var(--mw-ink)] max-w-[460px]"
                      style={{ fontSize: "clamp(26px, 3vw, 42px)" }}
                    >
                      Restraint in typography creates calm comprehension
                      <GoldAccent variant="punctuation" className="text-[var(--mw-gold)]" />
                    </p>
                    <div className="flex items-center justify-between text-[12px] text-[var(--mw-ink-subtle)] pt-4 border-t border-[var(--mw-border)]">
                      <span className="tracking-[0.18em] font-semibold text-[var(--mw-ink)]">
                        MERITWISE
                      </span>
                      <span className="tabular">08 / 24</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Calm Curriculum & Golden Consistency Column */}
          <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-8 bg-[var(--mw-surface)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[13px] font-semibold tracking-[0.02em] text-[var(--mw-ink)]">
                  Course outline
                </h3>
                <span className="text-[11.5px] text-[var(--mw-ink-subtle)]">Interactive</span>
              </div>
              <ul className="space-y-1.5">
                {OUTLINE_LESSONS.map((lesson) => {
                  const isActive = mode === lesson.mode;
                  return (
                    <li key={lesson.title}>
                      <button
                        type="button"
                        onClick={() => setMode(lesson.mode)}
                        className={`w-full text-left px-3.5 py-3 rounded-[14px] flex items-center justify-between gap-3 transition-colors ${
                          isActive
                            ? "bg-[var(--mw-bg-alt)] border border-[var(--mw-border)]"
                            : "border border-transparent hover:bg-[var(--mw-bg-alt)]/60"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium text-[var(--mw-ink)] truncate">
                            {lesson.title}
                          </p>
                          <p className="text-[12.5px] text-[var(--mw-ink-subtle)] mt-0.5">
                            {lesson.meta}
                          </p>
                        </div>
                        {lesson.done ? (
                          <span
                            className="w-5 h-5 rounded-full bg-[var(--mw-gold)] text-white flex items-center justify-center shrink-0"
                            aria-label="Completed"
                          >
                            <Check className="w-3 h-3" strokeWidth={2.5} />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border border-[var(--mw-border-strong)] shrink-0" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Golden Learning Consistency Heatmap */}
            <div className="pt-5 border-t border-[var(--mw-border)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[var(--mw-ink)]">
                  Learning consistency
                </span>
                <span className="text-[11.5px] text-[var(--mw-ink-subtle)]">Illustrative preview</span>
              </div>
              <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[5px]" aria-hidden="true">
                {HEATMAP_PATTERN.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="aspect-square rounded-[4px]"
                    style={{ backgroundColor: streakColor(lvl) }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-end gap-1.5 text-[11px] text-[var(--mw-ink-subtle)]">
                <span>Less</span>
                {[0, 1, 2, 3, 4, 5].map((lvl) => (
                  <span
                    key={lvl}
                    className="w-2.5 h-2.5 rounded-[2px]"
                    style={{ backgroundColor: streakColor(lvl) }}
                    aria-hidden="true"
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
