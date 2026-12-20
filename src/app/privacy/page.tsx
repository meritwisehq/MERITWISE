import React from "react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { ManageCookiesButton } from "@/components/public/ManageCookiesButton";

export const metadata = {
  title: "Privacy Policy",
  description:
    "How MERITWISE handles personal information, cookies and local storage, retention, security, children's privacy, and account deletion.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  const privacy = getPublicPage("/privacy")!;
  const cookies = getPublicPage("/cookie-policy")!;
  const childrenPolicy = getPublicPage("/childrens-privacy")!;
  const deletion = getPublicPage("/account-deletion")!;

  const consolidated = {
    ...privacy,
    actions: [
      { label: "Manage cookie preferences", target: "action:preferences" },
      { label: "Privacy enquiry", target: "/help#contact" },
    ],
    sections: [
      ...privacy.sections,
      ...cookies.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "cookies" : `cookies-${s.anchor}`,
      })),
      ...childrenPolicy.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "childrens-privacy" : `children-${s.anchor}`,
      })),
      ...deletion.sections.map((s, idx) => ({
        ...s,
        anchor: idx === 0 ? "account-deletion" : `deletion-${s.anchor}`,
      })),
    ],
  };

  return (
    <PublicPageLayout
      page={consolidated}
      eyebrow="Privacy"
      isPolicy
      afterLeadSlot={
        <div className="rounded-[16px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Essential storage keeps sign-in and security working. Manage optional cookie preferences anytime.
          </p>
          <ManageCookiesButton label="Cookie preferences" />
        </div>
      }
    />
  );
}
