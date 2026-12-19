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
    <div className="mx-auto max-w-[900px] px-5 sm:px-8 py-12 space-y-8">
      <div className="space-y-3">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          {eyebrow}
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] leading-tight text-[var(--mw-ink)]">
          {title}
        </h1>
        <p className="text-[17px] leading-relaxed text-[var(--mw-ink-muted)] max-w-[64ch]">{lead}</p>
      </div>

      <div className="space-y-4">
        {sections.map((s) => (
          <section key={s.heading} className="mw-surface rounded-[22px] p-6 sm:p-7 space-y-2">
            <h2 className="text-[19px] font-semibold text-[var(--mw-ink)]">{s.heading}</h2>
            <p className="text-[15px] leading-[1.7] text-[var(--mw-ink-muted)] max-w-[68ch]">
              {s.body}
            </p>
          </section>
        ))}
      </div>

      {cta && (
        <div>
          <Link
            href={cta.href}
            className="inline-flex items-center gap-2 min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px]"
          >
            {cta.label} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
