import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Trust Centre",
  description: "Who operates MERITWISE, what your purchase includes, and how to verify credentials or raise a concern.",
  alternates: { canonical: "/trust" },
};

export default function TrustPage() {
  const page = getPublicPage("/trust")!;
  return <PublicPageLayout page={page} eyebrow="Trust Centre" />;
}
