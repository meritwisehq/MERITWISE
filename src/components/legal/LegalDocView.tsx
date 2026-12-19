import React from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import type { LegalDocument } from "@/lib/data/legal-docs";

export function LegalDocView({ doc }: { doc: LegalDocument }) {
  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-8">
      <Link
        href="/legal"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Legal centre
      </Link>

      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--mw-warning-bg)] text-[var(--mw-warning)] text-[12px] font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" />
          DRAFT v1.0 — Pending operator details &amp; qualified legal review
        </div>
        <h1 className="font-editorial text-[36px] sm:text-[46px] leading-tight text-[var(--mw-ink)]">
          {doc.title}
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)] max-w-[65ch]">{doc.summary}</p>
      </div>

      <article className="mw-surface rounded-[24px] p-6 sm:p-10 space-y-8 max-w-[74ch]">
        {doc.sections.map((s) => (
          <section key={s.heading} className="space-y-2.5">
            <h2 className="text-[19px] font-semibold text-[var(--mw-ink)]">{s.heading}</h2>
            <p className="text-[15px] leading-[1.75] text-[var(--mw-ink-muted)]">{s.body}</p>
          </section>
        ))}

        <div className="pt-6 border-t border-[var(--mw-border)] text-[13px] text-[var(--mw-ink-subtle)] flex flex-wrap justify-between gap-2">
          <span>Category: {doc.category}</span>
          <span>
            Questions or complaints:{" "}
            <Link href="/support" className="underline text-[var(--mw-ink)]">
              /support
            </Link>
          </span>
        </div>
      </article>
    </div>
  );
}
