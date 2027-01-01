"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  FileText,
  Presentation,
  Check,
  Volume2,
  RotateCcw,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Flame,
  Maximize2,
  Subtitles,
} from "lucide-react";
import { SquashToggle } from "@/components/glass/SquashToggle";
import { GoldAccent } from "@/components/brand/GoldAccent";
import { cn } from "@/lib/utils";

type ModeId = "video" | "audio" | "notes" | "slides";

const MODES: { id: ModeId; label: string }[] = [
  { id: "video", label: "Video" },
  { id: "audio", label: "Audio" },
  { id: "notes", label: "PDF notes" },
  { id: "slides", label: "Slides" },
];

const INITIAL_LESSONS: Array<{
  id: ModeId;
  module: string;
  title: string;
  meta: string;
  done: boolean;
}> = [
  { id: "video", module: "01", title: "Focus order & landmarks", meta: "7 min · Video", done: true },
  { id: "audio", module: "02", title: "Review by ear", meta: "5 min · Audio", done: true },
  { id: "notes", module: "03", title: "Accessible labels & errors", meta: "8 min · PDF notes", done: true },
  { id: "slides", module: "04", title: "Visual hierarchy & contrast", meta: "6 min · Slides", done: false },
];

const SLIDE_DECK = [
  {
    kicker: "Module 04 · Slide 08",
    headline: "Restraint in typography creates calm comprehension",
    note: "Pair one expressive serif display face with a disciplined sans-serif reading grid.",
  },
  {
    kicker: "Module 04 · Slide 09",
    headline: "Contrast is measured by readability, not loudness",
    note: "Warm porcelain and soft obsidian preserve clarity across long study sessions.",
  },
  {
    kicker: "Module 04 · Slide 10",
    headline: "Hierarchy guides attention before colour ever speaks",
    note: "Use scale, negative tracking, and hairline rules to separate ideas effortlessly.",
  },
] as const;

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

const SPEEDS = [1, 1.25, 1.5, 2] as const;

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

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function LearningPreview() {
  const [mode, setMode] = useState<ModeId>("video");
  const [lessons, setLessons] = useState(INITIAL_LESSONS);

  // Video preview state
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoSec, setVideoSec] = useState(252); // 04:12 of 07:15
  const videoDuration = 435;
  const [videoSpeedIdx, setVideoSpeedIdx] = useState(0);

  // Audio preview state
  const [playingAudio, setPlayingAudio] = useState(false);
  const [audioSec, setAudioSec] = useState(131); // 02:11 of 05:00
  const audioDuration = 300;
  const [audioSpeedIdx, setAudioSpeedIdx] = useState(0);

  // Slides preview state
  const [slideIdx, setSlideIdx] = useState(0);

  const completedCount = lessons.filter((l) => l.done).length;
  const progressPercent = Math.round((completedCount / lessons.length) * 100);

  useEffect(() => {
    if (!videoPlaying || mode !== "video") return;
    const speed = SPEEDS[videoSpeedIdx] ?? 1;
    const timer = window.setInterval(() => {
      setVideoSec((prev) => (prev + speed >= videoDuration ? 0 : prev + speed));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [videoPlaying, mode, videoSpeedIdx]);

  useEffect(() => {
    if (!playingAudio || mode !== "audio") return;
    const speed = SPEEDS[audioSpeedIdx] ?? 1;
    const timer = window.setInterval(() => {
      setAudioSec((prev) => (prev + speed >= audioDuration ? 0 : prev + speed));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playingAudio, mode, audioSpeedIdx]);

  const toggleLessonDone = (id: ModeId) => {
    setLessons((prev) =>
      prev.map((l) => (l.id === id ? { ...l, done: !l.done } : l))
    );
  };

  const activeSlide = SLIDE_DECK[slideIdx] ?? SLIDE_DECK[0]!;
  const videoPct = (videoSec / videoDuration) * 100;
  const audioBarThreshold = Math.round((audioSec / audioDuration) * WAVE_BARS.length);

  return (
    <section
      className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 border-t border-[var(--mw-border)]"
      aria-labelledby="learning-experience-heading"
    >
      {/* Editorial Section Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-8 sm:mb-10">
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
      <div className="rounded-[28px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden ring-1 ring-inset ring-white/50 dark:ring-white/[0.06] shadow-[0_32px_80px_-34px_rgba(17,16,14,0.18)] dark:shadow-[0_34px_80px_-28px_rgba(0,0,0,0.85)]">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 sm:px-7 py-3.5 border-b border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/70 backdrop-blur-md">
          <SquashToggle
            role="tablist"
            layoutId="mw-preview-squash-tab"
            ariaLabel="Lesson format preview"
            value={mode}
            onChange={setMode}
            options={MODES.map((m) => ({ value: m.id, label: m.label }))}
          />

          <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
            <span className="text-[12.5px] font-medium text-[var(--mw-ink-muted)] tabular whitespace-nowrap">
              {completedCount} of {lessons.length} complete
            </span>
            <div className="flex-1 sm:flex-none sm:w-32 h-[6px] rounded-full bg-[var(--mw-border-strong)]/60 overflow-hidden">
              <motion.div
                className="h-full mw-gold-fill rounded-full"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <span className="text-[12.5px] font-semibold text-[var(--mw-ink)] tabular w-9 text-right shrink-0">
              {progressPercent}%
            </span>
          </div>
        </div>

        {/* Workspace Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Active Format Stage */}
          <div className="lg:col-span-8 p-4 sm:p-8 lg:p-9 min-h-0 sm:min-h-[380px] lg:min-h-[420px] flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[var(--mw-border)] bg-[radial-gradient(ellipse_at_top,rgba(232,213,163,0.14),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(189,153,83,0.08),transparent_65%)]">
            <AnimatePresence mode="wait">
              {mode === "video" && (
                <motion.div
                  key="video"
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <div
                    className="group relative min-h-[250px] sm:min-h-0 sm:aspect-[16/9] w-full rounded-[18px] sm:rounded-[20px] overflow-hidden flex flex-col justify-between gap-4 sm:gap-0 p-3.5 sm:p-6 border border-white/10 shadow-[0_28px_60px_-24px_rgba(0,0,0,0.55)] select-none"
                    style={{
                      background:
                        "radial-gradient(75% 70% at 62% 28%, rgba(189,153,83,0.18) 0%, rgba(28,26,22,0.92) 48%, #0B0B0A 100%)",
                    }}
                  >
                    {/* Subtle architectural grid lines inside video frame */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.07]"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
                        backgroundSize: "64px 64px",
                      }}
                    />

                    {/* Top overlay bar */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 text-[11px] sm:text-[12px] font-medium text-white/90 min-w-0 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#BD9953] shrink-0" />
                        <span className="truncate">Module 02 · Focus order &amp; landmarks</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white/[0.07] backdrop-blur-md border border-white/10 text-[11px] font-medium text-white/75 whitespace-nowrap">
                          Chapter 2 of 4
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 text-[10.5px] sm:text-[11px] font-semibold tabular text-[#E8D5A3] whitespace-nowrap">
                          1080p HD
                        </span>
                      </div>
                    </div>

                    {/* Center editorial title + tactile play control */}
                    <div className="relative z-10 flex flex-col items-center justify-center text-center gap-2.5 sm:gap-4 px-2">
                      <button
                        type="button"
                        onClick={() => setVideoPlaying((p) => !p)}
                        aria-label={videoPlaying ? "Pause video preview" : "Play video preview"}
                        className="w-12 h-12 sm:w-[74px] sm:h-[74px] rounded-full bg-white/95 text-[#111110] flex items-center justify-center shadow-[0_14px_34px_-8px_rgba(0,0,0,0.65),0_0_0_6px_rgba(255,255,255,0.08)] sm:shadow-[0_18px_40px_-8px_rgba(0,0,0,0.65),0_0_0_9px_rgba(255,255,255,0.08)] hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D5A3]"
                      >
                        {videoPlaying ? (
                          <Pause className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" />
                        ) : (
                          <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" fill="currentColor" />
                        )}
                      </button>
                      <div className="space-y-0.5 sm:space-y-1">
                        <p className="font-editorial text-[19px] sm:text-[26px] leading-tight text-white/95 tracking-[-0.01em]">
                          Designing predictable focus flows
                        </p>
                        <p className="text-[11px] sm:text-[12px] text-white/55 tracking-[0.03em]">
                          {videoPlaying ? "Playing interactive preview" : "Tap play to preview chapter rhythm"}
                        </p>
                      </div>
                    </div>

                    {/* Bottom frosted timeline & controls */}
                    <div className="relative z-10 space-y-2 sm:space-y-2.5 rounded-[12px] sm:rounded-[14px] bg-black/45 backdrop-blur-md border border-white/10 px-3 sm:px-4 py-2.5 sm:py-3">
                      {/* Progress bar with subtle chapter ticks */}
                      <div className="relative h-[4px] w-full rounded-full bg-white/18 overflow-hidden">
                        <motion.div
                          className="h-full mw-gold-fill rounded-full"
                          initial={false}
                          animate={{ width: `${videoPct}%` }}
                          transition={{ duration: 0.4, ease: "linear" }}
                        />
                        {[25, 50, 75].map((tick) => (
                          <span
                            key={tick}
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 w-[1.5px] bg-black/55"
                            style={{ left: `${tick}%` }}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[12px] text-white/80">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-medium text-white truncate">
                            Structured video lecture
                          </span>
                          <span className="hidden sm:inline tabular text-white/60">
                            {formatSec(videoSec)} / {formatSec(videoDuration)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setVideoSpeedIdx((i) => (i + 1) % SPEEDS.length)}
                            className="px-2 py-0.5 rounded-md bg-white/[0.08] hover:bg-white/[0.15] text-[11px] font-medium tabular text-white/90 transition-colors"
                          >
                            {(SPEEDS[videoSpeedIdx] ?? 1).toFixed(2).replace(/\.00$/, ".0")}×
                          </button>
                          <Subtitles className="w-3.5 h-3.5 text-white/65 hidden sm:block" />
                          <Maximize2 className="w-3.5 h-3.5 text-white/65 hidden sm:block" />
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {mode === "audio" && (
                <motion.div
                  key="audio"
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9 space-y-8 shadow-[0_18px_48px_-28px_rgba(17,16,14,0.12)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        <Volume2 className="w-3.5 h-3.5" />
                        Audio briefing · Lesson 02
                      </span>
                      <h3 className="font-editorial text-[32px] sm:text-[38px] leading-[1.06] text-[var(--mw-ink)]">
                        Review by ear
                      </h3>
                      <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[440px]">
                        Listen to how screen readers announce navigation landmarks, form errors, and
                        live state updates while commuting.
                      </p>
                    </div>
                  </div>

                  {/* Live animated waveform bar visualizer */}
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-[3px] sm:gap-1 h-[84px] px-1">
                      {WAVE_BARS.map((h, i) => {
                        const active = i < audioBarThreshold;
                        return (
                          <motion.span
                            key={i}
                            className="flex-1 rounded-full"
                            animate={
                              playingAudio && active
                                ? {
                                    height: [`${h}%`, `${Math.min(100, h + 18)}%`, `${Math.max(18, h - 12)}%`, `${h}%`],
                                  }
                                : { height: `${h}%` }
                            }
                            transition={
                              playingAudio && active
                                ? { duration: 0.9, repeat: Infinity, delay: (i % 5) * 0.12, ease: "easeInOut" }
                                : { duration: 0.25 }
                            }
                            style={{
                              backgroundColor: active ? "var(--mw-gold)" : "var(--mw-border-strong)",
                            }}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[var(--mw-border)]">
                      <span className="text-[12.5px] tabular text-[var(--mw-ink-subtle)] w-24">
                        {formatSec(audioSec)} / {formatSec(audioDuration)}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setAudioSec((s) => Math.max(0, s - 15))}
                          aria-label="Back 15 seconds"
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-bg-alt)] transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlayingAudio((p) => !p)}
                          aria-label={playingAudio ? "Pause audio preview" : "Play audio preview"}
                          className="w-12 h-12 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] flex items-center justify-center shrink-0 shadow-[0_10px_24px_-10px_rgba(17,16,14,0.4)] hover:scale-105 active:scale-95 transition-transform"
                        >
                          {playingAudio ? (
                            <Pause className="w-4 h-4" fill="currentColor" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setAudioSec((s) => Math.min(audioDuration, s + 15))}
                          aria-label="Forward 15 seconds"
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-bg-alt)] transition-colors"
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAudioSpeedIdx((i) => (i + 1) % SPEEDS.length)}
                        className="w-24 text-right text-[12.5px] tabular font-semibold text-[var(--mw-ink)] hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)] transition-colors"
                      >
                        {(SPEEDS[audioSpeedIdx] ?? 1).toFixed(2).replace(/\.00$/, ".0")}×
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {mode === "notes" && (
                <motion.div
                  key="notes"
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-10 space-y-6 shadow-[0_18px_48px_-28px_rgba(17,16,14,0.12)]"
                >
                  <div className="flex items-center justify-between gap-3 text-[11.5px] text-[var(--mw-ink-subtle)] pb-4 border-b border-[var(--mw-border)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] uppercase tracking-[0.16em]">
                      <FileText className="w-3.5 h-3.5" />
                      PDF study notes
                    </span>
                    <span className="tabular font-medium">Page 04 / 18</span>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-editorial text-[32px] sm:text-[38px] leading-[1.06] text-[var(--mw-ink)]">
                      Natural DOM focus order
                    </h3>
                    <p className="text-[15.5px] leading-[1.74] text-[var(--mw-ink-muted)] max-w-[60ch]">
                      Interactive elements should receive focus in the sequence they appear visually.
                      Reserve{" "}
                      <code className="font-mono text-[13px] px-1.5 py-0.5 rounded-md border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] text-[var(--mw-ink)]">
                        tabindex=&quot;-1&quot;
                      </code>{" "}
                      solely for programmatic focus restoration inside dialogs and skip links, and
                      ensure every focus ring maintains clear visual contrast across light and dark
                      themes.
                    </p>
                    <blockquote className="pl-4 border-l-2 border-[var(--mw-gold)] text-[14px] italic text-[var(--mw-ink-muted)]">
                      Tip: Always test your complete checkout and modal flow using only Tab, Enter,
                      and Escape before publishing.
                    </blockquote>
                  </div>
                  <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap gap-x-6 gap-y-2 text-[12.5px] text-[var(--mw-ink-subtle)]">
                    <span>Reference PDF included</span>
                    <span>Print-ready A4 layout</span>
                    <span>Illustrative preview</span>
                  </div>
                </motion.div>
              )}

              {mode === "slides" && (
                <motion.div
                  key="slides"
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-4 w-full"
                >
                  <div className="flex items-center justify-between text-[12px] text-[var(--mw-ink-subtle)] px-1">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] uppercase tracking-[0.16em]">
                      <Presentation className="w-3.5 h-3.5" />
                      Presentation slides
                    </span>
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSlideIdx((i) => (i - 1 + SLIDE_DECK.length) % SLIDE_DECK.length)}
                        aria-label="Previous slide"
                        className="w-7 h-7 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="tabular font-medium min-w-[44px] text-center">
                        {String(slideIdx + 8).padStart(2, "0")} / 24
                      </span>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((i) => (i + 1) % SLIDE_DECK.length)}
                        aria-label="Next slide"
                        className="w-7 h-7 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="min-h-[220px] sm:min-h-0 sm:aspect-[16/9] rounded-[18px] sm:rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 sm:p-12 flex flex-col justify-between gap-6 sm:gap-0 shadow-[0_22px_50px_-26px_rgba(17,16,14,0.16)]">
                    <span className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      {activeSlide.kicker}
                    </span>
                    <div className="space-y-3 max-w-[490px]">
                      <p
                        className="font-editorial font-normal leading-[1.06] tracking-[-0.02em] text-[var(--mw-ink)]"
                        style={{ fontSize: "clamp(26px, 3vw, 42px)" }}
                      >
                        {activeSlide.headline}
                        <GoldAccent variant="punctuation" className="text-[var(--mw-gold)]" />
                      </p>
                      <p className="text-[14px] leading-[1.55] text-[var(--mw-ink-muted)]">
                        {activeSlide.note}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11.5px] text-[var(--mw-ink-subtle)] pt-4 border-t border-[var(--mw-border)]">
                      <span className="tracking-[0.2em] font-semibold text-[var(--mw-ink)]">
                        MERITWISE
                      </span>
                      <span className="tabular">{String(slideIdx + 8).padStart(2, "0")} / 24</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Calm Curriculum & Golden Consistency Column */}
          <div className="lg:col-span-4 p-6 sm:p-7 flex flex-col justify-between gap-8 bg-[var(--mw-surface)]">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-[13px] font-semibold tracking-[0.02em] text-[var(--mw-ink)]">
                  Course outline
                </h3>
                <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
                  Try clicking
                </span>
              </div>
              <ul className="space-y-1.5">
                {lessons.map((lesson) => {
                  const isActive = mode === lesson.id;
                  return (
                    <li key={lesson.id}>
                      <div
                        className={cn(
                          "w-full px-3.5 py-2.5 rounded-[14px] flex items-center justify-between gap-3 transition-all duration-200",
                          isActive
                            ? "bg-[var(--mw-bg-alt)] border border-[var(--mw-border-strong)]/60 shadow-[0_6px_16px_-12px_rgba(17,16,14,0.16)]"
                            : "border border-transparent hover:bg-[var(--mw-bg-alt)]/60"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setMode(lesson.id)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="text-[13.5px] font-medium text-[var(--mw-ink)] truncate">
                            {lesson.title}
                          </p>
                          <p className="text-[12px] text-[var(--mw-ink-subtle)] mt-0.5 tabular">
                            {lesson.meta}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleLessonDone(lesson.id)}
                          aria-label={
                            lesson.done
                              ? `Mark ${lesson.title} incomplete`
                              : `Mark ${lesson.title} complete`
                          }
                          className={cn(
                            "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60",
                            lesson.done
                              ? "bg-[var(--mw-gold)] text-white shadow-[0_2px_8px_-2px_rgba(189,153,83,0.6)]"
                              : "border border-[var(--mw-border-strong)] hover:border-[var(--mw-gold)]"
                          )}
                        >
                          {lesson.done && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Golden Learning Consistency Heatmap */}
            <div className="pt-5 border-t border-[var(--mw-border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[var(--mw-ink)]">
                  Learning consistency
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] tabular">
                  <Flame className="w-3 h-3 text-[var(--mw-gold)]" />
                  12-day streak
                </span>
              </div>
              <div className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-[5px]" aria-hidden="true">
                {HEATMAP_PATTERN.map((lvl, idx) => (
                  <span
                    key={idx}
                    className="aspect-square rounded-[4px] transition-transform duration-150 hover:scale-110"
                    style={{ backgroundColor: streakColor(lvl) }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px] text-[var(--mw-ink-subtle)]">
                <span>Illustrative preview</span>
                <span className="inline-flex items-center gap-1.5">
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
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
