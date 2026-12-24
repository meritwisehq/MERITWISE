import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Download,
  Lock,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WishlistButton } from "@/components/student/WishlistButton";
import { formatDuration, formatINR } from "@/lib/format";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };

  return {
    title: course.metaTitle ?? course.title,
    description: course.metaDescription ?? course.shortDescription ?? course.subtitle,
    alternates: { canonical: `/course/${course.slug}` },
    openGraph: {
      title: course.ogTitle ?? course.metaTitle ?? course.title,
      description: course.ogDescription ?? course.metaDescription ?? course.shortDescription ?? course.subtitle,
      images: course.ogImageUrl ?? course.coverImage ? [course.ogImageUrl ?? course.coverImage!] : undefined,
    },
  };
}

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ enrolled?: string }>;
}) {
  const { slug } = await params;
  const { enrolled } = await searchParams;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const firstLesson = course.modules[0]?.lessons[0] ?? null;
  const canEnroll = course.status === "published" && course.enrollmentEnabled && course.sellingPricePaise !== null;
  const access = await verifyCourseAccess(course.id);
  const isEnrolled = access.enrollmentId !== null || access.reason === "entitled";
  let isSaved = false;
  if (access.userId) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data: wish } = await supabase
        .from("wishlists")
        .select("course_id")
        .eq("user_id", access.userId)
        .eq("course_id", course.id)
        .maybeSingle();
      isSaved = Boolean(wish);
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.shortDescription ?? course.subtitle,
    provider: { "@type": "Organization", name: "MERITWISE", url: PRODUCTION_ORIGIN },
    inLanguage: course.language,
    ...(course.sellingPricePaise !== null
      ? {
          offers: {
            "@type": "Offer",
            price: String(course.sellingPricePaise / 100),
            priceCurrency: course.currency,
          },
        }
      : {}),
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/courses"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] mb-8"
      >
        <ArrowLeft className="w-4 h-4" /> Back to catalogue
      </Link>

      {(enrolled === "1" || isEnrolled) && (
        <div
          role="status"
          className="mb-8 rounded-[16px] border border-[var(--mw-success)]/30 bg-[var(--mw-success-bg)] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[var(--mw-success)] shrink-0 mt-0.5" />
            <div>
              <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">
                {enrolled === "1"
                  ? "Payment verified — you are enrolled in this course."
                  : "You are enrolled in this course."}
              </p>
              <p className="text-[13px] text-[var(--mw-ink-muted)] mt-0.5">
                {firstLesson
                  ? "Your full curriculum, resources, assessment, and certificate are unlocked."
                  : "Your seat and purchase receipt are confirmed. Modules and lessons will appear here as soon as they are published."}
              </p>
            </div>
          </div>
          <Link
            href="/purchases"
            className="text-[13px] font-medium text-[var(--mw-ink)] underline underline-offset-4 shrink-0"
          >
            View receipt
          </Link>
        </div>
      )}

      {enrolled === "pending" && !isEnrolled && (
        <div
          role="status"
          className="mb-8 rounded-[16px] border border-[var(--mw-gold)]/40 bg-[var(--mw-gold-soft)] px-5 py-4 text-[14px] text-[var(--mw-ink)]"
        >
          Your payment signature was verified. Your enrollment will unlock automatically once payment settlement completes — please refresh in a moment or check{" "}
          <Link href="/purchases" className="underline underline-offset-4 font-medium">
            Purchases
          </Link>
          .
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-[13px] text-[var(--mw-ink-subtle)]">
              {course.schoolName && (
                <span className="font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  {course.schoolName}
                </span>
              )}
              {course.courseCode && <span className="font-mono">{course.courseCode}</span>}
              <span>{course.difficultyLabel}</span>
              <span>{course.language}</span>
              {course.status !== "published" && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] text-[12px] font-medium capitalize">
                  {course.status.replace("_", " ")}
                </span>
              )}
            </div>

            <h1
              className="font-medium tracking-[-0.04em] leading-[1.04] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(34px, 4.6vw, 58px)" }}
            >
              {course.title}
            </h1>

            {course.tagline && (
              <p className="text-[19px] sm:text-[21px] leading-[1.45] text-[var(--mw-ink-muted)] max-w-[60ch]">
                {course.tagline}
              </p>
            )}

            {course.coverImage && (
              <div className="mt-6 aspect-[16/9] w-full overflow-hidden rounded-[16px] bg-[var(--mw-bg-alt)] border border-[var(--mw-border)]">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Dynamic calculated stats — never hardcoded */}
            <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap gap-x-8 gap-y-2 text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
              <span>Self-paced</span>
              {course.stats.stagesCount > 0 && <span>{course.stats.stagesCount} stages</span>}
              {course.stats.modulesCount > 0 && <span>{course.stats.modulesCount} modules</span>}
              {course.stats.submodulesCount > 0 && <span>{course.stats.submodulesCount} submodules</span>}
              {course.stats.videoLecturesCount > 0 && (
                <span>{course.stats.videoLecturesCount} video lectures</span>
              )}
              {course.stats.learningResourcesCount > 0 && (
                <span>{course.stats.learningResourcesCount} resources</span>
              )}
              {course.stats.quizzesCount > 0 && <span>{course.stats.quizzesCount} quizzes</span>}
              {course.totalDurationSeconds > 0 && (
                <span>{formatDuration(course.totalDurationSeconds)} video</span>
              )}
              {course.lastReviewedDate && <span>Reviewed {course.lastReviewedDate}</span>}
            </div>
          </div>

          {/* Overview */}
          {(course.detailedOverview || course.shortDescription) && (
            <section className="space-y-4">
              <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                Course overview
              </h2>
              <p className="text-[16px] leading-[1.72] text-[var(--mw-ink-muted)] max-w-[68ch] whitespace-pre-line">
                {course.detailedOverview ?? course.shortDescription}
              </p>
            </section>
          )}

          {/* Learning outcomes */}
          {course.outcomes.length > 0 && (
            <section className="space-y-5 pt-8 border-t border-[var(--mw-border)]">
              <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                Learning outcomes
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
                {course.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-3 text-[15px] text-[var(--mw-ink-muted)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--mw-gold)] shrink-0 mt-1" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Skills & Tools */}
          {(course.skills.length > 0 || course.toolsTechnologies.length > 0) && (
            <section className="space-y-6 pt-8 border-t border-[var(--mw-border)]">
              {course.skills.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                    Skills covered
                  </h2>
                  <p className="text-[15px] leading-[1.7] text-[var(--mw-ink-muted)]">
                    {course.skills.join("  ·  ")}
                  </p>
                </div>
              )}
              {course.toolsTechnologies.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">
                    Tools &amp; technologies
                  </h3>
                  <p className="text-[14.5px] leading-[1.7] text-[var(--mw-ink-muted)]">
                    {course.toolsTechnologies.join("  ·  ")}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Prerequisites, Audience, Careers */}
          {(course.prerequisites.length > 0 ||
            course.targetAudience.length > 0 ||
            course.careerOpportunities.length > 0) && (
            <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[var(--mw-border)]">
              {course.prerequisites.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">Prerequisites</h3>
                  <ul className="space-y-2 text-[14.5px] text-[var(--mw-ink-muted)]">
                    {course.prerequisites.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {course.targetAudience.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">Who it is for</h3>
                  <ul className="space-y-2 text-[14.5px] text-[var(--mw-ink-muted)]">
                    {course.targetAudience.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
              {course.careerOpportunities.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-[15px] font-semibold text-[var(--mw-ink)]">Career pathways</h3>
                  <ul className="space-y-2 text-[14.5px] text-[var(--mw-ink-muted)]">
                    {course.careerOpportunities.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* Dynamic Curriculum */}
          <section className="space-y-5 pt-8 border-t border-[var(--mw-border)]">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                Curriculum
              </h2>
              {course.syllabusPdfUrl && (
                <a
                  href={course.syllabusPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:underline"
                >
                  <Download className="w-4 h-4" /> Download syllabus
                </a>
              )}
            </div>

            {course.modules.length === 0 ? (
              <p className="text-[15px] text-[var(--mw-ink-muted)] py-6 border-y border-[var(--mw-border)]">
                Curriculum modules and learning materials are being finalized and will appear here
                once uploaded.
              </p>
            ) : (
              <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
                {course.modules.map((mod) => (
                  <details key={mod.id} open className="group py-5">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-medium text-[17px] text-[var(--mw-ink)] [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="text-[var(--mw-gold)] tabular text-[13.5px] font-medium mr-2.5">
                          {String(mod.position).padStart(2, "0")}
                        </span>
                        {mod.title}
                      </span>
                      <span className="inline-flex items-center gap-3 shrink-0">
                        <span className="text-[13px] font-normal text-[var(--mw-ink-subtle)] tabular">
                          {mod.submodules.length} submodules
                        </span>
                        <ChevronDown className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-open:rotate-180" />
                      </span>
                    </summary>
                    <ul className="mt-4 pl-7 space-y-2.5">
                      {mod.submodules.map((sm) => (
                        <li
                          key={sm.id}
                          className="flex items-center justify-between gap-4 text-[14.5px] text-[var(--mw-ink-muted)]"
                        >
                          <span className="inline-flex items-center gap-2.5 min-w-0">
                            {access.allowed ? (
                              <PlayCircle className="w-4 h-4 text-[var(--mw-gold)] shrink-0" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)] shrink-0" aria-label="Locked until enrolled" />
                            )}
                            <span className="truncate">{sm.title}</span>
                          </span>
                          {sm.durationSeconds > 0 && (
                            <span className="text-[12.5px] tabular text-[var(--mw-ink-subtle)] shrink-0">
                              {formatDuration(sm.durationSeconds)}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            )}
          </section>

          {/* Course FAQs */}
          {course.faqs.length > 0 && (
            <section className="space-y-5 pt-8 border-t border-[var(--mw-border)]">
              <h2 className="text-[26px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
                Frequently asked questions
              </h2>
              <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
                {course.faqs.map((faq) => (
                  <details key={faq.q} className="group py-5">
                    <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[16.5px] font-medium text-[var(--mw-ink)] [&::-webkit-details-marker]:hidden">
                      <span>{faq.q}</span>
                      <ChevronDown className="w-4 h-4 text-[var(--mw-ink-subtle)] shrink-0 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 pr-8 text-[15px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[65ch]">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right sticky enrollment / summary panel */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 space-y-6 shadow-[0_20px_50px_-30px_rgba(17,17,17,0.14)] dark:shadow-[0_20px_50px_-30px_rgba(0,0,0,0.65)]">
            <div className="space-y-1.5">
              <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">Program fee ({course.currency})</p>
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <p className="text-[32px] font-medium tabular tracking-[-0.03em] text-[var(--mw-ink)]">
                  {course.sellingPricePaise !== null
                    ? formatINR(course.sellingPricePaise)
                    : "Pricing TBA"}
                </p>
                {course.originalPricePaise !== null &&
                  course.sellingPricePaise !== null &&
                  course.originalPricePaise > course.sellingPricePaise && (
                    <>
                      <p className="text-[14px] text-[var(--mw-ink-subtle)] line-through tabular">
                        {formatINR(course.originalPricePaise)}
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] text-[11.5px] font-semibold tabular">
                        Save{" "}
                        {Math.round(
                          ((course.originalPricePaise - course.sellingPricePaise) /
                            course.originalPricePaise) *
                            100
                        )}
                        %
                      </span>
                    </>
                  )}
              </div>
            </div>

            <div className="space-y-3">
              {isEnrolled && firstLesson ? (
                <Link
                  href={`/learn/${course.slug}/${firstLesson.id}`}
                  className="w-full h-[48px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-92 transition-opacity"
                >
                  Continue Learning <ArrowRight className="w-4 h-4" />
                </Link>
              ) : isEnrolled ? (
                <>
                  <Link
                    href="/my-learning"
                    className="w-full h-[48px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-92 transition-opacity"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Enrolled — My Learning
                  </Link>
                  <p className="text-[12.5px] text-[var(--mw-ink-muted)] text-center">
                    Modules and learning materials are being finalized and will unlock here once uploaded.
                  </p>
                </>
              ) : canEnroll ? (
                <Link
                  href={access.userId ? `/checkout/${course.slug}` : `/login?next=/checkout/${course.slug}`}
                  className="w-full h-[48px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-92 transition-opacity"
                >
                  Enroll Now <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full h-[48px] rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-subtle)] text-[14.5px] font-medium cursor-not-allowed"
                >
                  {course.status === "coming_soon" ? "Coming Soon" : "Enrollment not open yet"}
                </button>
              )}
              <p className="text-[12.5px] text-[var(--mw-ink-subtle)] text-center">
                All modules, resources, assessment, reassessment &amp; certificate included.
              </p>
              <WishlistButton
                courseId={course.id}
                courseSlug={course.slug}
                initialSaved={isSaved}
                isSignedIn={Boolean(access.userId)}
              />
            </div>

            <dl className="pt-5 border-t border-[var(--mw-border)] space-y-3 text-[13.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--mw-ink-subtle)]">Format</dt>
                <dd className="text-[var(--mw-ink)] font-medium">Self-paced</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--mw-ink-subtle)]">Difficulty</dt>
                <dd className="text-[var(--mw-ink)] font-medium">{course.difficultyLabel}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--mw-ink-subtle)]">Language</dt>
                <dd className="text-[var(--mw-ink)] font-medium">{course.language}</dd>
              </div>
              {course.accessValidity && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--mw-ink-subtle)]">Access</dt>
                  <dd className="text-[var(--mw-ink)] font-medium">{course.accessValidity}</dd>
                </div>
              )}
              {course.instructor.name && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--mw-ink-subtle)]">Instructor</dt>
                  <dd className="text-[var(--mw-ink)] font-medium text-right">
                    {course.instructor.name}
                  </dd>
                </div>
              )}
            </dl>

            <div className="pt-4 border-t border-[var(--mw-border)] flex items-start gap-2.5 text-[13px] text-[var(--mw-ink-subtle)]">
              <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)] shrink-0 mt-0.5" />
              <span>
                {course.certificateEligible && course.certificateTitle
                  ? course.certificateTitle
                  : "Certification details will be finalized prior to launch."}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
