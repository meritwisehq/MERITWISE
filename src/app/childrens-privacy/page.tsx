import React from "react";
import { notFound } from "next/navigation";
import { getLegalDocBySlug } from "@/lib/data/legal-docs";
import { LegalDocView } from "@/components/legal/LegalDocView";

export function generateMetadata() {
  const doc = getLegalDocBySlug("childrens-privacy");
  return doc ? { title: doc.title, description: doc.summary, alternates: { canonical: "/childrens-privacy" } } : {};
}

export default function LegalPage() {
  const doc = getLegalDocBySlug("childrens-privacy");
  if (!doc) notFound();
  return <LegalDocView doc={doc} />;
}
