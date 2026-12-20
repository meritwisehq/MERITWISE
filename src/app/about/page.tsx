import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { BrandMark } from "@/components/glass/BrandMark";

export const metadata = {
  title: "About MERITWISE",
  description: "MERITWISE is a digital learning and professional certification platform owned and operated by AXIOMIS TECHNOLOGIES.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const page = getPublicPage("/about")!;
  return (
    <PublicPageLayout
      page={page}
      eyebrow="About"
      topSlot={
        <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="inline-flex items-start gap-3">
            <BrandMark size="md" variant="auto" className="mt-0.5 shrink-0" />
            <div className="leading-none">
              <p className="text-[20px] font-semibold tracking-[0.22em] text-[var(--mw-ink)]">
                MERITWISE<span className="text-[var(--mw-gold)]">.</span>
              </p>
              <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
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
