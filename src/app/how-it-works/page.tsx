import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "How MERITWISE works",
  description: "Choose a course, learn at your own pace, and take the included assessment for your certificate.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  const page = getPublicPage("/how-it-works")!;
  return <PublicPageLayout page={page} eyebrow="Overview" />;
}
