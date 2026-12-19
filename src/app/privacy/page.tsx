import React from "react";
import { notFound } from "next/navigation";
import { getLegalDocBySlug } from "@/lib/data/legal-docs";
import { LegalDocView } from "@/components/legal/LegalDocView";

export function generateMetadata() {
  const doc = getLegalDocBySlug("privacy");
  return doc ? { title: doc.title, description: doc.summary, alternates: { canonical: "/privacy" } } : {};
}

export default function LegalPage() {
  const doc = getLegalDocBySlug("privacy");
  if (!doc) notFound();
  return <LegalDocView doc={doc} />;
}
