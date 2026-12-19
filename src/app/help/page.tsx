import React from "react";
import { HelpClient } from "@/components/help/HelpClient";

export const metadata = {
  title: "Help Centre",
  description: "Search 38 verified answers about free learning, 90% progress, IST streaks, Razorpay payments, assessments, and certificates.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[960px] px-5 sm:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Support Knowledge Base
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[48px] text-[var(--mw-ink)]">
          Help Centre
        </h1>
        <p className="text-[16px] text-[var(--mw-ink-muted)]">
          Clear, policy-accurate answers pulled from our published MERITWISE rules.
        </p>
      </div>
      <HelpClient />
    </div>
  );
}
