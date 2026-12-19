import React from "react";
import { notFound } from "next/navigation";
import { getLegalDocBySlug } from "@/lib/data/legal-docs";
import { LegalDocView } from "@/components/legal/LegalDocView";

export function generateMetadata() {
  const doc = getLegalDocBySlug("academic-integrity");
  return doc ? { title: doc.title, description: doc.summary, alternates: { canonical: "/academic-integrity" } } : {};
}

export default function LegalPage() {
  const doc = getLegalDocBySlug("academic-integrity");
  if (!doc) notFound();
  return <LegalDocView doc={doc} />;
}
