import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Earning your certificate",
  description: "Understand how MERITWISE assessments, certificates, verification, and corrections work.",
  alternates: { canonical: "/certification" },
};

export default function CertificationPage() {
  const page = getPublicPage("/certification")!;
  return <PublicPageLayout page={page} eyebrow="Certification" />;
}
