import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "How MERITWISE works",
  description: "Enroll once for complete access to structured lessons, protected resources, final assessment, and verifiable certification.",
  alternates: { canonical: "/how-it-works" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="How It Works"
      title="How MERITWISE works"
      lead="One all-inclusive enrollment unlocks the entire course—from your first lesson to your verified credential."
      sections={[
        {
          heading: "1. Choose and enroll in a course",
          body: "Review course outcomes, prerequisites, pricing, and the curriculum outline. Sign in with Google and complete one secure INR payment via Razorpay to unlock full access.",
        },
        {
          heading: "2. Study at your own pace",
          body: "Progress through structured video lessons, audio briefings, PDF notes, slides, and personal notes across devices with live progress tracking and learning streaks.",
        },
        {
          heading: "3. Pass the assessment and earn your certificate",
          body: "Once mandatory lessons are complete, take the included final assessment (with free reassessment after the cooldown period if needed). Passing unlocks your permanent QR-verifiable Certificate of Completion.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
