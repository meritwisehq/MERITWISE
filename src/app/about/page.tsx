import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { BrandMark } from "@/components/glass/BrandMark";

export const metadata = {
  title: "About MERITWISE",
  description:
    "MERITWISE is a digital learning and professional certification platform owned and operated by AXIOMIS TECHNOLOGIES.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const about = getPublicPage("/about")!;
  const trust = getPublicPage("/trust")!;
  const security = getPublicPage("/security")!;

  const consolidated = {
    ...about,
    actions: [
      { label: "Explore courses", target: "/courses" },
      { label: "Visit AXIOMIS TECHNOLOGIES", target: "https://axiomis.in" },
    ],
    sections: [
      ...about.sections,
      ...trust.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "trust" : `trust-${s.anchor}`,
      })),
      ...security.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "security" : `security-${s.anchor}`,
      })),
    ],
  };

  return (
    <PublicPageLayout
      page={consolidated}
      eyebrow="About"
      topSlot={
        <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="inline-flex items-start gap-3">
            <BrandMark size="md" variant="auto" showWordmark={false} className="mt-0.5 shrink-0" />
            <div className="leading-none">
              <p className="text-[18px] font-semibold tracking-[0.2em] text-[var(--mw-ink)]">
                MERITWISE
              </p>
              <p className="mt-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
                A PRODUCT OF AXIOMIS TECHNOLOGIES
              </p>
            </div>
          </div>
          <a
            href="https://axiomis.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] font-medium underline underline-offset-4 text-[var(--mw-ink)]"
          >
            axiomis.in ↗
          </a>
        </div>
      }
    />
  );
}
