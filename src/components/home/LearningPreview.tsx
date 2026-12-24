"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, FileText, Presentation, PenLine, Check, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ModeId = "video" | "audio" | "notes" | "slides" | "journal";

const MODES: { id: ModeId; label: string }[] = [
  { id: "video", label: "Video" },
  { id: "audio", label: "Audio" },
  { id: "notes", label: "PDF notes" },
  { id: "slides", label: "Slides" },
  { id: "journal", label: "Personal notes" },
];

// Deterministic visual pattern for learning-rhythm preview (labelled illustrative interface preview)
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

  return (
    <section
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)]"
      aria-labelledby="learning-experience-heading"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 sm:mb-16">
        <div className="lg:col-span-7">
          <h2
            id="learning-experience-heading"
            className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(36px, 5vw, 68px)" }}
          >
            Designed for quiet focus.
          </h2>
        </div>
        <div className="lg:col-span-5">
          <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[460px]">
            Switch effortlessly between video lessons, audio briefings, readable PDF notes, slides,
            and your personal notebook without losing progress.
          </p>
        </div>
      </div>

      {/* Interactive surface preview */}
      <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden shadow-[0_24px_60px_-32px_rgba(17,17,17,0.12)] dark:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.65)]">
        {/* Top Liquid Glass-inspired mode switcher strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/60">
          <div
            role="tablist"
            aria-label="Lesson format preview"
            className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1"
          >
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "relative px-3.5 py-2 min-h-[38px] rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0",
                    active
                      ? "text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="mw-preview-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[var(--mw-surface)] border border-[var(--mw-border-strong)] -z-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[12.5px] text-[var(--mw-ink-subtle)] tabular">3 of 4 complete</span>
            <div className="w-28 h-[5px] rounded-full bg-[var(--mw-border)] overflow-hidden">
              <motion.div
                className="h-full mw-gold-fill rounded-full"
                initial={false}
                animate={{
                  width:
                    mode === "video"
                      ? "54%"
                      : mode === "audio"
                        ? "66%"
                        : mode === "notes"
                          ? "78%"
                          : mode === "slides"
                            ? "86%"
                            : "94%",
                }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        </div>

        {/* Workspace body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Active format stage */}
          <div className="lg:col-span-8 p-6 sm:p-9 lg:p-11 min-h-[340px] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[var(--mw-border)]">
            <AnimatePresence mode="wait">
              {mode === "video" && (
                <motion.div
                  key="video"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="flex flex-col h-full justify-between gap-8"
                >
                  <div className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-[#111111] flex flex-col justify-between p-6 sm:p-8">
                    <div className="flex items-center justify-between text-white/70 text-[12.5px]">
                      <span>Lecture workspace</span>
                      <span className="tabular">HD stream</span>
                    </div>
                    <div className="flex items-center justify-center">
                      <span className="w-14 h-14 rounded-full bg-white/95 text-[#111111] flex items-center justify-center">
                        <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="h-[3px] w-full rounded-full bg-white/20 overflow-hidden">
                        <div className="h-full w-[58%] mw-gold-fill rounded-full" />
                      </div>
                      <div className="flex items-center justify-between text-white text-[13px]">
                        <span className="font-medium">Structured video lesson player</span>
                        <span className="tabular text-white/75">Illustrative preview</span>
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
                  transition={{ duration: 0.28 }}
                  className="flex flex-col justify-between h-full py-4 gap-10"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--mw-ink-subtle)]">
                        <Volume2 className="w-3.5 h-3.5" />
                        Audio lesson briefing
                      </span>
                      <h3 className="mt-2 text-[26px] sm:text-[30px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                        Review by ear
                      </h3>
                      <p className="mt-1.5 text-[15px] text-[var(--mw-ink-muted)] max-w-[460px]">
                        Listen to how screen readers announce navigation landmarks, form errors, and
                        live state changes.
                      </p>
                    </div>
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
                  </div>

                  {/* Clean waveform bar visualizer */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-[3px] sm:gap-1 h-[76px]">
                      {WAVE_BARS.map((h, i) => {
                        const active = i < (playingAudio ? 22 : 16);
                        return (
                          <span
                            key={i}
                            className={cn(
                              "flex-1 rounded-full transition-colors duration-300",
                              playingAudio && active && "mw-wave-playing"
                            )}
                            style={{
                              height: `${h}%`,
                              animationDelay: playingAudio ? `${(i % 7) * 90}ms` : undefined,
                              backgroundColor: active ? "var(--mw-gold)" : "var(--mw-border-strong)",
                            }}
                          />
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-[12.5px] text-[var(--mw-ink-subtle)] tabular">
                      <span>{playingAudio ? "02:34" : "02:11"}</span>
                      <span>1.0× speed</span>
                      <span>05:00</span>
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
                  transition={{ duration: 0.28 }}
                  className="max-w-[600px] space-y-5"
                >
                  <div className="flex items-center gap-2 text-[12.5px] text-[var(--mw-ink-subtle)]">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Reading notes · Accessible Web Interfaces</span>
                  </div>
                  <h3 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                    Natural DOM focus order
                  </h3>
                  <p className="text-[16px] leading-[1.7] text-[var(--mw-ink-muted)]">
                    Interactive elements should receive focus in the sequence they appear visually.
                    Reserve <code className="font-mono text-[14px] text-[var(--mw-ink)]">tabindex=&quot;-1&quot;</code>{" "}
                    solely for programmatic focus restoration inside dialogs and skip links, and
                    ensure every focus ring maintains clear visual contrast across light and dark
                    themes.
                  </p>
                  <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap gap-6 text-[13.5px] text-[var(--mw-ink-subtle)]">
                    <span>Downloadable reference PDF</span>
                    <span>Readable measure (65–72ch)</span>
                  </div>
                </motion.div>
              )}

              {mode === "slides" && (
                <motion.div
                  key="slides"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between text-[12.5px] text-[var(--mw-ink-subtle)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Presentation className="w-3.5 h-3.5" />
                      Presentation deck
                    </span>
                    <span className="tabular">Slide 08 / 24</span>
                  </div>
                  <div className="aspect-[16/9] rounded-[16px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-8 sm:p-12 flex flex-col justify-between">
                    <span className="text-[12px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] font-medium">
                      Module 02 · Visual Hierarchy
                    </span>
                    <p
                      className="font-medium tracking-[-0.035em] leading-[1.08] text-[var(--mw-ink)] max-w-[460px]"
                      style={{ fontSize: "clamp(22px, 2.8vw, 36px)" }}
                    >
                      Restraint in typography creates calm comprehension.
                    </p>
                    <span className="text-[12.5px] text-[var(--mw-ink-subtle)]">MERITWISE</span>
                  </div>
                </motion.div>
              )}

              {mode === "journal" && (
                <motion.div
                  key="journal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  className="max-w-[560px] space-y-4"
                >
                  <div className="flex items-center gap-2 text-[12.5px] text-[var(--mw-ink-subtle)]">
                    <PenLine className="w-3.5 h-3.5" />
                    <span>Personal study notes</span>
                  </div>
                  <div className="rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-bg)] p-5 space-y-3 text-[15px] leading-[1.65] text-[var(--mw-ink)]">
                    <p>
                      Key takeaway: Pair every form control with a visible label and connect inline
                      validation messages programmatically via <code className="font-mono text-[13.5px]">aria-describedby</code>.
                    </p>
                    <p className="text-[var(--mw-ink-subtle)] text-[13px]">
                      Saved privately to your learning workspace at 02:14.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right calm curriculum & golden rhythm column */}
          <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between gap-8 bg-[var(--mw-bg)]/50">
            <div>
              <h3 className="text-[13px] font-semibold text-[var(--mw-ink)] mb-4">
                Course outline
              </h3>
              <ul className="divide-y divide-[var(--mw-border)]">
                {[
                  { title: "Focus order", meta: "7 min · Reading", done: true },
                  { title: "Review by ear", meta: "5 min · Audio", done: true },
                  { title: "Accessible labels & errors", meta: "8 min · Reading", done: true },
                  { title: "Color contrast & motion", meta: "6 min · Reading", done: false },
                ].map((lesson) => (
                  <li key={lesson.title} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-[var(--mw-ink)] truncate">
                        {lesson.title}
                      </p>
                      <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">{lesson.meta}</p>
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
                  </li>
                ))}
              </ul>
            </div>

            {/* Golden learning activity calendar */}
            <div className="pt-5 border-t border-[var(--mw-border)]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-medium text-[var(--mw-ink)]">
                  Learning consistency
                </span>
                <span className="text-[11.5px] text-[var(--mw-ink-subtle)]">Illustrative preview</span>
              </div>
              <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1.5" aria-hidden="true">
                {HEATMAP_PATTERN.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="aspect-square rounded-[3px]"
                    style={{ backgroundColor: streakColor(lvl) }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
