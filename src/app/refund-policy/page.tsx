import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Refund and Cancellation Policy",
  description:
    "Payment terms, Razorpay processing, failed/pending/duplicate payments, cancellation and refund eligibility, and escalation on MERITWISE.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  const refund = getPublicPage("/refund-policy")!;
  const payment = getPublicPage("/payment-policy")!;

  const consolidated = {
    ...refund,
    actions: [
      { label: "Contact support", target: "/help#contact" },
      { label: "Grievance redressal", target: "/help#grievance" },
    ],
    sections: [
      ...payment.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "payments" : `payments-${s.anchor}`,
      })),
      ...refund.sections,
    ],
  };

  return <PublicPageLayout page={consolidated} eyebrow="Payments & Refunds" isPolicy />;
}
