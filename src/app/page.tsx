import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SignatureHero } from "@/components/home/SignatureHero";
import { SubjectExplorer } from "@/components/home/SubjectExplorer";
import { LearningPreview } from "@/components/home/LearningPreview";
import { EditorialFaq } from "@/components/home/EditorialFaq";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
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

  const activeCategorySlugs = new Set(courses.map((c) => c.categorySlug));
  const activeSchoolIds = new Set(courses.map((c) => c.schoolId).filter(Boolean));
  const visibleCategories = categories.filter((cat) => activeCategorySlugs.has(cat.slug));
  const visibleSchools = schools.filter((s) => activeSchoolIds.has(s.id));

  return (
    <>
      {/* 1 & 2 — Floating Liquid Glass Nav + Signature Optical Crystal Hero */}
      <SignatureHero variant="crystal" />

      {/* 3 — Dynamic Course Discovery (strictly from Supabase — zero hardcoded courses) */}
      <section
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 border-t border-[var(--mw-border)]"
        aria-labelledby="discover-heading"
      >
        <ScrollReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-12">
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
        </ScrollReveal>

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
                Courses across our academic schools will appear here once curriculum materials are
                finalized and open for enrolment.
              </p>
            </div>

            {visibleSchools.length > 0 && (
              <div className="lg:col-span-7 divide-y divide-[var(--mw-border)] border-t lg:border-t-0 border-[var(--mw-border)]">
                {visibleSchools.map((school, idx) => (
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
        ) : (
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 -mx-5 px-5 md:mx-0 md:px-0">
            {courses.map((course) => (
              <article
                key={course.id}
                className="group min-w-[84vw] sm:min-w-[62vw] md:min-w-0 snap-start flex flex-col"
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

      {/* 4 — Dynamic Subject Exploration (only categories with available courses) */}
      {visibleCategories.length > 0 && (
        <SubjectExplorer categories={visibleCategories} courses={courses} />
      )}

      {/* 5 — Interactive Learning Workspace Preview */}
      <LearningPreview />

      {/* 6 — How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-24 border-t border-[var(--mw-border)] scroll-mt-24"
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
                className="py-9 sm:py-11 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-8 items-baseline"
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
        className="w-full bg-[#080809] text-[#F7F6F2] py-16 sm:py-22 lg:py-26"
        aria-labelledby="certification-showcase-heading"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-7 space-y-7">
            <p className="text-[13.5px] font-medium text-[#BD9953]">Verifiable certification</p>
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

          <div className="lg:col-span-5 lg:border-l lg:border-[#292929] lg:pl-12 space-y-8">
            <div className="space-y-2 pb-6 border-b border-[#292929]">
              <h3 className="text-[16px] font-medium text-[#F7F7F5]">Earned by assessment</h3>
              <p className="text-[14.5px] leading-[1.6] text-[#B5B5B5]">
                Complete required course stages and satisfy the course assessment criteria to
                qualify for certification.
              </p>
            </div>
            <div className="space-y-2 pb-6 border-b border-[#292929]">
              <h3 className="text-[16px] font-medium text-[#F7F7F5]">Permanent verification</h3>
              <p className="text-[14.5px] leading-[1.6] text-[#B5B5B5]">
                Issued certificates carry a unique identifier and scannable QR link that confirm
                current validity online.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="text-[16px] font-medium text-[#F7F7F5]">Transparent terms</h3>
              <p className="text-[14.5px] leading-[1.6] text-[#B5B5B5]">
                All course fees, syllabus outlines, and certification criteria are clearly
                displayed in INR before enrolment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8 — Typographic FAQ Accordion */}
      <EditorialFaq />
    </>
  );
}
