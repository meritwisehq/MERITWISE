import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MeritHero } from "@/components/home/MeritHero";
import { ExploreByDomain } from "@/components/home/ExploreByDomain";
import { LearningPreview } from "@/components/home/LearningPreview";
import { EditorialFaq } from "@/components/home/EditorialFaq";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseArtwork } from "@/components/courses/CourseArtwork";
import { BrandMark } from "@/components/glass/BrandMark";
import { GoldAccent } from "@/components/brand/GoldAccent";
import { getCategories, getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Choose your course.",
    body: "Explore the curriculum, learning outcomes and assessment requirements before enrolling.",
  },
  {
    num: "02",
    title: "Learn at your pace.",
    body: "Access your lessons, study materials and personal learning workspace after payment.",
  },
  {
    num: "03",
    title: "Complete your assessment.",
    body: "Finish the required lessons and demonstrate your understanding through the included assessment.",
  },
  {
    num: "04",
    title: "Earn your certificate.",
    body: "Pass the assessment to unlock your personalised, verifiable certificate of completion.",
  },
];

export default async function HomePage() {
  const [{ courses }, categories, schools] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
    getSchools(),
  ]);

  const featuredCourses = courses.slice(0, 6);
  const activeSchoolIds = new Set(courses.map((c) => c.schoolId).filter(Boolean));
  const visibleSchools = schools.filter((s) => activeSchoolIds.has(s.id));

  return (
    <>
      {/* 01 — Brand-centric dimensional hero */}
      <MeritHero />

      {/* Sliding porcelain sheet transition into the course catalogue & remaining sections */}
      <div className="relative z-10 -mt-7 sm:-mt-10 rounded-t-[24px] sm:rounded-t-[36px] lg:rounded-t-[48px] bg-[var(--mw-bg)] border-t border-white/75 dark:border-white/10 shadow-[0_-18px_48px_-24px_rgba(17,16,14,0.12)] dark:shadow-[0_-18px_48px_-20px_rgba(0,0,0,0.65)]">
      {/* 02 — Explore courses (strictly database-driven with adaptive count layouts) */}
      <section
        className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28"
        aria-labelledby="discover-heading"
      >
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14">
            <div className="space-y-3 max-w-[640px]">
              <h2
                id="discover-heading"
                className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
                style={{ fontSize: "clamp(36px, 4.4vw, 62px)" }}
              >
                What would you like to learn?
              </h2>
              <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[500px]">
                Discover self-paced courses designed around practical skills and measurable
                outcomes.
              </p>
            </div>
            <Link
              href="/courses"
              className="group inline-flex items-center gap-1.5 min-h-[44px] text-[15px] font-medium text-[var(--mw-ink)] shrink-0"
            >
              <span className="mw-link-underline">Explore all courses</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </ScrollReveal>

        {featuredCourses.length === 0 ? (
          <div className="border-y border-[var(--mw-border)] py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                Academic catalogue
              </p>
              <h3 className="font-editorial text-[30px] sm:text-[36px] leading-[1.1] text-[var(--mw-ink)]">
                Courses are in preparation.
              </h3>
              <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)] max-w-[420px]">
                Published courses will appear here once curriculum materials are finalised and open
                for enrolment.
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
                      <p className="text-[14px] text-[var(--mw-ink-muted)]">{school.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : featuredCourses.length === 1 ? (
          <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-[26px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
            <Link
              href={`/course/${featuredCourses[0]!.slug}`}
              className="lg:col-span-7 block overflow-hidden"
              aria-label={`View course: ${featuredCourses[0]!.title}`}
            >
              <CourseArtwork
                src={featuredCourses[0]!.coverImage}
                alt={featuredCourses[0]!.title}
                categoryName={featuredCourses[0]!.categoryName}
                courseCode={featuredCourses[0]!.courseCode}
                className="h-full"
                imageClassName="group-hover:scale-[1.03]"
              />
            </Link>
            <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {featuredCourses[0]!.categoryName}
                  </span>
                  <span className="text-[var(--mw-ink-subtle)] tabular">
                    {featuredCourses[0]!.difficultyLabel}
                  </span>
                </div>
                <h3 className="text-[26px] sm:text-[32px] font-medium tracking-[-0.03em] leading-[1.15] text-[var(--mw-ink)]">
                  {featuredCourses[0]!.title}
                </h3>
                <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)] line-clamp-4">
                  {featuredCourses[0]!.shortDescription ?? featuredCourses[0]!.subtitle}
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] text-[var(--mw-ink-subtle)] tabular">
                  {featuredCourses[0]!.stats.modulesCount > 0 && (
                    <span>
                      {featuredCourses[0]!.stats.modulesCount}{" "}
                      {featuredCourses[0]!.stats.modulesCount === 1 ? "module" : "modules"}
                    </span>
                  )}
                  {featuredCourses[0]!.totalDurationSeconds > 0 && (
                    <span>{formatDuration(featuredCourses[0]!.totalDurationSeconds)}</span>
                  )}
                  <span>{featuredCourses[0]!.language}</span>
                </div>
              </div>
              <div className="pt-6 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] text-[var(--mw-ink-subtle)]">Course fee</p>
                  <p className="text-[22px] font-semibold tabular text-[var(--mw-ink)]">
                    {featuredCourses[0]!.status === "coming_soon"
                      ? "Coming soon"
                      : featuredCourses[0]!.sellingPricePaise !== null &&
                          featuredCourses[0]!.sellingPricePaise > 0
                        ? formatINR(featuredCourses[0]!.sellingPricePaise)
                        : "Pricing TBA"}
                  </p>
                </div>
                <Link
                  href={`/course/${featuredCourses[0]!.slug}`}
                  className="h-[50px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span>View course</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </article>
        ) : featuredCourses.length === 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} headingAs="h3" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-8">
            {featuredCourses.map((course) => (
              <CourseCard key={course.id} course={course} headingAs="h3" />
            ))}
          </div>
        )}
      </section>

      {/* 03 — Explore by domain (database-driven; hidden when no eligible domains exist) */}
      <ExploreByDomain categories={categories} courses={courses} />

      {/* 04 — The MERITWISE learning experience */}
      <LearningPreview />

      {/* 05 — How it works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28 border-t border-[var(--mw-border)] scroll-mt-24"
        aria-labelledby="how-heading"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-4 lg:sticky lg:top-28 self-start space-y-5">
            <h2
              id="how-heading"
              className="font-editorial font-normal tracking-[-0.025em] leading-[1.05] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(36px, 4.2vw, 56px)" }}
            >
              From enrolment to <em className="italic">achievement</em>.
            </h2>
            <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)] max-w-[340px]">
              One enrolment unlocks your structured learning workspace, included assessment, and
              verifiable certificate upon passing.
            </p>
            <div className="pt-1">
              <Link
                href="/how-it-works"
                className="group inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[var(--mw-ink)] min-h-[44px]"
              >
                <span className="mw-link-underline">See how it works</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Link>
            </div>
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
                    className="font-medium tracking-[-0.025em] leading-[1.15] text-[var(--mw-ink)]"
                    style={{ fontSize: "clamp(22px, 2.4vw, 32px)" }}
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

      {/* 06 — Dark editorial Certification statement (NO sample certificate) */}
      <section
        className="w-full bg-[#111210] text-[#F8F7F4] py-20 sm:py-28 lg:py-32"
        aria-labelledby="certification-showcase-heading"
      >
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7 space-y-7">
            <p className="text-[13.5px] font-medium text-[#D2AF68]">
              Certification &amp; verification
            </p>
            <h2
              id="certification-showcase-heading"
              className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[#F8F7F4]"
              style={{ fontSize: "clamp(40px, 5vw, 72px)" }}
            >
              Your achievement, <em className="italic">verified</em>.
            </h2>
            <p className="text-[17px] sm:text-[18.5px] leading-[1.65] text-[#B8B8B4] max-w-[540px]">
              Complete your course and pass the final assessment to earn a personalised certificate
              of completion that can be verified online.
            </p>

            <ul className="flex flex-wrap gap-x-8 gap-y-3 pt-1 text-[14.5px] text-[#EACF98]">
              <li className="inline-flex items-center gap-2">
                <GoldAccent variant="bullet" className="text-[#D2AF68]" />
                Unique credential ID
              </li>
              <li className="inline-flex items-center gap-2">
                <GoldAccent variant="bullet" className="text-[#D2AF68]" />
                QR-enabled verification
              </li>
              <li className="inline-flex items-center gap-2">
                <GoldAccent variant="bullet" className="text-[#D2AF68]" />
                Downloadable digital certificate
              </li>
            </ul>

            <div className="pt-3 flex flex-wrap items-center gap-6">
              <Link
                href="/certification"
                className="group inline-flex items-center justify-center gap-2.5 h-[52px] px-7 rounded-full bg-[#F8F7F4] text-[#111210] text-[15px] font-medium hover:opacity-92 transition-all active:scale-[0.985]"
              >
                <span>Explore certification</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.8}
                />
              </Link>
              <Link
                href="/verify"
                className="inline-flex items-center min-h-[44px] text-[15px] font-medium text-[#F8F7F4]"
              >
                <span className="mw-link-underline">Verify a certificate</span>
              </Link>
            </div>
          </div>

          {/* Restrained metallic gold monogram emblem — zero sample certificate */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div
              className="relative w-full max-w-[360px] aspect-square rounded-[32px] border border-white/10 flex flex-col items-center justify-center gap-6 p-10"
              style={{
                background:
                  "radial-gradient(circle at 50% 38%, rgba(210, 175, 104, 0.16) 0%, rgba(17, 18, 16, 0.92) 68%)",
                boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
              }}
            >
              <BrandMark size="lg" variant="gold" showWordmark={false} />
              <div className="text-center space-y-1.5">
                <p className="text-[13px] font-semibold tracking-[0.26em] text-[#F8F7F4]">
                  MERITWISE
                </p>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-[#B8B8B4]">
                  Axiomis Technologies
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 07 — Frequently asked questions */}
      <EditorialFaq />

      {/* 08 — Closing CTA */}
      <section className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 py-24 sm:py-32 lg:py-36 border-t border-[var(--mw-border)] text-center">
        <ScrollReveal>
          <div className="max-w-[680px] mx-auto space-y-8">
            <h2
              className="font-editorial font-normal tracking-[-0.025em] leading-[1.04] text-[var(--mw-ink)]"
              style={{ fontSize: "clamp(42px, 5.2vw, 76px)" }}
            >
              What will you learn next
              <GoldAccent variant="punctuation" className="text-[var(--mw-gold)]" />
            </h2>
            <div>
              <Link
                href="/courses"
                className="group inline-flex items-center justify-center gap-2.5 h-[54px] px-8 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15.5px] font-medium hover:opacity-92 transition-all active:scale-[0.985]"
              >
                <span>Explore courses</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.8}
                />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
      </div>
    </>
  );
}
