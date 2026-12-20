import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";

export const metadata = {
  title: "About MERITWISE",
  description:
    "MERITWISE is a digital learning and professional certification platform owned and operated by AXIOMIS TECHNOLOGIES.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES = [
  {
    num: "01",
    title: "Thoughtfully structured learning.",
    body: "Every course is organised into clear modules, lessons and study materials so learners can focus on understanding rather than navigating clutter.",
  },
  {
    num: "02",
    title: "Practical understanding.",
    body: "Courses pair video lessons, audio briefings, readable PDF notes and assessments that reinforce foundational and applied skills.",
  },
  {
    num: "03",
    title: "Verifiable achievement.",
    body: "Issued certificates include unique credential IDs and online verification links that confirm current status without exposing private learner records.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 lg:px-12 py-12 sm:py-20 space-y-20 sm:space-y-24">
      {/* 01 — Brand statement */}
      <header className="max-w-[760px] space-y-5">
        <p className="text-[13px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          About MERITWISE
        </p>
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(42px, 5vw, 72px)" }}
        >
          Built for the way you <em className="italic">learn</em>.
        </h1>
        <p className="text-[18px] sm:text-[20px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[600px]">
          MERITWISE is a digital learning and professional certification platform owned and operated
          by AXIOMIS TECHNOLOGIES.
        </p>
      </header>

      {/* 02 — Our purpose */}
      <section className="pt-12 border-t border-[var(--mw-border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-4">
          <h2 className="text-[14px] font-medium text-[var(--mw-ink-subtle)]">Our purpose</h2>
        </div>
        <div className="lg:col-span-8 space-y-5 text-[17px] sm:text-[19px] leading-[1.68] text-[var(--mw-ink)] max-w-[64ch]">
          <p>
            Learning should be structured, accessible and purposeful. MERITWISE brings courses,
            study materials, assessments and verifiable achievements together in a single learning
            experience.
          </p>
          <p className="text-[16px] text-[var(--mw-ink-muted)]">
            Every course follows a transparent, all-inclusive model: one payment covers the
            curriculum, study materials, progress tracking, required assessment, reassessment under
            published rules, and the Certificate of Completion upon passing.
          </p>
        </div>
      </section>

      {/* 03 — Our approach */}
      <section className="pt-12 border-t border-[var(--mw-border)] space-y-10">
        <h2 className="font-editorial text-[34px] sm:text-[44px] leading-[1.08] text-[var(--mw-ink)]">
          Our approach.
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PRINCIPLES.map((p) => (
            <div
              key={p.num}
              className="pt-6 border-t border-[var(--mw-border-strong)] space-y-3"
            >
              <span className="text-[13px] font-medium tabular text-[var(--mw-gold)]">{p.num}</span>
              <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                {p.title}
              </h3>
              <p className="text-[15px] leading-[1.65] text-[var(--mw-ink-muted)]">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 04 — The organisation behind MERITWISE */}
      <section
        id="trust"
        className="scroll-mt-28 rounded-[26px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8"
      >
        <div className="space-y-5 max-w-[560px]">
          <div className="inline-flex items-start gap-3.5">
            <BrandMark size="md" variant="auto" showWordmark={false} className="mt-0.5 shrink-0" />
            <div className="leading-none">
              <p className="text-[20px] font-semibold tracking-[0.2em] text-[var(--mw-ink)]">
                MERITWISE.
              </p>
              <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
                A PRODUCT OF AXIOMIS TECHNOLOGIES
              </p>
            </div>
          </div>
          <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)]">
            MERITWISE operates as a digital learning product of AXIOMIS TECHNOLOGIES. It is not a
            separate legal entity. Payments, credentials and learner records are operated under
            AXIOMIS TECHNOLOGIES policies.
          </p>
        </div>

        <a
          href="https://www.axiomis.in"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-[50px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[14.5px] font-medium text-[var(--mw-ink)] hover:border-[var(--mw-ink)] transition-colors shrink-0"
        >
          <span>Visit AXIOMIS TECHNOLOGIES</span>
          <span aria-hidden="true">↗</span>
        </a>
      </section>

      {/* 05 — Trust and support */}
      <section
        id="security"
        className="scroll-mt-28 pt-10 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-6"
      >
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[15px] font-medium text-[var(--mw-ink)]">
          <Link href="/help" className="mw-link-underline">
            Help Centre
          </Link>
          <Link href="/verify" className="mw-link-underline">
            Verify a certificate
          </Link>
          <Link href="/terms#legal-information" className="mw-link-underline">
            Legal information
          </Link>
        </div>
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] hover:opacity-80"
        >
          <span>Explore courses</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
