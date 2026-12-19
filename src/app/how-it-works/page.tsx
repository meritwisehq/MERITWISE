import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "How MERITWISE works",
  description: "Self-paced learning is always free. Completion, optional payment, assessment pass, and credential issuance are separate permanent events.",
  alternates: { canonical: "/how-it-works" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Platform Model"}
      title={"How MERITWISE works"}
      lead={"Self-paced learning is always free. Completion, optional payment, assessment pass, and credential issuance are separate permanent events."}
      sections={[{"heading":"1. Browse & learn freely","body":"Open any published course without paying or creating an account. Watch YouTube Unlisted lessons, listen to licensed R2 audio, and view Google Drive PDF notes and exported slide PDFs."},{"heading":"2. Track verified progress","body":"Sign in with Google to synchronize disjoint playback intervals across devices, preserve 90% completion verification, and track your IST golden streak calendar."},{"heading":"3. Optional assessment & certificate","body":"Only pay the published INR assessment fee if you want formal certification. Pass at ≥70% (default) to generate a permanent A4 vector PDF certificate with QR verification at https://meritwise.in/verify/{code}."}]}
      cta={{"label":"Explore free courses","href":"/courses"}}
    />
  );
}
