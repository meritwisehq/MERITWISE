import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SignatureHero } from "@/components/home/SignatureHero";
import { SubjectExplorer } from "@/components/home/SubjectExplorer";
import { LearningPreview } from "@/components/home/LearningPreview";
import { EditorialFaq } from "@/components/home/EditorialFaq";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { formatDuration, formatINR } from "@/lib/format";

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Choose your course.",
    body: "Browse structured disciplines built around practical foundations. Open any lesson right away without entering a card or creating a subscription.",
  },
  {
    num: "02",
    title: "Learn at your own pace.",
    body: "Study across video lessons, audio briefings, downloadable PDF notes, slides, and personal notes. Every lesson remains free.",
  },
  {
    num: "03",
    title: "Complete your assessment.",
    body: "When you are ready to validate your understanding, opt into the timed assessment. Optional payment happens only here.",
  },
  {
    num: "04",
    title: "Earn your certificate.",
    body: "Upon passing, receive a personalized digital credential with a unique ID and permanent public verification link.",
  },
];

export default async function HomePage() {
  const { courses } = await getPublishedCourses();

  return (
    <>
      {/* 1 & 2 — Navigation (fixed in layout) + Signature Optical Crystal Hero */}
      <SignatureHero variant="crystal" />

      {/* 3 — Course Discovery */}
      <section
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)]"
        aria-labelledby="discover-heading"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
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

        {/* Horizontal snap scroll on small screens, refined editorial grid on desktop */}
        <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-4 md:pb-0 -mx-5 px-5 md:mx-0 md:px-0">
          {courses.map((course) => (
            <article
              key={course.id}
              className="group min-w-[84vw] sm:min-w-[62vw] md:min-w-0 snap-start flex flex-col"
            >
              <Link
                href={`/course/${course.slug}`}
                className="relative aspect-[16/9] w-full overflow-hidden rounded-[14px] bg-[var(--mw-bg-alt)] block"
              >
                {course.coverImage ? (
                  <img
                    src={course.coverImage}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                  />
                ) : (
                  <div className="w-full h-full flex items-end p-5">
                    <span className="text-[13px] text-[var(--mw-ink-subtle)]">
                      {course.categoryName}
                    </span>
                  </div>
                )}
              </Link>

              <div className="pt-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-[13px] text-[var(--mw-ink-subtle)] mb-2">
                  <span>{course.categoryName}</span>
                  <span className="capitalize tabular">
                    {course.level} · {formatDuration(course.totalDurationSeconds)}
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

                <p className="mt-2 text-[14.5px] sm:text-[15px] leading-[1.58] text-[var(--mw-ink-muted)] flex-1">
                  {course.subtitle}
                </p>

                <div className="mt-5 pt-4 border-t border-[var(--mw-border)] flex items-center justify-between text-[13.5px]">
                  <span className="font-medium text-[var(--mw-ink)]">Free learning</span>
                  <span className="text-[var(--mw-ink-subtle)] tabular">
                    Optional cert {formatINR(course.certificationFeePaise)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4 — Subject Exploration (typographic rows + desktop hover imagery reveal) */}
      <SubjectExplorer categories={CATEGORIES} courses={courses} />

      {/* 5 — Interactive Learning Experience Preview */}
      <LearningPreview />

      {/* 6 — How It Works (numbered editorial sequence — zero 4-icon cards) */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)] scroll-mt-24"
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
              Free to study from start to finish. Certification is strictly optional and only paid
              when you choose to sit an assessment.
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

      {/* 7 — Contrasting Obsidian Certification Section (ZERO sample certificate mockup) */}
      <section
        className="w-full bg-[#090909] text-[#F7F7F5] py-24 sm:py-32 lg:py-36"
        aria-labelledby="certification-showcase-heading"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-end">
          <div className="lg:col-span-7 space-y-7">
            <p className="text-[13.5px] font-medium text-[#BD9953]">Optional certification</p>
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
                Complete required course lessons and pass the timed assessment (70% threshold by
                default) to qualify for certification.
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
              <h3 className="text-[16px] font-medium text-[#F7F7F5]">Transparent pricing</h3>
              <p className="text-[14.5px] leading-[1.6] text-[#B5B5B5]">
                Learning never requires payment. Certification fees are clearly listed per course in
                INR before you opt in.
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
