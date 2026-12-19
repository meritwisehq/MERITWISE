import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LEGAL_DOCUMENTS } from "@/lib/data/legal-docs";

export const metadata = {
  title: "Legal Centre",
  description: "Versioned plain-English legal drafts specific to Indian online learning on MERITWISE.",
};

export default function LegalIndexPage() {
  const categories = ["Core", "Privacy & Data", "Payments & Redressal", "Academic & IP"] as const;

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-12 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Governance &amp; Policies
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] text-[var(--mw-ink)]">
          Legal Centre
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)]">
          All {LEGAL_DOCUMENTS.length} policies below are plain-English draft documents tailored
          for India. Commercial launch remains gated until verified operator identity, GST status,
          grievance officer details, and legal review are recorded.
        </p>
      </div>

      {categories.map((cat) => (
        <section key={cat} className="space-y-4">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
            {cat}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEGAL_DOCUMENTS.filter((d) => d.category === cat).map((doc) => (
              <Link
                key={doc.slug}
                href={`/${doc.slug}`}
                className="mw-surface rounded-[20px] p-5 flex flex-col justify-between gap-3 hover:border-[var(--mw-gold)]/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <h3 className="text-[16.5px] font-semibold text-[var(--mw-ink)]">{doc.title}</h3>
                  <p className="text-[13px] text-[var(--mw-ink-muted)] leading-relaxed">
                    {doc.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[var(--mw-deep-gold)]">
                  Read draft <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
