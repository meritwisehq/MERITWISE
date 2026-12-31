import React from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { BrandMark } from "@/components/glass/BrandMark";

export const metadata = {
  title: "Certification",
  description:
    "Eligibility, assessment rules, passing criteria, reassessment, certificate issuance, download, corrections, and verification on MERITWISE.",
  alternates: { canonical: "/certification" },
};

const QUALIFY_STEPS = [
  { num: "01", title: "Complete the required lessons.", desc: "Work through every mandatory lesson in your enrolled course." },
  { num: "02", title: "Pass the final assessment.", desc: "Meet the course's published passing score under its assessment rules." },
  { num: "03", title: "Unlock your certificate.", desc: "Download your personalised certificate and share its verification ID." },
];

const CREDENTIAL_FIELDS = [
  "Recipient name",
  "Course name",
  "Date of issue",
  "Unique credential ID",
  "QR-enabled verification",
  "Online verification link",
];

export default function CertificationPage() {
  const cert = getPublicPage("/certification")!;
  const certPolicy = getPublicPage("/certification-policy")!;
  const assessment = getPublicPage("/assessment-policy")!;
  const integrity = getPublicPage("/academic-integrity")!;

  const policyAccordions = [
    ...cert.sections,
    ...assessment.sections.map((s, idx) => ({
      ...s,
      anchor: idx === 0 ? "assessment" : `assessment-${s.anchor}`,
    })),
    ...certPolicy.sections.map((s) => ({
      ...s,
      anchor: `policy-${s.anchor}`,
    })),
    ...integrity.sections.map((s, idx) => ({
      ...s,
      anchor: idx === 0 ? "integrity" : `integrity-${s.anchor}`,
    })),
  ];

  return (
    <div className="space-y-20 sm:space-y-24 pb-20">
      {/* Introduction */}
      <header className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 pt-12 sm:pt-20 space-y-6">
        <p className="text-[13px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Certification
        </p>
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[var(--mw-ink)] max-w-[760px]"
          style={{ fontSize: "clamp(42px, 5vw, 72px)" }}
        >
          Earned through learning.
          <br />
          Verified with <em className="italic">confidence</em>.
        </h1>
        <p className="text-[17.5px] sm:text-[18.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[580px]">
          A MERITWISE Certificate of Completion recognises your successful completion of a course
          and its required assessment.
        </p>
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <Link
            href="/verify"
            className="group inline-flex items-center justify-center gap-2 h-[52px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium hover:opacity-92 transition-opacity"
          >
            <span>Verify a certificate</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center h-[52px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[15px] font-medium text-[var(--mw-ink)] hover:border-[var(--mw-ink)] transition-colors"
          >
            Explore courses
          </Link>
        </div>
      </header>

      {/* Section 01 — How you qualify */}
      <section className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 pt-12 border-t border-[var(--mw-border)] space-y-10">
        <h2 className="font-editorial text-[34px] sm:text-[44px] leading-[1.08] text-[var(--mw-ink)]">
          How you qualify.
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {QUALIFY_STEPS.map((step) => (
            <li key={step.num} className="pt-6 border-t border-[var(--mw-border-strong)] space-y-3">
              <span className="text-[13px] font-medium tabular text-[var(--mw-gold)]">{step.num}</span>
              <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                {step.title}
              </h3>
              <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)]">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 02 — What your credential includes */}
      <section className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 pt-12 border-t border-[var(--mw-border)] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-editorial text-[34px] sm:text-[42px] leading-[1.08] text-[var(--mw-ink)]">
            What your credential includes.
          </h2>
          <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)] max-w-[400px]">
            Every issued certificate contains standardised fields designed for straightforward
            verification. No sample certificate is published online.
          </p>
        </div>
        <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
          {CREDENTIAL_FIELDS.map((field) => (
            <li
              key={field}
              className="py-3.5 border-b border-[var(--mw-border)] text-[16px] text-[var(--mw-ink)] flex items-center gap-3"
            >
              <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)] shrink-0" strokeWidth={1.75} />
              <span>{field}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Section 03 — Dark verification statement (zero sample certificate) */}
      <section className="w-full bg-[#111210] text-[#F8F7F4] py-16 sm:py-24">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="space-y-6 max-w-[600px]">
            <p className="text-[13px] font-medium text-[#D2AF68]">Independent verification</p>
            <h2
              className="font-editorial font-normal tracking-[-0.025em] leading-[1.04]"
              style={{ fontSize: "clamp(36px, 4.4vw, 60px)" }}
            >
              Designed to be verified.
            </h2>
            <p className="text-[16.5px] leading-[1.65] text-[#B8B8B4]">
              Credential holders, employers and institutions can confirm the current status of any
              issued MERITWISE certificate online using its unique credential ID—without signing in
              or exposing private learner data.
            </p>
            <Link
              href="/verify"
              className="group inline-flex items-center justify-center gap-2 h-[50px] px-7 rounded-full bg-[#F8F7F4] text-[#111210] text-[15px] font-medium hover:opacity-92 transition-opacity"
            >
              <span>Verify a certificate</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="flex items-center justify-center shrink-0">
            <div className="w-36 h-36 rounded-[28px] border border-white/10 bg-white/[0.03] flex items-center justify-center">
              <BrandMark size="lg" variant="gold" showWordmark={false} />
            </div>
          </div>
        </div>
      </section>

      {/* Section 04 — Assessment and credential policies (preserving all deep links & anchors) */}
      <section className="mx-auto max-w-[1000px] px-5 sm:px-8 lg:px-12 space-y-8">
        <div className="space-y-2">
          <h2 className="font-editorial text-[34px] sm:text-[42px] leading-[1.08] text-[var(--mw-ink)]">
            Assessment and credential policies.
          </h2>
          <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
            Expand any section below to review full eligibility, reassessment, integrity, privacy
            and correction rules.
          </p>
        </div>

        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {policyAccordions.map((s) => (
            <details key={s.anchor} id={s.anchor} className="group scroll-mt-28 py-5">
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[17px] font-medium text-[var(--mw-ink)] min-h-[36px]">
                <span>{s.heading}</span>
                <ChevronDown
                  className="w-4 h-4 text-[var(--mw-ink-subtle)] shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pt-3 pb-1 text-[15.5px] leading-[1.7] text-[var(--mw-ink-muted)] whitespace-pre-line max-w-[70ch]">
                {s.body}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
