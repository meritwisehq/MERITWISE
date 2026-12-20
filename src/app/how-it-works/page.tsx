import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "How MERITWISE works",
  description:
    "Discover courses, enrol through Razorpay, complete lessons, track progress, take the included assessment, and earn a verifiable certificate.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  const base = getPublicPage("/how-it-works")!;
  const page = {
    ...base,
    actions: [
      { label: "Explore courses", target: "/courses" },
      { label: "Certification", target: "/certification" },
    ],
  };
  return <PublicPageLayout page={page} eyebrow="How it works" />;
}
