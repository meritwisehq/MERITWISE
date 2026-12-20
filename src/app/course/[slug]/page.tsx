import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { formatDuration, formatINR } from "@/lib/format";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const firstLesson = course.modules[0]?.lessons[0] ?? null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.subtitle,
    provider: { "@type": "Organization", name: "MERITWISE", url: PRODUCTION_ORIGIN },
    isAccessibleForFree: true,
    inLanguage: course.language,
    offers: {
      "@type": "Offer",
      category: "Free self-paced learning (optional paid certification assessment)",
      price: "0",
      priceCurrency: "INR",
    },
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Main content column */}
        <div className="lg:col-span-8 space-y-10">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="px-3 py-1 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] font-semibold">
                {course.categoryName}
              </span>
              <span className="px-3 py-1 rounded-full border border-[var(--mw-border)] text-[var(--mw-ink-muted)] capitalize">
                {course.level}
              </span>
              <span className="px-3 py-1 rounded-full border border-[var(--mw-border)] text-[var(--mw-ink-muted)]">
                {course.language}
              </span>
            </div>

            <h1
              className="font-medium tracking-[-0.04em] leading-[1.05] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(34px, 4.4vw, 56px)" }}
            >
              {course.title}
            </h1>
            <p className="text-[17px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[65ch]">
              {course.subtitle}
            </p>

            {course.coverImage && (
              <div className="mt-6 aspect-[16/9] w-full overflow-hidden rounded-[16px] bg-[var(--mw-bg-alt)]">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-5 text-[13.5px] text-[var(--mw-ink-subtle)] pt-1 tabular">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {formatDuration(course.totalDurationSeconds)} total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4" /> {course.lessonCount} lessons
              </span>
              <span>{course.lastReviewedDate}</span>
            </div>
          </div>

          {/* Learning Outcomes */}
          <section className="mw-surface rounded-[24px] p-6 sm:p-7">
            <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] mb-4">
              What you will learn
            </h2>
            <ul className="space-y-3">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-3 text-[15px] text-[var(--mw-ink-muted)]">
                  <CheckCircle2 className="w-5 h-5 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
                  <span>{o}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-5 border-t border-[var(--mw-border)]">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[var(--mw-ink-subtle)] mb-2">
                Skills covered
              </p>
              <div className="flex flex-wrap gap-2">
                {course.skills.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full bg-[var(--mw-surface-muted)] text-[13px] text-[var(--mw-ink)]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Curriculum */}
          <section className="space-y-4">
            <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">Curriculum</h2>
            <div className="space-y-3">
              {course.modules.map((mod) => (
                <details
                  key={mod.id}
                  open
                  className="mw-surface rounded-[22px] overflow-hidden"
                >
                  <summary className="cursor-pointer px-6 py-4 flex items-center justify-between gap-4 font-semibold text-[16px] text-[var(--mw-ink)] bg-[var(--mw-surface-muted)]/45">
                    <span>
                      Module {mod.position}: {mod.title}
                    </span>
                    <span className="text-[12px] font-normal text-[var(--mw-ink-subtle)] tabular">
                      {mod.lessons.length} lesson{mod.lessons.length === 1 ? "" : "s"}
                    </span>
                  </summary>
                  <ul className="divide-y divide-[var(--mw-border)]">
                    {mod.lessons.map((lesson) => {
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
                            className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[var(--mw-gold-soft)]/50 transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <Icon className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0" />
                              <span className="text-[14.5px] font-medium text-[var(--mw-ink)] truncate">
                                {lesson.title}
                              </span>
                              {!lesson.required && (
                                <span className="text-[11px] px-2 py-0.5 rounded-full border border-[var(--mw-border)] text-[var(--mw-ink-subtle)] shrink-0">
                                  Optional
                                </span>
                              )}
                            </div>
                            <span className="text-[12.5px] tabular text-[var(--mw-ink-subtle)] shrink-0">
                              {formatDuration(lesson.durationSeconds)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </section>

          {/* Assessment Terms & Certificate Preview */}
          <section className="space-y-4">
            <h2 className="font-editorial text-[28px] text-[var(--mw-ink)]">
              Assessment & Certificate Terms
            </h2>
            <div className="mw-surface rounded-[24px] p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 tabular">
              <div>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">Questions</p>
                <p className="text-[20px] font-semibold text-[var(--mw-ink)] mt-0.5">
                  {course.assessment.questions}
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">Pass threshold</p>
                <p className="text-[20px] font-semibold text-[var(--mw-ink)] mt-0.5">
                  {course.assessment.passPercent}%
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">Duration</p>
                <p className="text-[20px] font-semibold text-[var(--mw-ink)] mt-0.5">
                  {course.assessment.durationMinutes} min
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">Free retry cooldown</p>
                <p className="text-[20px] font-semibold text-[var(--mw-ink)] mt-0.5">
                  {course.assessment.cooldownMinutes} min
                </p>
              </div>
            </div>
            <p className="text-[15px] leading-relaxed text-[var(--mw-ink-muted)] max-w-[65ch]">
              Upon completing all required lessons and passing the formal assessment, you earn a
              personalized MERITWISE Certificate of Completion with a unique credential ID and
              online verification link for employers and institutions.
            </p>
          </section>
        </div>

        {/* Sticky action card */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <GlassSurface className="p-6 space-y-5">
            <div className="space-y-2 pb-4 border-b border-[var(--mw-border)]">
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[var(--mw-ink-muted)]">Self-paced learning</span>
                <span className="font-semibold text-[var(--mw-success)]">Free (₹0)</span>
              </div>
              <div className="flex items-center justify-between text-[14px]">
                <span className="text-[var(--mw-ink-muted)]">Optional certification</span>
                <span className="font-semibold tabular text-[var(--mw-ink)]">
                  {formatINR(course.certificationFeePaise)}
                </span>
              </div>
              <p className="text-[12.5px] text-[var(--mw-ink-subtle)] pt-1">
                All course lessons and resources remain free. The optional fee applies only if you
                choose to take the formal certification assessment.
              </p>
            </div>

            {firstLesson ? (
              <Link
                href={`/learn/${course.slug}/${firstLesson.id}`}
                className="w-full min-h-[48px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity mw-press"
              >
                Start learning free <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <p className="text-[13px] text-[var(--mw-ink-muted)]">
                Lessons are being prepared for this course.
              </p>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href={`/checkout/${course.slug}`}
                className="min-h-[44px] rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13px] font-medium flex items-center justify-center hover:bg-[var(--mw-gold-soft)]/50 transition-colors"
              >
                Get certified
              </Link>
              <Link
                href={`/assessments/${course.slug}/instructions`}
                className="min-h-[44px] rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13px] font-medium flex items-center justify-center hover:bg-[var(--mw-gold-soft)]/50 transition-colors"
              >
                Exam rules
              </Link>
            </div>

            <div className="pt-3 border-t border-[var(--mw-border)] text-[12px] text-[var(--mw-ink-subtle)] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
              <span>
                Instructor:{" "}
                <Link href={`/instructors/${course.instructor.slug}`} className="underline">
                  {course.instructor.name}
                </Link>
                . See{" "}
                <Link href="/refund-policy" className="underline">
                  refund terms
                </Link>{" "}
                and{" "}
                <Link href="/assessment-policy" className="underline">
                  assessment policy
                </Link>
                .
              </span>
            </div>
          </GlassSurface>
        </aside>
      </div>
    </div>
  );
}
