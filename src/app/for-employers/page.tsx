import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const metadata: Metadata = {
  title: "For Employers & Institutions",
  description:
    "How hiring teams, universities, and institutions independently verify MERITWISE Certificates of Completion online.",
  alternates: { canonical: "/for-employers" },
};

const STANDARDS = [
  {
    num: "01",
    title: "Instant online verification",
    body: "Enter the unique Credential ID (MW-XXXX-XXXX-XXXX) or scan the QR code printed on any certificate to verify its live status: valid, superseded, revoked, or invalid.",
  },
  {
    num: "02",
    title: "Privacy-respecting disclosures",
    body: "Public verification shows only the recipient name, course title, classification (if applicable), issue date, and issuer standing. Private scores, email, and account data are never exposed.",
  },
  {
    num: "03",
    title: "Earned strictly by assessment",
    body: "Course enrollment unlocks learning materials only. Credentials are issued exclusively after mandatory curriculum completion and passing the formal course assessment.",
  },
  {
    num: "04",
    title: "Clear credential scope",
    body: "MERITWISE issues Certificates of Completion recognizing mastery of our structured curriculum and assessment. They do not represent university credit or government accreditation.",
  },
];

export default function ForEmployersPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 py-14 sm:py-22 space-y-16">
      <header className="space-y-5 max-w-[700px]">
        <p className="inline-flex items-center gap-2.5 text-[12.5px] font-medium uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>For employers &amp; institutions</span>
        </p>
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 5vw, 64px)" }}
        >
          Verify credentials in seconds.
        </h1>
        <p className="text-[17px] sm:text-[18.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[58ch]">
          Every MERITWISE certificate carries a permanent public verification record so hiring
          teams and academic reviewers can confirm authenticity without back-and-forth emails.
        </p>
        <div className="pt-3 flex flex-wrap items-center gap-5">
          <Link href="/verify" className="group mw-btn-primary h-[52px] px-7 text-[15px]">
            <span>Open verification tool</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={1.8}
            />
          </Link>
          <Link
            href="/report-fraud"
            className="mw-link-underline text-[14.5px] font-medium text-[var(--mw-ink)] min-h-[44px]"
          >
            Report suspected misuse
          </Link>
        </div>
      </header>

      <section className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
        {STANDARDS.map((item) => (
          <div
            key={item.num}
            className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8 items-baseline"
          >
            <span className="sm:col-span-2 text-[12.5px] font-medium tabular tracking-[0.06em] text-[var(--mw-gold)]">
              {item.num}
            </span>
            <div className="sm:col-span-10 space-y-2">
              <h2 className="text-[21px] sm:text-[23px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                {item.title}
              </h2>
              <p className="text-[15.5px] sm:text-[16px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[66ch]">
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-[520px]">
          <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
            Need institutional or bulk verification help?
          </h2>
          <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)]">
            Reach out to our academic verification desk if you need assistance confirming older or
            superseded credential records.
          </p>
        </div>
        <Link href="/contact" className="mw-btn-secondary h-[48px] px-6 text-[14.5px] shrink-0">
          Contact verification desk
        </Link>
      </section>
    </div>
  );
}
