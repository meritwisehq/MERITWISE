import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { MeritHero } from "@/components/home/MeritHero";
import { SubjectExplorer } from "@/components/home/SubjectExplorer";
import { DomainCourseCarousels } from "@/components/home/DomainCourseCarousels";
import { LearningPreview } from "@/components/home/LearningPreview";
import { EditorialFaq } from "@/components/home/EditorialFaq";
import { getCategories, getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Choose your course.",
    body: "Browse structured disciplines built around practical foundations across our academic schools.",
  },
  {
    num: "02",
    title: "Learn at your own pace.",
    body: "Study across video lectures, PDF textbooks, learning resources, and module quizzes on your own schedule.",
  },
  {
    num: "03",
    title: "Complete your assessment.",
    body: "Validate your understanding through module quizzes and the formal final assessment when ready.",
  },
  {
    num: "04",
    title: "Earn your certificate.",
    body: "Upon passing, receive a personalized digital credential with a unique ID and permanent public verification link.",
  },
];

export default async function HomePage() {
  const [{ courses }, categories, schools] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
    getSchools(),
  ]);

  return (
    <>
      {/* 1 — Centered architectural MERITWISE hero */}
      <MeritHero />

      {/* Sliding porcelain sheet transition into the course catalogue & remaining sections */}
      <div className="relative z-10 -mt-7 sm:-mt-10 rounded-t-[24px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-[var(--mw-bg)] border-t border-white/75 dark:border-white/10 shadow-[0_-18px_48px_-24px_rgba(17,16,14,0.12)] dark:shadow-[0_-18px_48px_-20px_rgba(0,0,0,0.65)]">

      {/* 3 — Dynamic Course Discovery (strictly from Supabase — zero hardcoded courses) */}
      <section
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 border-t border-[var(--mw-border)]"
        aria-labelledby="discover-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <h2
            id="discover-heading"
            className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)] max-w-[660px]"
            style={{ fontSize: "clamp(36px, 5vw, 68px)" }}
          >
            What would you like to learn?
          </h2>
          <Link
            href="/courses"
            className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[var(--mw-ink)] shrink-0"
          >
            <span className="mw-link-underline">Explore full catalogue</span>
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="border-y border-[var(--mw-border)] py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                Academic catalogue
              </p>
              <h3 className="text-[26px] sm:text-[32px] font-medium tracking-[-0.03em] leading-[1.1] text-[var(--mw-ink)]">
                Courses are in preparation.
              </h3>
              <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)] max-w-[420px]">
                Published programs across our schools will appear here automatically once curriculum
                materials are finalized and opened for enrollment.
              </p>
            </div>

            {schools.length > 0 && (
              <div className="lg:col-span-7 divide-y divide-[var(--mw-border)] border-t lg:border-t-0 border-[var(--mw-border)]">
                {schools.map((school, idx) => (
                  <div key={school.id} className="py-5 first:pt-0 flex items-baseline gap-5">
                    <span className="text-[12.5px] font-medium tabular text-[var(--mw-gold)] shrink-0">
                      0{idx + 1}
                    </span>
                    <div className="space-y-1">
                      <p className="text-[18px] sm:text-[20px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                        {school.name}
                      </p>
                      <p className="text-[14px] text-[var(--mw-ink-muted)]">
                        {school.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : courses.length === 1 ? (
          (() => {
            const featured = courses[0]!;
            return (
              <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center border-y border-[var(--mw-border)] py-10 sm:py-14">
                <Link
                  href={`/course/${featured.slug}`}
                  className="lg:col-span-7 relative aspect-[16/9] w-full overflow-hidden rounded-[18px] bg-[#F4F1EA] dark:bg-[var(--mw-bg-alt)] block border border-[var(--mw-border)]"
                >
                  {featured.coverImage ? (
                    <img
                      src={featured.coverImage}
                      alt={featured.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-8 sm:p-10">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[12px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                          {featured.courseCode ?? "PROGRAM"}
                        </span>
                        <MeritwiseAccent className="h-[10px] w-auto" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-[12.5px] uppercase tracking-[0.14em] text-[var(--mw-ink-subtle)]">
                          {featured.schoolName ?? featured.categoryName}
                        </p>
                        <p className="font-editorial text-[34px] sm:text-[42px] leading-[1.05] text-[var(--mw-ink)]">
                          {featured.title}
                        </p>
                      </div>
                    </div>
                  )}
                </Link>

                <div className="lg:col-span-5 space-y-6">
                  <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[var(--mw-ink-subtle)]">
                    <MeritwiseAccent className="h-[6px] w-auto" />
                    <span>{featured.categoryName}</span>
                    <span>·</span>
                    <span className="tabular">
                      {featured.difficultyLabel}
                      {featured.totalDurationSeconds > 0
                        ? ` · ${formatDuration(featured.totalDurationSeconds)}`
                        : ""}
                    </span>
                  </div>

                  <h3
                    className="font-medium tracking-[-0.035em] leading-[1.08] text-[var(--mw-ink)]"
                    style={{ fontSize: "clamp(28px, 3.2vw, 42px)" }}
                  >
                    <Link
                      href={`/course/${featured.slug}`}
                      className="hover:opacity-80 transition-opacity"
                    >
                      {featured.title}
                    </Link>
                  </h3>

                  <p className="text-[15.5px] sm:text-[16.5px] leading-[1.64] text-[var(--mw-ink-muted)] max-w-[46ch]">
                    {featured.shortDescription ?? featured.subtitle}
                  </p>

                  <div className="pt-4 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[22px] font-medium tabular tracking-[-0.02em] text-[var(--mw-ink)]">
                        {featured.status === "coming_soon"
                          ? "Coming Soon"
                          : featured.sellingPricePaise !== null
                            ? formatINR(featured.sellingPricePaise)
                            : "Pricing TBA"}
                      </p>
                      <p className="text-[12.5px] text-[var(--mw-ink-subtle)] tabular">
                        {featured.stats.modulesCount > 0
                          ? `${featured.stats.modulesCount} ${featured.stats.modulesCount === 1 ? "module" : "modules"} · All-inclusive`
                          : "Self-paced · All-inclusive"}
                      </p>
                    </div>
                    <Link
                      href={`/course/${featured.slug}`}
                      className="mw-pill-cta group/btn inline-flex items-center gap-3 h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium"
                    >
                      <span>View course</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })()
        ) : (
          <div
            className={
              courses.length === 2
                ? "grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10"
                : "flex gap-6 sm:gap-8 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 scroll-pl-5 sm:scroll-pl-8 lg:scroll-pl-12"
            }
          >
            {courses.map((course) => (
              <article
                key={course.id}
                className={
                  courses.length === 2
                    ? "group flex flex-col"
                    : "group shrink-0 w-[84vw] sm:w-[62vw] md:w-[46%] lg:w-[42%] max-w-[620px] snap-start flex flex-col"
                }
              >
                <Link
                  href={`/course/${course.slug}`}
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] block border border-[var(--mw-border)]"
                >
                  {course.coverImage ? (
                    <img
                      src={course.coverImage}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-6">
                      <span className="font-mono text-[11.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                        {course.courseCode ?? ""}
                      </span>
                      <span className="text-[14px] font-medium text-[var(--mw-ink-muted)]">
                        {course.categoryName}
                      </span>
                    </div>
                  )}
                </Link>

                <div className="pt-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-subtle)] mb-2 gap-2">
                    <span className="truncate">{course.categoryName}</span>
                    <span className="tabular shrink-0">
                      {course.difficultyLabel}
                      {course.totalDurationSeconds > 0
                        ? ` · ${formatDuration(course.totalDurationSeconds)}`
                        : ""}
                    </span>
                  </div>

                  <h3 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--mw-ink)]">
                    <Link
                      href={`/course/${course.slug}`}
                      className="inline-flex items-start gap-1.5 group-hover:opacity-80 transition-opacity"
                    >
                      <span>{course.title}</span>
                      <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-70 group-hover:translate-x-0" />
                    </Link>
                  </h3>

                  <p className="mt-2 text-[14.5px] sm:text-[15px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1 line-clamp-3">
                    {course.shortDescription ?? course.subtitle}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-[var(--mw-ink)]">
                      {course.status === "coming_soon"
                        ? "Coming Soon"
                        : course.sellingPricePaise !== null
                          ? formatINR(course.sellingPricePaise)
                          : "Pricing TBA"}
                    </span>
                    <span className="text-[var(--mw-ink-subtle)] tabular">
                      {course.stats.modulesCount > 0
                        ? `${course.stats.modulesCount} ${course.stats.modulesCount === 1 ? "module" : "modules"}`
                        : "Self-paced"}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 4 — Dynamic Subject Exploration */}
      <SubjectExplorer categories={categories} courses={courses} />

      {/* 4b — Separate Horizontal Scrolling Section Per Domain */}
      <DomainCourseCarousels categories={categories} courses={courses} />

      {/* 5 — Interactive Learning Workspace Preview */}
      <LearningPreview />

      {/* 6 — How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 border-t border-[var(--mw-border)] scroll-mt-24"
        aria-labelledby="how-heading"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-4 lg:sticky lg:top-28 self-start space-y-5">
            <h2
              id="how-heading"
              className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(36px, 4.6vw, 62px)" }}
            >
              How it works.
            </h2>
            <p className="text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[330px]">
              Structured self-paced learning across academic schools with formal assessment and
              online credential verification.
            </p>
          </div>

          <ol className="lg:col-span-8 divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <li
                key={step.num}
                className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-8 items-baseline"
              >
                <span className="sm:col-span-2 text-[14px] font-medium tabular text-[var(--mw-gold)]">
                  {step.num}
                </span>
                <div className="sm:col-span-10 space-y-2.5">
                  <h3
                    className="font-medium tracking-[-0.03em] leading-[1.12] text-[var(--mw-ink)]"
                    style={{ fontSize: "clamp(24px, 2.8vw, 36px)" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[var(--mw-ink-muted)] max-w-[540px]">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7 — Contrasting Obsidian Certification Band (zero sample certificate graphic) */}
      <section
        className="relative w-full bg-[#090909] text-[#F7F7F5] py-16 sm:py-20 lg:py-24 overflow-hidden"
        aria-labelledby="certification-showcase-heading"
      >
        <div
          className="pointer-events-none absolute -top-40 right-0 w-[680px] h-[680px] rounded-full opacity-[0.07]"
          style={{ background: "radial-gradient(circle, #E8D5A3 0%, transparent 65%)" }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-7 space-y-7">
            <p className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[#BD9953]">
              <MeritwiseAccent className="h-[7px] w-auto" />
              <span>Verifiable certification</span>
            </p>
            <h2
              id="certification-showcase-heading"
              className="font-medium tracking-[-0.045em] leading-[1.01] text-[#F7F7F5]"
              style={{ fontSize: "clamp(38px, 5.6vw, 76px)" }}
            >
              An achievement worth sharing.
            </h2>
            <p className="text-[17px] sm:text-[19px] leading-[1.6] text-[#B5B5B5] max-w-[540px]">
              Earn a personalized certificate with a unique credential ID and online verification.
              Every issued credential can be independently confirmed by employers and institutions.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                href="/verify"
                className="group inline-flex items-center justify-center gap-2.5 h-[52px] px-7 rounded-full bg-[#F7F7F5] text-[#090909] text-[15px] font-medium hover:opacity-92 transition-all active:scale-[0.985]"
              >
                <span>Verify a certificate</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.8}
                />
              </Link>
              <Link
                href="/certification"
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[#F7F7F5]"
              >
                <span className="mw-link-underline">About certification</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/[0.1] lg:pl-12 space-y-8">
            <div className="space-y-2 pb-6 border-b border-white/[0.09]">
              <p className="text-[11.5px] font-medium tabular tracking-[0.08em] text-[#BD9953]">01</p>
              <h3 className="text-[17px] font-medium text-[#F7F7F5]">Earned by assessment</h3>
              <p className="text-[14.5px] leading-[1.62] text-[#B5B5B5]">
                Complete required course stages and satisfy the course assessment criteria to
                qualify for certification.
              </p>
            </div>
            <div className="space-y-2 pb-6 border-b border-white/[0.09]">
              <p className="text-[11.5px] font-medium tabular tracking-[0.08em] text-[#BD9953]">02</p>
              <h3 className="text-[17px] font-medium text-[#F7F7F5]">Permanent verification</h3>
              <p className="text-[14.5px] leading-[1.62] text-[#B5B5B5]">
                Issued certificates carry a unique identifier and scannable QR link that confirm
                current validity online.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-[11.5px] font-medium tabular tracking-[0.08em] text-[#BD9953]">03</p>
              <h3 className="text-[17px] font-medium text-[#F7F7F5]">Transparent terms</h3>
              <p className="text-[14.5px] leading-[1.62] text-[#B5B5B5]">
                All published course fees, syllabus outlines, and certification criteria are clearly
                displayed in INR before enrollment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 — Typographic FAQ Accordion */}
      <EditorialFaq />

      {/* 9 — Academic Schools Overview */}
      {schools.length > 0 && (
        <section
          className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 border-t border-[var(--mw-border)]"
          aria-labelledby="schools-heading"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                <MeritwiseAccent className="h-[6.5px] w-auto" />
                <span>Academic schools</span>
              </p>
              <h2
                id="schools-heading"
                className="font-medium tracking-[-0.04em] leading-[1.04] text-[var(--mw-ink)]"
                style={{ fontSize: "clamp(34px, 4.4vw, 58px)" }}
              >
                Built around core disciplines.
              </h2>
            </div>
            <Link
              href="/schools"
              className="mw-link-underline text-[15px] font-medium text-[var(--mw-ink)] shrink-0 min-h-[44px]"
            >
              Explore all schools
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-y border-[var(--mw-border)] divide-y md:divide-y-0 md:divide-x divide-[var(--mw-border)]">
            {schools.slice(0, 3).map((school, idx) => (
              <Link
                key={school.id}
                href={`/schools/${school.slug}`}
                className="group py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6 transition-colors hover:bg-[var(--mw-bg-alt)]/50"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[12.5px] font-medium tabular text-[var(--mw-gold)]">
                      0{idx + 1}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--mw-ink)]"
                      strokeWidth={1.7}
                    />
                  </div>
                  <h3 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.025em] leading-[1.2] text-[var(--mw-ink)]">
                    {school.name}
                  </h3>
                  <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
                    {school.description}
                  </p>
                </div>
                <span className="text-[12.5px] font-medium text-[var(--mw-ink-subtle)]">
                  {school.displayCategory}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 10 — The MERITWISE Standard */}
      <section
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-14 lg:py-16 border-t border-[var(--mw-border)]"
        aria-labelledby="standards-heading"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-4">
            <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              <MeritwiseAccent className="h-[6.5px] w-auto" />
              <span>Our standard</span>
            </p>
            <h2
              id="standards-heading"
              className="font-medium tracking-[-0.04em] leading-[1.04] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(32px, 3.8vw, 50px)" }}
            >
              One honest enrollment.
            </h2>
            <p className="text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[330px]">
              Clear pricing, calm tooling, and verifiable outcomes — without upsells or hidden exam
              charges.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 border-y border-[var(--mw-border)] divide-y sm:divide-y-0 divide-[var(--mw-border)]">
            {[
              {
                title: "All-inclusive INR fee",
                body: "Every module, reading note, audio briefing, assessment, and certificate is included upfront.",
              },
              {
                title: "Reassessment included",
                body: "Retake the final assessment after the published cooldown period at zero additional cost.",
              },
              {
                title: "Private study workspace",
                body: "Sync lesson progress, streaks, and personal study notes seamlessly across devices.",
              },
              {
                title: "Employer-ready verification",
                body: "Every issued credential resolves publicly by ID or QR code while keeping scores private.",
              },
            ].map((item, idx) => (
              <div
                key={item.title}
                className={`py-7 sm:py-8 ${idx % 2 === 0 ? "sm:pr-8 sm:border-r sm:border-[var(--mw-border)]" : "sm:pl-8"} ${idx >= 2 ? "sm:border-t sm:border-[var(--mw-border)]" : ""}`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <MeritwiseAccent className="h-[6px] w-auto" />
                  <h3 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-[14.5px] leading-[1.62] text-[var(--mw-ink-muted)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11 — Quiet Closing CTA Band */}
      <section
        className="w-full bg-[#F8F6F1] dark:bg-[#0D0D0C] mw-paper-grain border-t border-[var(--mw-border)] py-16 sm:py-20 lg:py-24"
        aria-labelledby="closing-cta-heading"
      >
        <div className="mx-auto max-w-[920px] px-5 sm:px-8 text-center flex flex-col items-center space-y-6">
          <p className="inline-flex items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.22em] text-[var(--mw-ink-subtle)]">
            <MeritwiseAccent className="h-[6px] w-auto" />
            <span>Begin today</span>
          </p>
          <h2
            id="closing-cta-heading"
            className="font-editorial font-normal tracking-[-0.02em] leading-[1.0] text-[#1E1C17] dark:text-[#F6F5F0]"
            style={{ fontSize: "clamp(42px, 6.2vw, 76px)" }}
          >
            Learn freely. Earn your merit.
          </h2>
          <p className="text-[16.5px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[46ch]">
            Explore our published programs and start learning at your own pace.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-6">
            <Link
              href="/courses"
              className="inline-flex items-center gap-3 h-[54px] sm:h-[56px] px-8 sm:px-9 rounded-full text-[var(--mw-ink)] font-medium text-[15px] tracking-[0.01em] border border-[rgba(25,23,20,0.12)] dark:border-[rgba(248,246,241,0.16)] bg-[rgba(255,255,255,0.56)] dark:bg-[rgba(28,27,25,0.56)] backdrop-blur-xl shadow-[0_8px_24px_-12px_rgba(20,18,15,0.1),inset_0_1px_0_rgba(255,255,255,0.82)] dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.1)]"
            >
              <span>Explore courses</span>
              <ArrowRight className="w-[15px] h-[15px] text-[var(--mw-deep-gold)] dark:text-[#E8D5A3]" strokeWidth={1.75} />
            </Link>
            <Link
              href="/for-employers"
              className="mw-link-underline text-[15px] font-medium text-[var(--mw-ink)] min-h-[44px]"
            >
              For employers
            </Link>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
