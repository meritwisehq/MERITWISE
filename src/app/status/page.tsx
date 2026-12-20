import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { StatusRefreshClient, type PublicStatusItem } from "@/components/public/StatusRefreshClient";
import { getIntegrationDiagnostics } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Service status",
  description: "Current interruptions, planned maintenance, and live checks for MERITWISE services.",
  alternates: { canonical: "/status" },
};

const LABELS: Record<string, { label: string; capability: string }> = {
  supabase: { label: "Accounts & Cloud Sync", capability: "Sign-in, profiles, progress, and enrollments" },
  razorpay: { label: "Payments & Checkout", capability: "INR course enrollment checkout and verification" },
  resend: { label: "Purchase & Certificate Emails", capability: "Payment receipt and certificate-ready notifications" },
  r2: { label: "Protected Media Storage", capability: "Private audio lessons, notes, and downloadable resources" },
};

export default function StatusPage() {
  const page = getPublicPage("/status")!;
  const diagnostics = getIntegrationDiagnostics();
  const checkedIso = new Date().toISOString();

  const items: PublicStatusItem[] = diagnostics
    .filter((d) => d.id in LABELS)
    .map((d) => ({
      id: d.id,
      label: LABELS[d.id]!.label,
      capability: LABELS[d.id]!.capability,
      status: d.configured ? "operational" : "unknown",
    }));

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Availability"
      afterLeadSlot={<StatusRefreshClient initialItems={items} initialCheckedIso={checkedIso} />}
    />
  );
}
