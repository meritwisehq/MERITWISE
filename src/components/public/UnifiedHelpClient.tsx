"use client";

import React, { useEffect } from "react";
import { ShieldAlert } from "lucide-react";
import { FaqAccordionClient } from "./FaqAccordionClient";
import { CaseFormClient } from "./CaseFormClient";
import { StatusRefreshClient, type PublicStatusItem } from "./StatusRefreshClient";
import type { PublicPageSection } from "@/lib/content/public-pages";

const QUICK_NAV = [
  { id: "faq", label: "FAQs" },
  { id: "payments", label: "Payments" },
  { id: "learning", label: "Learning" },
  { id: "certification", label: "Certification" },
  { id: "contact", label: "Contact" },
  { id: "report-fraud", label: "Report fraud" },
  { id: "grievance", label: "Grievance" },
  { id: "accessibility", label: "Accessibility" },
  { id: "account-deletion", label: "Account deletion" },
  { id: "service-status", label: "Service status" },
] as const;

export function UnifiedHelpClient({
  faqSections,
  helpSections,
  accessibilitySections,
  deletionSections,
  statusItems,
  checkedIso,
  userName,
  userEmail,
}: {
  faqSections: PublicPageSection[];
  helpSections: PublicPageSection[];
  accessibilitySections: PublicPageSection[];
  deletionSections: PublicPageSection[];
  statusItems: PublicStatusItem[];
  checkedIso: string;
  userName: string;
  userEmail: string;
}) {
  // Deep-link hash support: open matching <details> and scroll cleanly below sticky header
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      const target = document.getElementById(hash);
      if (!target) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const paymentGuides = helpSections.filter((s) =>
    /paid|receipt|refund|enrolment/i.test(s.heading)
  );
  const learningGuides = helpSections.filter((s) =>
    /video|audio|notes|slides|progress/i.test(s.heading)
  );
  const certGuides = helpSections.filter((s) =>
    /assessment|certificate/i.test(s.heading)
  );

  return (
    <div className="space-y-16">
      {/* Compact jump navigation */}
      <nav
        aria-label="Help sections"
        className="flex flex-wrap gap-2 pb-6 border-b border-[var(--mw-border)]"
      >
        {QUICK_NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="min-h-[38px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04] inline-flex items-center"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* #payments */}
      <section id="payments" className="scroll-mt-28 space-y-5 max-w-[74ch]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Payments &amp; enrolment help
        </h2>
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {paymentGuides.map((s) => (
            <details key={s.anchor} id={s.anchor} className="scroll-mt-28 py-4">
              <summary className="cursor-pointer text-[16.5px] font-medium text-[var(--mw-ink)]">
                {s.heading}
              </summary>
              <p className="mt-2.5 text-[15px] leading-[1.68] text-[var(--mw-ink-muted)]">{s.body}</p>
            </details>
          ))}
        </div>
      </section>

      {/* #learning */}
      <section id="learning" className="scroll-mt-28 space-y-5 max-w-[74ch]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Learning &amp; playback help
        </h2>
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {learningGuides.map((s) => (
            <details key={s.anchor} id={s.anchor} className="scroll-mt-28 py-4">
              <summary className="cursor-pointer text-[16.5px] font-medium text-[var(--mw-ink)]">
                {s.heading}
              </summary>
              <p className="mt-2.5 text-[15px] leading-[1.68] text-[var(--mw-ink-muted)]">{s.body}</p>
            </details>
          ))}
        </div>
      </section>

      {/* #certification */}
      <section id="certification" className="scroll-mt-28 space-y-5 max-w-[74ch]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Assessments &amp; certificates
        </h2>
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {certGuides.map((s) => (
            <details key={s.anchor} id={s.anchor} className="scroll-mt-28 py-4">
              <summary className="cursor-pointer text-[16.5px] font-medium text-[var(--mw-ink)]">
                {s.heading}
              </summary>
              <p className="mt-2.5 text-[15px] leading-[1.68] text-[var(--mw-ink-muted)]">{s.body}</p>
            </details>
          ))}
        </div>
      </section>

      {/* #faq — all 42 searchable Q&As */}
      <section id="faq" className="scroll-mt-28 space-y-6 pt-6 border-t border-[var(--mw-border)]">
        <div className="space-y-2 max-w-[64ch]">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Frequently asked questions
          </h2>
          <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
            Search all {faqSections.length} answers across courses, payments, assessments, certificates, privacy, and support.
          </p>
        </div>
        <FaqAccordionClient sections={faqSections} />
      </section>

      {/* #contact */}
      <section id="contact" className="scroll-mt-28 space-y-6 pt-6 border-t border-[var(--mw-border)]">
        <div className="space-y-2 max-w-[64ch]">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Contact support
          </h2>
          <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
            Submit a request directly or track an existing case using your reference code and private access key.
          </p>
        </div>
        <CaseFormClient
          caseType="support"
          defaultName={userName}
          defaultEmail={userEmail}
        />
      </section>

      {/* #report-fraud */}
      <section id="report-fraud" className="scroll-mt-28 space-y-6 pt-6 border-t border-[var(--mw-border)]">
        <div className="space-y-2 max-w-[64ch]">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Report suspected fraud
          </h2>
        </div>
        <div
          role="alert"
          className="max-w-[760px] rounded-[18px] border border-[var(--mw-danger)]/40 bg-[var(--mw-danger-bg)] p-5 flex items-start gap-3.5"
        >
          <ShieldAlert className="w-5 h-5 text-[var(--mw-danger)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-[14.5px]">
            <p className="font-semibold text-[var(--mw-ink)]">
              If money may have been taken, act immediately.
            </p>
            <p className="text-[var(--mw-ink-muted)]">
              Contact your bank first. In India, call{" "}
              <a href="tel:1930" className="font-semibold underline text-[var(--mw-ink)]">1930</a>{" "}
              and report at{" "}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline text-[var(--mw-ink)]"
              >
                cybercrime.gov.in
              </a>.
            </p>
          </div>
        </div>
        <CaseFormClient
          caseType="fraud"
          defaultName={userName}
          defaultEmail={userEmail}
        />
      </section>

      {/* #grievance */}
      <section id="grievance" className="scroll-mt-28 space-y-6 pt-6 border-t border-[var(--mw-border)]">
        <div className="space-y-2 max-w-[64ch]">
          <h2 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.03em] text-[var(--mw-ink)]">
            Grievance redressal
          </h2>
          <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
            File a formal complaint directly without needing a prior support ticket. Acknowledgement target: 48 hours. Redressal target: one calendar month in IST.
          </p>
        </div>
        <CaseFormClient
          caseType="grievance"
          defaultName={userName}
          defaultEmail={userEmail}
        />
      </section>

      {/* #accessibility */}
      <section id="accessibility" className="scroll-mt-28 space-y-5 pt-6 border-t border-[var(--mw-border)] max-w-[74ch]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Accessibility
        </h2>
        <div className="space-y-4">
          {accessibilitySections.map((s) => (
            <div key={s.anchor} className="space-y-1.5">
              <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">{s.heading}</h3>
              <p className="text-[15px] leading-[1.68] text-[var(--mw-ink-muted)]">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* #account-deletion */}
      <section id="account-deletion" className="scroll-mt-28 space-y-5 pt-6 border-t border-[var(--mw-border)] max-w-[74ch]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Account deletion
        </h2>
        <div className="space-y-4">
          {deletionSections.map((s) => (
            <div key={s.anchor} className="space-y-1.5">
              <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">{s.heading}</h3>
              <p className="text-[15px] leading-[1.68] text-[var(--mw-ink-muted)]">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* #service-status */}
      <section id="service-status" className="scroll-mt-28 space-y-5 pt-6 border-t border-[var(--mw-border)] max-w-[760px]">
        <h2 className="text-[26px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
          Service status
        </h2>
        <StatusRefreshClient initialItems={statusItems} initialCheckedIso={checkedIso} />
      </section>
    </div>
  );
}
