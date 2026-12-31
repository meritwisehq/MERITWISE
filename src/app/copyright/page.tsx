import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Copyright & Takedown Policy",
  description: "How MERITWISE protects original curriculum content and handles copyright takedown notices under Indian law.",
  alternates: { canonical: "/copyright" },
};

export default function CopyrightPage() {
  return (
    <InfoPage
      eyebrow="Legal · Draft awaiting counsel review"
      title="Copyright & Takedown Policy"
      lead="All course videos, audio briefings, PDF notes, slide decks, assessment questions, and certificate artwork on MERITWISE are protected by copyright and licensed strictly for personal study."
      sections={[
        {
          heading: "1. Permitted personal use",
          body: "Enrolled learners may stream course media and view provided PDFs for their own non-commercial education. Redistributing, scraping, screen-recording, or reselling paid MERITWISE material is strictly prohibited.",
        },
        {
          heading: "2. Reporting infringement",
          body: "If you believe content hosted on MERITWISE infringes your copyright, submit a written notice through our Grievance & Takedown desk (/grievance) identifying the copyrighted work, the specific URL, proof of ownership or authorization, and your contact details.",
        },
        {
          heading: "3. Review & response",
          body: "Verified complaints are logged with a tracking reference and reviewed promptly in accordance with applicable Indian copyright and intermediary rules. Counter-notices from content owners are reviewed under the same audited process.",
        },
      ]}
      cta={{ label: "Submit a notice", href: "/help#grievance" }}
    />
  );
}
