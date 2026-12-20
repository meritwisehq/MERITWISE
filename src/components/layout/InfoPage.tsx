import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface InfoPageProps {
  eyebrow: string;
  title: string;
  lead: string;
  sections: Array<{ heading: string; body: string }>;
  cta?: { label: string; href: string };
}

export function InfoPage({ eyebrow, title, lead, sections, cta }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-14 sm:py-20 space-y-12">
      <div className="space-y-4">
        <p className="text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          {eyebrow}
        </p>
        <h1
          className="font-medium tracking-[-0.04em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 4.8vw, 58px)" }}
        >
          {title}
        </h1>
        <p className="text-[17px] sm:text-[18.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          {lead}
        </p>
      </div>

      <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
        {sections.map((s) => (
          <section key={s.heading} className="py-8 sm:py-10 space-y-2.5">
            <h2 className="text-[21px] sm:text-[23px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
              {s.heading}
            </h2>
            <p className="text-[16px] leading-[1.7] text-[var(--mw-ink-muted)] max-w-[66ch]">
              {s.body}
            </p>
          </section>
        ))}
      </div>

      {cta && (
        <div>
          <Link
            href={cta.href}
            className="group inline-flex items-center gap-2.5 h-[52px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[15px] hover:opacity-92 transition-all active:scale-[0.985]"
          >
            <span>{cta.label}</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={1.8}
            />
          </Link>
        </div>
      )}
    </div>
  );
}
