import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { FaqAccordionClient } from "@/components/public/FaqAccordionClient";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about MERITWISE courses, pricing, assessments, certificates, and verification.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const faq = getPublicPage("/faq")!;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.sections.slice(0, 20).map((s) => ({
      "@type": "Question",
      name: s.heading,
      acceptedAnswer: {
        "@type": "Answer",
        text: s.body,
      },
    })),
    url: `${PRODUCTION_ORIGIN}/faq`,
  };

  return (
    <div className="mx-auto max-w-[1040px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="space-y-4">
        <Link
          href="/help"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Help Centre
        </Link>
        <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          FAQs
        </p>
        <h1 className="font-editorial text-[40px] sm:text-[56px] leading-[1.03] tracking-[-0.025em] text-[var(--mw-ink)]">
          Frequently asked questions
        </h1>
        <p className="text-[16px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[60ch]">
          Clear answers on enrollments, INR pricing, progress tracking, assessments, and verified
          credentials.
        </p>
      </div>

      <FaqAccordionClient sections={faq.sections} />
    </div>
  );
}
