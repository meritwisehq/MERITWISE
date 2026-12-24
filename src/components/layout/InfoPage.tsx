import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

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
        <p className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[7px] w-auto" />
          <span>{eyebrow}</span>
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
        {sections.map((s, idx) => (
          <section
            key={s.heading}
            className="py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-8 items-baseline"
          >
            <span className="sm:col-span-2 text-[12.5px] font-medium tabular tracking-[0.06em] text-[var(--mw-gold)]">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <div className="sm:col-span-10 space-y-2.5">
              <h2 className="text-[21px] sm:text-[23px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
                {s.heading}
              </h2>
              <p className="text-[16px] leading-[1.7] text-[var(--mw-ink-muted)] max-w-[66ch]">
                {s.body}
              </p>
            </div>
          </section>
        ))}
      </div>

      {cta && (
        <div>
          <Link
            href={cta.href}
            className="group mw-btn-primary h-[52px] px-7 text-[15px]"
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
