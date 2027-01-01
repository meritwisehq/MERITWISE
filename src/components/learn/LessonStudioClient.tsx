"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Columns2,
  ExternalLink,
  FileText,
  Flag,
  Headphones,
  List,
  PlayCircle,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import type { CourseDTO, LessonDTO } from "@/lib/data/catalogue-source";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { MorphTabs } from "@/components/glass/MorphTabs";
import { ProgressTrack } from "@/components/glass/ProgressTrack";
import { computeCourseProgress } from "@/lib/domain/progress";
import { buildYouTubeEmbedUrl, resolveLessonPdf } from "@/lib/domain/media";
import { formatClock, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

interface LessonStudioClientProps {
  course: CourseDTO;
  currentLesson: LessonDTO;
  initialCompletedIds?: string[];
  initialCoverageMap?: Record<string, number>;
  initialCourseCompleted?: boolean;
  hasEnrollment?: boolean;
}

export function LessonStudioClient({
  course,
  currentLesson,
  initialCompletedIds = [],
  initialCoverageMap = {},
  initialCourseCompleted = false,
  hasEnrollment = false,
}: LessonStudioClientProps) {
  const allLessons = useMemo(
    () => course.modules.flatMap((m) => m.lessons),
    [course.modules]
  );
  const currentIndex = allLessons.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const storageKey = `mw-progress:${course.slug}`;
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedIds);
  const [coverageMap, setCoverageMap] = useState<Record<string, number>>(initialCoverageMap);
  const [justCompleted, setJustCompleted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [splitView, setSplitView] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "local">(
    hasEnrollment ? "saved" : "local"
  );
  const [bookmarks, setBookmarks] = useState<Array<{ id: string; label: string }>>([]);
  const [courseCompleted, setCourseCompleted] = useState(initialCourseCompleted);

  // Audio player state for real R2/HTML5 audio lessons
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioRate, setAudioRate] = useState(1);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(currentLesson.durationSeconds);

  const persistLocal = (
    nextIds: string[],
    nextCourseDone: boolean,
    nextCoverage: Record<string, number>
  ) => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          completedIds: nextIds,
          courseCompleted: nextCourseDone,
          coverageMap: nextCoverage,
        })
      );
    } catch {
      // Ignore quota errors
    }
  };

  // Mirror server-hydrated progress into localStorage; only fall back to localStorage when previewing without an enrollment
  useEffect(() => {
    if (hasEnrollment) {
      persistLocal(initialCompletedIds, initialCourseCompleted, initialCoverageMap);
      return;
    }
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          completedIds?: string[];
          courseCompleted?: boolean;
          coverageMap?: Record<string, number>;
        };
        if (Array.isArray(parsed.completedIds)) setCompletedIds(parsed.completedIds);
        if (parsed.courseCompleted) setCourseCompleted(true);
        if (parsed.coverageMap && typeof parsed.coverageMap === "object") {
          setCoverageMap(parsed.coverageMap);
        }
      }
    } catch {
      // Ignore storage read errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, hasEnrollment]);

  // Cross-tab & cross-device live progress refresh
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== storageKey || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as {
          completedIds?: string[];
          courseCompleted?: boolean;
          coverageMap?: Record<string, number>;
        };
        if (Array.isArray(parsed.completedIds)) setCompletedIds(parsed.completedIds);
        if (typeof parsed.courseCompleted === "boolean") setCourseCompleted(parsed.courseCompleted);
        if (parsed.coverageMap && typeof parsed.coverageMap === "object") {
          setCoverageMap(parsed.coverageMap);
        }
      } catch {
        // Ignore malformed storage updates
      }
    };

    const syncFromServer = async () => {
      if (!hasEnrollment) return;
      try {
        const res = await fetch(`/api/courses/${encodeURIComponent(course.slug)}/progress`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok?: boolean;
          data?: {
            hasEnrollment?: boolean;
            completedLessonIds?: string[];
            coverageByLessonId?: Record<string, number>;
            courseCompleted?: boolean;
          };
        };
        const snap = json.data;
        if (!snap?.hasEnrollment) return;
        const nextIds = Array.isArray(snap.completedLessonIds) ? snap.completedLessonIds : [];
        const nextCov = snap.coverageByLessonId ?? {};
        const nextDone = Boolean(snap.courseCompleted);
        setCompletedIds(nextIds);
        setCoverageMap(nextCov);
        setCourseCompleted(nextDone);
        setSaveState("saved");
        persistLocal(nextIds, nextDone, nextCov);
      } catch {
        // Keep current client state on transient offline errors
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncFromServer();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", syncFromServer);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", syncFromServer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, course.slug, hasEnrollment]);

  const isLessonComplete = completedIds.includes(currentLesson.id);

  const courseProgress = useMemo(() => {
    return computeCourseProgress(
      allLessons.map((l) => ({
        id: l.id,
        required: l.required,
        completed: completedIds.includes(l.id),
        coverageFraction: completedIds.includes(l.id) ? 1 : coverageMap[l.id] ?? 0,
      }))
    );
  }, [allLessons, completedIds, coverageMap]);

  const markComplete = async () => {
    if (isLessonComplete) return;
    setSaveState("saving");
    const nextIds = Array.from(new Set([...completedIds, currentLesson.id]));
    const nextCoverage = { ...coverageMap, [currentLesson.id]: 1 };
    setCompletedIds(nextIds);
    setCoverageMap(nextCoverage);
    setJustCompleted(true);
    setTimeout(() => setJustCompleted(false), 600);
    persistLocal(nextIds, courseCompleted, nextCoverage);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(currentLesson.id)}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: course.slug }),
      });
      if (!res.ok) {
        setSaveState("local");
        return;
      }
      const json = (await res.json()) as { data?: { persisted?: boolean } };
      setSaveState(json.data?.persisted === true ? "saved" : "local");
    } catch {
      setSaveState("local");
    }
  };

  const completeCourse = async () => {
    if (!courseProgress.canCompleteCourse) return;
    setCourseCompleted(true);
    setSaveState("saving");
    persistLocal(completedIds, true, coverageMap);
    try {
      const res = await fetch(`/api/courses/${encodeURIComponent(course.slug)}/complete`, {
        method: "POST",
      });
      if (!res.ok) {
        setSaveState("local");
        return;
      }
      const json = (await res.json()) as { data?: { persisted?: boolean } };
      setSaveState(json.data?.persisted === true ? "saved" : "local");
    } catch {
      setSaveState("local");
    }
  };

  const addBookmark = () => {
    const timeNote =
      currentLesson.kind === "audio" && audioTime > 0 ? ` at ${formatClock(audioTime)}` : "";
    setBookmarks((prev) => [
      { id: `${Date.now()}`, label: `${currentLesson.title}${timeNote}` },
      ...prev,
    ]);
  };

  const skipAudio = (delta: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(
      0,
      Math.min(audioRef.current.duration || currentLesson.durationSeconds, audioRef.current.currentTime + delta)
    );
  };

  const changeAudioRate = (rate: number) => {
    setAudioRate(rate);
    if (audioRef.current) audioRef.current.playbackRate = rate;
  };

  // Keyboard-first Lesson Studio shortcuts (Space, J/L ±15s, M split-view)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === "m") {
        setSplitView((v) => !v);
      } else if (k === "j") {
        skipAudio(-15);
      } else if (k === "l") {
        skipAudio(15);
      } else if (e.code === "Space" && currentLesson.kind === "audio" && audioRef.current) {
        e.preventDefault();
        if (audioRef.current.paused) void audioRef.current.play();
        else audioRef.current.pause();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const renderCurriculumList = () => (
    <div className="space-y-4">
      <div className="p-4 rounded-[18px] bg-[var(--mw-surface-muted)]/60 border border-[var(--mw-border)]">
        <ProgressTrack
          value={courseProgress.fraction}
          label={`${courseProgress.completedCount} of ${courseProgress.requiredCount} required lessons complete`}
          showPercent
          size="sm"
        />
        {courseProgress.canCompleteCourse && !courseCompleted && (
          <button
            type="button"
            onClick={completeCourse}
            className="mt-3 w-full min-h-[44px] rounded-full mw-gold-fill text-[#101011] text-[13.5px] font-semibold mw-press"
          >
            Complete course
          </button>
        )}
        {courseCompleted && (
          <Link
            href={`/assessments/${course.slug}/instructions`}
            className="mt-3 w-full min-h-[44px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
          >
            Proceed to final assessment <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {course.modules.map((mod) => {
        const req = mod.lessons.filter((l) => l.required);
        const done = req.filter((l) => completedIds.includes(l.id)).length;
        return (
          <div key={mod.id} className="space-y-1.5">
            <div className="flex items-center justify-between px-2 text-[11.5px] font-semibold text-[var(--mw-ink-subtle)] uppercase tracking-wider">
              <span className="truncate">
                Module {mod.position} · {mod.title}
              </span>
              <span className="tabular shrink-0 ml-2">
                {req.length === 0 ? "Optional" : `${done}/${req.length}`}
              </span>
            </div>
            <ul className="space-y-1">
              {mod.lessons.map((lesson) => {
                const active = lesson.id === currentLesson.id;
                const finished = completedIds.includes(lesson.id);
                const Icon =
                  lesson.kind === "video"
                    ? PlayCircle
                    : lesson.kind === "audio"
                      ? Headphones
                      : FileText;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/learn/${course.slug}/${lesson.id}`}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 min-h-[44px] rounded-[12px] text-[13.5px] transition-colors",
                        active
                          ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)] font-semibold border border-[var(--mw-gold)]/40"
                          : "text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)] hover:text-[var(--mw-ink)]"
                      )}
                    >
                      {finished ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--mw-success)] shrink-0" />
                      ) : (
                        <Icon className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0" />
                      )}
                      <span className="truncate flex-1">{lesson.title}</span>
                      <span className="text-[11px] tabular text-[var(--mw-ink-subtle)] shrink-0">
                        {formatDuration(lesson.durationSeconds)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );

  const renderMediaArea = () => {
    // 1. Video Lesson — Never silently substitute reading content for missing video
    if (currentLesson.kind === "video") {
      const embedUrl = buildYouTubeEmbedUrl(currentLesson.youtubeVideoId);
      if (embedUrl) {
        return (
          <div className="relative w-full aspect-video rounded-[22px] overflow-hidden bg-black border border-[var(--mw-border)]">
            <iframe
              src={embedUrl}
              title={currentLesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        );
      }
      return (
        <div className="mw-surface rounded-[22px] p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center mx-auto">
            <PlayCircle className="w-6 h-6 text-[var(--mw-deep-gold)]" />
          </div>
          <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[var(--mw-deep-gold)]">
            Video Lesson
          </p>
          <p className="text-[16px] font-semibold text-[var(--mw-ink)]">
            This video is temporarily unavailable
          </p>
          <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
            We couldn&apos;t load the video stream right now. Please check back soon or report an
            issue below.
          </p>
        </div>
      );
    }

    // 2. Audio Lesson — Dedicated real audio player interface; NEVER silently substitutes reading
    if (currentLesson.kind === "audio") {
      if (currentLesson.r2AudioKey) {
        return (
          <div className="mw-surface rounded-[22px] p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center shrink-0">
                <Headphones className="w-6 h-6 text-[var(--mw-deep-gold)]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11.5px] uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] font-semibold">
                  Audio Lesson
                </p>
                <p className="text-[17px] font-semibold text-[var(--mw-ink)] truncate">
                  {currentLesson.title}
                </p>
              </div>
            </div>

            <audio
              ref={audioRef}
              controls
              preload="metadata"
              className="w-full"
              onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => {
                if (Number.isFinite(e.currentTarget.duration)) {
                  setAudioDuration(e.currentTarget.duration);
                }
              }}
            >
              <source src={`/api/audio/${encodeURIComponent(currentLesson.r2AudioKey)}`} />
              Your browser does not support audio playback.
            </audio>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--mw-border)] text-[13px]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => skipAudio(-15)}
                  aria-label="Rewind 15 seconds"
                  className="min-h-[38px] px-3 rounded-full border border-[var(--mw-border)] inline-flex items-center gap-1 hover:bg-[var(--mw-surface-muted)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> 15s
                </button>
                <button
                  type="button"
                  onClick={() => skipAudio(15)}
                  aria-label="Forward 15 seconds"
                  className="min-h-[38px] px-3 rounded-full border border-[var(--mw-border)] inline-flex items-center gap-1 hover:bg-[var(--mw-surface-muted)]"
                >
                  15s <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5 tabular text-[var(--mw-ink-muted)]">
                <span>
                  {formatClock(audioTime)} / {formatClock(audioDuration)}
                </span>
                <select
                  aria-label="Playback speed"
                  value={audioRate}
                  onChange={(e) => changeAudioRate(Number(e.target.value))}
                  className="ml-2 h-[34px] px-2 rounded-full border border-[var(--mw-border)] bg-[var(--mw-bg)] text-[12px]"
                >
                  {[0.75, 1, 1.25, 1.5, 2].map((r) => (
                    <option key={r} value={r}>
                      {r}×
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div className="mw-surface rounded-[22px] p-8 sm:p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center mx-auto">
            <Headphones className="w-6 h-6 text-[var(--mw-deep-gold)]" />
          </div>
          <p className="text-[12px] uppercase tracking-[0.16em] font-semibold text-[var(--mw-deep-gold)]">
            Audio Lesson
          </p>
          <p className="text-[16px] font-semibold text-[var(--mw-ink)]">
            Audio player is temporarily unavailable
          </p>
          <p className="text-[14px] text-[var(--mw-ink-muted)] max-w-md mx-auto">
            This audio lesson is being prepared for streaming. You can continue with the rest of
            the course and return anytime.
          </p>
        </div>
      );
    }

    // 3. Reading Lesson — Calm editorial typography with generous line height
    return (
      <article className="mw-surface rounded-[24px] p-6 sm:p-10 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
            <FileText className="w-4 h-4" />
            Reading Lesson
          </span>
          <span className="text-[12.5px] text-[var(--mw-ink-subtle)] tabular">
            {formatDuration(currentLesson.durationSeconds)} read
          </span>
        </div>
        <p className="text-[16px] sm:text-[17px] leading-[1.78] text-[var(--mw-ink-muted)] max-w-[68ch]">
          {currentLesson.summary}
        </p>
        {currentLesson.transcript && (
          <blockquote className="border-l-2 border-[var(--mw-gold)] pl-5 py-1 text-[15.5px] leading-[1.72] text-[var(--mw-ink)] max-w-[66ch]">
            {currentLesson.transcript}
          </blockquote>
        )}
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--mw-bg)] pb-12">
      {/* Compact Lesson Studio header */}
      <div className="sticky top-0 z-30 border-b border-[var(--mw-border)] bg-[var(--mw-bg)]/92 backdrop-blur-lg px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/course/${course.slug}`}
            className="min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center border border-[var(--mw-border)] text-[var(--mw-ink)] hover:bg-[var(--mw-surface-muted)] shrink-0"
            aria-label="Back to course overview"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <p className="text-[13.5px] font-medium text-[var(--mw-ink-muted)] truncate">
            {course.title}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            aria-live="polite"
            className="hidden sm:inline-flex items-center gap-1.5 text-[12px] text-[var(--mw-ink-subtle)] px-2.5 py-1 rounded-full border border-[var(--mw-border)]"
          >
            <span
              className={cn(
                "w-1.5 h-1.5 rounded-full",
                saveState === "saved"
                  ? "bg-emerald-500"
                  : saveState === "saving"
                    ? "bg-amber-500"
                    : "bg-[#BD9953]"
              )}
            />
            {saveState === "saved" ? "Synced" : saveState === "saving" ? "Saving…" : "Saved locally"}
          </span>

          <button
            type="button"
            onClick={() => setSplitView((s) => !s)}
            className="hidden lg:inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-[var(--mw-border)] text-[12.5px] font-medium hover:bg-[var(--mw-surface-muted)]"
          >
            <Columns2 className="w-3.5 h-3.5" />
            {splitView ? "Single view" : "Split view"}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen((s) => !s)}
            className="hidden lg:inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full border border-[var(--mw-border)] text-[12.5px] font-medium hover:bg-[var(--mw-surface-muted)]"
          >
            <List className="w-3.5 h-3.5" />
            {sidebarOpen ? "Hide list" : "Modules"}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full border border-[var(--mw-border)] text-[13px] font-medium"
          >
            <List className="w-4 h-4" />
            Modules
          </button>
        </div>
      </div>

      {/* Main studio body */}
      <div className="mx-auto max-w-[1560px] px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={cn(
            "space-y-5",
            sidebarOpen && !splitView ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          {/* Proper H1 landmark for lesson title */}
          <div className="space-y-1">
            <p className="text-[12px] font-medium text-[var(--mw-deep-gold)] uppercase tracking-[0.14em]">
              {currentLesson.moduleTitle}
              {!currentLesson.required ? " · Optional" : ""}
            </p>
            <h1 className="font-editorial text-[28px] sm:text-[36px] leading-tight text-[var(--mw-ink)]">
              {currentLesson.title}
            </h1>
          </div>

          <div className={cn(splitView && "grid grid-cols-1 xl:grid-cols-2 gap-6 items-stretch")}>
            <div className="min-w-0">{renderMediaArea()}</div>

            {splitView && (
              <div className="mw-surface rounded-[22px] p-4 sm:p-5 flex flex-col gap-3 min-w-0 min-h-[300px] xl:min-h-0 h-full">
                {(() => {
                  const notesPdf = resolveLessonPdf(currentLesson.notesDriveFileId, "notes");
                  return (
                    <>
                      <div className="flex items-center justify-between gap-3 shrink-0">
                        <h2 className="text-[15px] font-semibold text-[var(--mw-ink)] truncate">
                          Lesson Notes &amp; Slides
                        </h2>
                        {notesPdf && (
                          <a
                            href={notesPdf.openUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--mw-deep-gold)] hover:underline shrink-0"
                          >
                            Open PDF <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      {notesPdf ? (
                        <div className="relative flex-1 min-h-[360px] xl:min-h-0 w-full rounded-[12px] overflow-hidden border border-[var(--mw-border)] bg-[var(--mw-surface-muted)]">
                          <iframe
                            src={notesPdf.previewUrl}
                            title="Lesson PDF Notes"
                            className="w-full h-full xl:absolute xl:inset-0 border-0"
                          />
                        </div>
                      ) : (
                        <p className="text-[14px] text-[var(--mw-ink-muted)]">
                          No accompanying PDF notes are attached to this lesson yet.
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Clean responsive action bar (no orphaned mobile rows) */}
          <div className="mw-surface rounded-[20px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={markComplete}
                disabled={isLessonComplete}
                className={cn(
                  "flex-1 sm:flex-none min-h-[44px] px-5 rounded-full text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors mw-press",
                  justCompleted && "mw-complete-pop",
                  isLessonComplete
                    ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)] cursor-default"
                    : "bg-[var(--mw-ink)] text-[var(--mw-bg)] hover:opacity-90"
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isLessonComplete ? "Completed" : "Mark as completed"}
              </button>

              <button
                type="button"
                onClick={addBookmark}
                aria-label="Bookmark this lesson"
                className="min-w-[44px] min-h-[44px] px-3.5 rounded-full border border-[var(--mw-border)] text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--mw-surface-muted)]"
              >
                <Bookmark className="w-4 h-4" />
                <span className="hidden sm:inline">Bookmark</span>
              </button>

              <Link
                href="/support?category=media"
                aria-label="Report a playback issue"
                className="min-w-[44px] min-h-[44px] px-3 rounded-full border border-[var(--mw-border)] text-[13px] text-[var(--mw-ink-muted)] inline-flex items-center justify-center gap-1.5 hover:text-[var(--mw-ink)]"
              >
                <Flag className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Report</span>
              </Link>
            </div>

            <div className="flex items-center justify-end gap-2">
              {prevLesson && (
                <Link
                  href={`/learn/${course.slug}/${prevLesson.id}`}
                  className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-full border border-[var(--mw-border)] text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--mw-surface-muted)]"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </Link>
              )}
              {nextLesson && (
                <Link
                  href={`/learn/${course.slug}/${nextLesson.id}`}
                  className="flex-1 sm:flex-none min-h-[44px] px-5 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-ink)] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[var(--mw-gold)]/25"
                >
                  Next lesson <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>

          {/* Resource Tabs */}
          <div className="space-y-4">
            <MorphTabs
              layoutId="lesson-studio-tabs"
              activeId={activeTab}
              onChange={setActiveTab}
              items={[
                { id: "overview", label: "Overview" },
                { id: "notes_pdf", label: "PDF notes" },
                { id: "slides_pdf", label: "Slides (PDF)" },
                { id: "bookmarks", label: "Bookmarks", count: bookmarks.length },
              ]}
            />

            <div role="tabpanel" className="mw-surface rounded-[22px] p-6">
              {activeTab === "overview" && (
                <div className="space-y-3 max-w-[68ch]">
                  <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">
                    About this lesson
                  </h2>
                  <p className="text-[15px] text-[var(--mw-ink-muted)] leading-relaxed">
                    {currentLesson.summary}
                  </p>
                  <p className="text-[13px] text-[var(--mw-ink-subtle)] pt-3 border-t border-[var(--mw-border)]">
                    Take your time — you can pause, revisit lessons, and mark completed once you
                    finish studying this section.
                  </p>
                </div>
              )}

              {activeTab === "notes_pdf" && (
                <div className="space-y-3">
                  {(() => {
                    const notesPdf = resolveLessonPdf(currentLesson.notesDriveFileId, "notes");
                    return notesPdf ? (
                      <>
                        <div className="flex justify-end">
                          <a
                            href={notesPdf.openUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-deep-gold)] hover:underline"
                          >
                            Open original PDF <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <iframe
                          src={notesPdf.previewUrl}
                          title="PDF notes preview"
                          className="w-full h-[520px] rounded-[12px] border border-[var(--mw-border)]"
                        />
                      </>
                    ) : (
                      <p className="text-[14px] text-[var(--mw-ink-muted)]">
                        No downloadable PDF notes accompany this lesson yet.
                      </p>
                    );
                  })()}
                </div>
              )}

              {activeTab === "slides_pdf" && (
                <div className="space-y-3">
                  {(() => {
                    const slidesPdf = resolveLessonPdf(currentLesson.slidesDriveFileId, "slides");
                    return slidesPdf ? (
                      <>
                        <div className="flex justify-end">
                          <a
                            href={slidesPdf.openUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-deep-gold)] hover:underline"
                          >
                            Open original slides <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <iframe
                          src={slidesPdf.previewUrl}
                          title="Presentation slides PDF preview"
                          className="w-full h-[520px] rounded-[12px] border border-[var(--mw-border)]"
                        />
                      </>
                    ) : (
                      <p className="text-[14px] text-[var(--mw-ink-muted)]">
                        No presentation slide deck accompanies this lesson yet.
                      </p>
                    );
                  })()}
                </div>
              )}

              {activeTab === "bookmarks" && (
                <div className="space-y-4">
                  {bookmarks.length > 0 ? (
                    <ul className="space-y-2 text-[14px] text-[var(--mw-ink-muted)]">
                      {bookmarks.map((b) => (
                        <li
                          key={b.id}
                          className="p-3.5 rounded-[12px] bg-[var(--mw-surface-muted)]/70 flex items-center gap-2.5"
                        >
                          <Bookmark className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0" />
                          <span className="text-[var(--mw-ink)]">{b.label}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[14px] text-[var(--mw-ink-muted)]">
                      No bookmarks saved for this lesson yet. Use the bookmark button in the player
                      to save timestamps or lessons for quick review.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Curriculum Rail */}
        {sidebarOpen && !splitView && (
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 max-h-[calc(100svh-104px)] overflow-y-auto pr-1">
            {renderCurriculumList()}
          </aside>
        )}
      </div>

      {/* Mobile Bottom Sheet Curriculum */}
      <AdaptiveSheet
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={course.title}
        description="Jump between lessons or track completion"
      >
        {renderCurriculumList()}
      </AdaptiveSheet>
    </div>
  );
}
