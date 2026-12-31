import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Practice & Readiness",
  description: "Understand MERITWISE assessment formats, scoring bands, and practice readiness before taking a final exam.",
  alternates: { canonical: "/practice" },
};

export default function PracticePage() {
  return (
    <InfoPage
      eyebrow="Readiness"
      title="Practice & Readiness"
      lead="Prepare effectively for timed final assessments. Enrolled learners access module quizzes directly inside each course."
      sections={[
        {
          heading: "Standard exam format",
          body: "Unless a course states otherwise, final assessments present 25 randomized four-option questions, a 30-minute server-enforced timer, no negative marking, and a 70% pass threshold (18/25 passes, 17/25 does not pass).",
        },
        {
          heading: "Reassessment policy",
          body: "If you do not pass, free reassessments unlock after a 30-minute cooldown period so you can review your module notes first.",
        },
      ]}
      cta={{ label: "Open my assessments", href: "/assessments" }}
    />
  );
}
