import React from "react";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata = {
  title: "How MERITWISE works",
  description: "Learn at your own pace for free, track steady progress, and earn an optional verified Certificate of Completion.",
  alternates: { canonical: "/how-it-works" },
};

export default function Page() {
  return (
    <InfoPage
      eyebrow="How It Works"
      title="How MERITWISE works"
      lead="Explore curated courses completely free. Choose formal assessment and certification only when you are ready."
      sections={[
        {
          heading: "1. Learn freely at your pace",
          body: "Open any published course without paying or creating an account. Study video lessons, audio briefings, reading notes, and slide decks whenever it suits your schedule.",
        },
        {
          heading: "2. Track your steady progress",
          body: "Sign in anytime to synchronize your progress across devices, save bookmarks and private notes, and build your golden learning streak.",
        },
        {
          heading: "3. Earn a verifiable credential",
          body: "When ready, complete the optional formal assessment. Passing unlocks a permanent Certificate of Completion with instant QR verification for employers and institutions.",
        },
      ]}
      cta={{ label: "Explore courses", href: "/courses" }}
    />
  );
}
