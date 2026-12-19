import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Learning is ₹0. Assessment is optional.",
  description: "No subscriptions, no hidden checkout charges, no forced certificates, and no fake countdown urgency.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Transparent INR Pricing"}
      title={"Learning is ₹0. Assessment is optional."}
      lead={"No subscriptions, no hidden checkout charges, no forced certificates, and no fake countdown urgency."}
      sections={[{"heading":"Free Self-Paced Access — ₹0","body":"Every published video, audio lesson, PDF note, and slide PDF is accessible without payment."},{"heading":"Optional Certification Assessment — Per Course in INR","body":"Each course displays its exact certification assessment fee in INR before you begin and again at checkout. Final GST/tax treatment is configured only after operator approval."},{"heading":"Complimentary Vouchers & Retakes","body":"Eligible vouchers reducing payable total to ₹0 issue an audited complimentary entitlement without calling Razorpay. Default retakes after failure are free following a 30-minute cooldown."}]}
      cta={{"label":"Browse free catalogue","href":"/courses"}}
    />
  );
}
