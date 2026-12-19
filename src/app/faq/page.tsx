import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "Frequently Asked Questions",
  description: "Search all 38 policy-accurate answers in our Help Centre.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow={"Quick Answers"}
      title={"Frequently Asked Questions"}
      lead={"Search all 38 policy-accurate answers in our Help Centre."}
      sections={[{"heading":"Is learning free?","body":"Yes. Every published lesson, video, audio track, PDF note, and slide PDF is free without forced sign-in."},{"heading":"How many emails does MERITWISE send?","body":"Strictly two: one receipt per captured payment and one certificate-ready message per first issued credential."},{"heading":"What is the pass threshold?","body":"Default is 70% (18/25 passes, 17/25 does not pass) with 30-minute timer, no negative marking, and free retries after a 30-minute cooldown."}]}
      cta={{"label":"Open searchable Help Centre","href":"/help"}}
    />
  );
}
