"use client";

import React, { useMemo, useState } from "react";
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
} from "lucide-react";
import type { CourseDTO, LessonDTO } from "@/lib/data/catalogue-source";
import { AdaptiveSheet } from "@/components/glass/AdaptiveSheet";
import { MorphTabs } from "@/components/glass/MorphTabs";
import { ProgressTrack } from "@/components/glass/ProgressTrack";
import { computeCourseProgress } from "@/lib/domain/progress";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

interface LessonStudioClientProps {
  course: CourseDTO;
  currentLesson: LessonDTO;
}

export function LessonStudioClient({ course, currentLesson }: LessonStudioClientProps) {
  const allLessons = useMemo(
    () => course.modules.flatMap((m) => m.lessons),
    [course.modules]
  );
  const currentIndex = allLessons.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [splitView, setSplitView] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [saveState, setSaveState] = useState<"saved" | "saving" | "local">("local");
  const [noteInput, setNoteInput] = useState("");
  const [notes, setNotes] = useState<Array<{ id: string; text: string; at: string }>>([]);
  const [bookmarks, setBookmarks] = useState<Array<{ id: string; label: string }>>([]);
  const [courseCompleted, setCourseCompleted] = useState(false);

  const isLessonComplete = completedIds.includes(currentLesson.id);

  const courseProgress = useMemo(() => {
    return computeCourseProgress(
      allLessons.map((l) => ({
        id: l.id,
        required: l.required,
        completed: completedIds.includes(l.id),
        coverageFraction: completedIds.includes(l.id) ? 1 : 0,
      }))
    );
  }, [allLessons, completedIds]);

  const markComplete = async () => {
    if (isLessonComplete) return;
    setSaveState("saving");
    setCompletedIds((prev) => [...prev, currentLesson.id]);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(currentLesson.id)}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug: course.slug }),
      });
      setSaveState(res.ok ? "saved" : "local");
    } catch {
      setSaveState("local");
    }
  };

  const completeCourse = async () => {
    if (!courseProgress.canCompleteCourse) return;
    setCourseCompleted(true);
  };

  const addNote = () => {
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    setNotes((prev) => [
      { id: `${Date.now()}`, text: trimmed, at: new Date().toLocaleTimeString("en-IN") },
      ...prev,
    ]);
    setNoteInput("");
  };

  const addBookmark = () => {
    setBookmarks((prev) => [
      { id: `${Date.now()}`, label: `${currentLesson.title} — saved bookmark` },
      ...prev,
    ]);
  };

  const renderCurriculumList = () => (
    <div className="space-y-4">
      <div className="p-4 rounded-[16px] bg-[var(--mw-surface-muted)]/60 border border-[var(--mw-border)]">
        <ProgressTrack
          value={courseProgress.fraction}
          label={`${courseProgress.completedCount} of ${courseProgress.requiredCount} required finished`}
          showPercent
          size="sm"
        />
        {courseProgress.canCompleteCourse && !courseCompleted && (
          <button
            type="button"
            onClick={completeCourse}
            className="mt-3 w-full min-h-[42px] rounded-full mw-gold-fill text-[#101011] text-[13.5px] font-semibold"
          >
            Complete course
          </button>
        )}
        {courseCompleted && (
          <Link
            href={`/checkout/${course.slug}`}
            className="mt-3 w-full min-h-[42px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
          >
            Proceed to optional cert <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {course.modules.map((mod) => {
        const req = mod.lessons.filter((l) => l.required);
        const done = req.filter((l) => completedIds.includes(l.id)).length;
        return (
          <div key={mod.id} className="space-y-1.5">
            <div className="flex items-center justify-between px-2 text-[12px] font-semibold text-[var(--mw-ink-subtle)] uppercase tracking-wider">
              <span className="truncate">
                M{mod.position}. {mod.title}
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
    if (currentLesson.kind === "video" && currentLesson.youtubeVideoId) {
      return (
        <div className="relative w-full aspect-video rounded-[20px] overflow-hidden bg-black border border-[var(--mw-border)]">
          <iframe
            src={`https://www.youtube.com/embed/${currentLesson.youtubeVideoId}?rel=0&modestbranding=1&enablejsapi=1`}
            title={currentLesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        </div>
      );
    }

    if (currentLesson.kind === "audio" && currentLesson.r2AudioKey) {
      return (
        <div className="mw-surface rounded-[20px] p-8 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center">
              <Headphones className="w-6 h-6 text-[var(--mw-deep-gold)]" />
            </div>
            <div>
              <p className="text-[12px] uppercase tracking-wider text-[var(--mw-deep-gold)] font-semibold">
                Audio Lesson
              </p>
              <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
                {currentLesson.title}
              </h2>
            </div>
          </div>
          <audio controls className="w-full" preload="metadata">
            <source src={`/api/audio/${encodeURIComponent(currentLesson.r2AudioKey)}`} />
            Your browser does not support HTML5 audio playback.
          </audio>
        </div>
      );
    }

    // Reading lesson or dev fixture with unattached media
    return (
      <div className="mw-surface rounded-[22px] p-6 sm:p-10 space-y-5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.16em] font-semibold text-[var(--mw-deep-gold)]">
            <FileText className="w-4 h-4" />
            {currentLesson.kind === "reading" ? "Reading Lesson" : "Media Pending Attachment"}
          </span>
          <span className="text-[12px] text-[var(--mw-ink-subtle)] tabular">
            Estimated time: {formatDuration(currentLesson.durationSeconds)}
          </span>
        </div>
        <h2 className="font-editorial text-[26px] sm:text-[34px] leading-snug text-[var(--mw-ink)]">
          {currentLesson.title}
        </h2>
        <p className="text-[16px] leading-[1.75] text-[var(--mw-ink-muted)] max-w-[68ch]">
          {currentLesson.summary}
        </p>
        {currentLesson.transcript && (
          <blockquote className="border-l-2 border-[var(--mw-gold)] pl-4 py-1 text-[15px] leading-[1.7] text-[var(--mw-ink)] max-w-[66ch]">
            {currentLesson.transcript}
          </blockquote>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[var(--mw-bg)]">
      {/* Compact Lesson Studio top bar */}
      <div className="sticky top-0 z-30 border-b border-[var(--mw-border)] bg-[var(--mw-bg)]/95 backdrop-blur-md px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={`/course/${course.slug}`}
            className="min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center border border-[var(--mw-border)] text-[var(--mw-ink)] hover:bg-[var(--mw-surface-muted)] shrink-0"
            aria-label="Back to course overview"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <p className="text-[12px] text-[var(--mw-ink-subtle)] truncate">{course.title}</p>
            <p className="text-[14px] font-semibold text-[var(--mw-ink)] truncate">
              {currentLesson.title}
            </p>
          </div>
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
            {saveState === "saved" ? "Saved" : saveState === "saving" ? "Saving…" : "Local preview"}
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
            {sidebarOpen ? "Hide list" : "Curriculum"}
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
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={cn(
            "space-y-6",
            sidebarOpen && !splitView ? "lg:col-span-8" : "lg:col-span-12"
          )}
        >
          <div className={cn(splitView && "grid grid-cols-1 xl:grid-cols-2 gap-6 items-start")}>
            <div>{renderMediaArea()}</div>

            {splitView && (
              <div className="mw-surface rounded-[22px] p-6 space-y-3 min-h-[320px]">
                <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">
                  Reference Notes & Slides (PDF)
                </h3>
                {currentLesson.notesDriveFileId ? (
                  <iframe
                    src={`https://drive.google.com/file/d/${currentLesson.notesDriveFileId}/preview`}
                    title="Lesson PDF Notes"
                    className="w-full h-[420px] rounded-[12px] border border-[var(--mw-border)]"
                  />
                ) : (
                  <p className="text-[14px] text-[var(--mw-ink-muted)]">
                    No Google Drive PDF notes attached to this fixture lesson yet. Staff attach
                    separate Notes PDF and Presentation Slides (PDF) fields inside Admin &gt;
                    Curriculum.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Action bar (never overlays YouTube player) */}
          <div className="flex flex-wrap items-center justify-between gap-3 mw-surface rounded-[18px] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={markComplete}
                disabled={isLessonComplete}
                className={cn(
                  "min-h-[44px] px-5 rounded-full text-[14px] font-semibold inline-flex items-center gap-2 transition-colors mw-press",
                  isLessonComplete
                    ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)] cursor-default"
                    : "bg-[var(--mw-ink)] text-[var(--mw-bg)] hover:opacity-90"
                )}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isLessonComplete ? "Lesson completed" : "Mark as completed"}
              </button>

              <button
                type="button"
                onClick={addBookmark}
                className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border)] text-[13.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--mw-surface-muted)]"
              >
                <Bookmark className="w-4 h-4" />
                Bookmark
              </button>

              <Link
                href="/support?category=media"
                className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border)] text-[13.5px] text-[var(--mw-ink-muted)] inline-flex items-center gap-1.5 hover:text-[var(--mw-ink)]"
              >
                <Flag className="w-3.5 h-3.5" />
                Report issue
              </Link>
            </div>

            <div className="flex items-center gap-2">
              {prevLesson && (
                <Link
                  href={`/learn/${course.slug}/${prevLesson.id}`}
                  className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border)] text-[13.5px] font-medium inline-flex items-center gap-1.5 hover:bg-[var(--mw-surface-muted)]"
                >
                  <ArrowLeft className="w-4 h-4" /> Prev
                </Link>
              )}
              {nextLesson && (
                <Link
                  href={`/learn/${course.slug}/${nextLesson.id}`}
                  className="min-h-[44px] px-4 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-ink)] text-[13.5px] font-semibold inline-flex items-center gap-1.5 hover:bg-[var(--mw-gold)]/25"
                >
                  Next <ArrowRight className="w-4 h-4" />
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
                { id: "personal", label: "My notes & bookmarks", count: notes.length + bookmarks.length },
              ]}
            />

            <div role="tabpanel" className="mw-surface rounded-[22px] p-6">
              {activeTab === "overview" && (
                <div className="space-y-3 max-w-[68ch]">
                  <h3 className="text-[17px] font-semibold text-[var(--mw-ink)]">
                    About this lesson
                  </h3>
                  <p className="text-[15px] text-[var(--mw-ink-muted)] leading-relaxed">
                    {currentLesson.summary}
                  </p>
                  <p className="text-[12.5px] text-[var(--mw-ink-subtle)] pt-2 border-t border-[var(--mw-border)]">
                    Progress rule: video/audio lessons require ≥90% unique validated coverage
                    before Mark as completed enables; seeking forward grants zero credit. Reading
                    lessons use manual acknowledgement.
                  </p>
                </div>
              )}

              {activeTab === "notes_pdf" && (
                <div className="space-y-3">
                  {currentLesson.notesDriveFileId ? (
                    <>
                      <div className="flex justify-end">
                        <a
                          href={`https://drive.google.com/open?id=${currentLesson.notesDriveFileId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-deep-gold)] hover:underline"
                        >
                          Open original PDF <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <iframe
                        src={`https://drive.google.com/file/d/${currentLesson.notesDriveFileId}/preview`}
                        title="PDF notes preview"
                        className="w-full h-[520px] rounded-[12px] border border-[var(--mw-border)]"
                      />
                    </>
                  ) : (
                    <p className="text-[14px] text-[var(--mw-ink-muted)]">
                      No Google Drive PDF notes link is attached to this lesson yet.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "slides_pdf" && (
                <div className="space-y-3">
                  {currentLesson.slidesDriveFileId ? (
                    <>
                      <div className="flex justify-end">
                        <a
                          href={`https://drive.google.com/open?id=${currentLesson.slidesDriveFileId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-deep-gold)] hover:underline"
                        >
                          Open original slides PDF <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                      <iframe
                        src={`https://drive.google.com/file/d/${currentLesson.slidesDriveFileId}/preview`}
                        title="Presentation slides PDF preview"
                        className="w-full h-[520px] rounded-[12px] border border-[var(--mw-border)]"
                      />
                    </>
                  ) : (
                    <p className="text-[14px] text-[var(--mw-ink-muted)]">
                      No exported Presentation Slides (PDF) link is attached yet. Raw PowerPoint
                      (.pptx) links are intentionally rejected — export as PDF first before
                      attaching in Admin &gt; Curriculum.
                    </p>
                  )}
                </div>
              )}

              {activeTab === "personal" && (
                <div className="space-y-5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addNote()}
                      placeholder="Write a private study note for this lesson…"
                      className="flex-1 min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
                    />
                    <button
                      type="button"
                      onClick={addNote}
                      className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-semibold"
                    >
                      Save note
                    </button>
                  </div>

                  {notes.length > 0 && (
                    <ul className="space-y-2">
                      {notes.map((n) => (
                        <li
                          key={n.id}
                          className="p-3.5 rounded-[12px] bg-[var(--mw-surface-muted)]/70 text-[14px] flex justify-between gap-4"
                        >
                          <span>{n.text}</span>
                          <span className="text-[11px] tabular text-[var(--mw-ink-subtle)] shrink-0">
                            {n.at}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {bookmarks.length > 0 && (
                    <div className="pt-3 border-t border-[var(--mw-border)] space-y-2">
                      <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--mw-ink-subtle)]">
                        Saved bookmarks
                      </p>
                      <ul className="space-y-1.5 text-[13.5px] text-[var(--mw-ink-muted)]">
                        {bookmarks.map((b) => (
                          <li key={b.id} className="flex items-center gap-2">
                            <Bookmark className="w-3.5 h-3.5 text-[var(--mw-deep-gold)]" />
                            <span>{b.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {notes.length === 0 && bookmarks.length === 0 && (
                    <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                      No notes or bookmarks saved in this session yet. Sign in with Google to sync
                      across devices.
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
