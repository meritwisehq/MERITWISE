import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { UnifiedHelpClient } from "@/components/public/UnifiedHelpClient";
import { getIntegrationDiagnostics } from "@/lib/env";
import { getCurrentUser } from "@/lib/supabase/server";
import type { PublicStatusItem } from "@/components/public/StatusRefreshClient";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Help Centre",
  description:
    "Search FAQs, contact support, report fraud, file a grievance, or check service availability on MERITWISE.",
  alternates: { canonical: "/help" },
};

const LABELS: Record<string, { label: string; capability: string }> = {
  supabase: { label: "Accounts & Cloud Sync", capability: "Sign-in, profiles, progress, and enrolments" },
  razorpay: { label: "Payments & Checkout", capability: "INR course enrolment checkout and verification" },
  resend: { label: "Purchase & Certificate Emails", capability: "Payment receipt and certificate-ready notifications" },
  r2: { label: "Protected Media Storage", capability: "Private audio lessons, notes, and resources" },
};

export default async function HelpPage() {
  const help = getPublicPage("/help")!;
  const faq = getPublicPage("/faq")!;
  const accessibility = getPublicPage("/accessibility")!;
  const deletion = getPublicPage("/account-deletion")!;
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  const statusItems: PublicStatusItem[] = getIntegrationDiagnostics()
    .filter((d) => d.id in LABELS)
    .map((d) => ({
      id: d.id,
      label: LABELS[d.id]!.label,
      capability: LABELS[d.id]!.capability,
      status: d.configured ? "operational" : "unknown",
    }));

  return (
    <PublicPageLayout
      page={{ ...help, actions: [] }}
      eyebrow="Help Centre"
      hideSections
      afterLeadSlot={
        <UnifiedHelpClient
          faqSections={faq.sections}
          helpSections={help.sections}
          accessibilitySections={accessibility.sections}
          deletionSections={deletion.sections}
          statusItems={statusItems}
          checkedIso={new Date().toISOString()}
          userName={fullName}
          userEmail={user?.email ?? ""}
        />
      }
    />
  );
}
