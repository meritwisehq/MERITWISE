import React from "react";
import { ShieldAlert } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Account and payment security",
  description: "Protect your sign-in, recognise unusual payment requests, and report security concerns.",
  alternates: { canonical: "/security" },
};

export default function SecurityPage() {
  const page = getPublicPage("/security")!;
  return (
    <PublicPageLayout
      page={page}
      eyebrow="Security"
      topSlot={
        <div
          role="region"
          aria-label="Urgent financial fraud reporting"
          className="rounded-[18px] border border-[var(--mw-danger)]/35 bg-[var(--mw-danger-bg)] p-5 sm:p-6 flex items-start gap-3.5"
        >
          <ShieldAlert className="w-5 h-5 text-[var(--mw-danger)] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-[14.5px] text-[var(--mw-ink)]">
            <p className="font-semibold">Suspect financial fraud?</p>
            <p className="text-[var(--mw-ink-muted)]">
              Contact your bank immediately. In India, call{" "}
              <a href="tel:1930" className="font-semibold underline text-[var(--mw-ink)]">
                1930
              </a>{" "}
              and visit{" "}
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline text-[var(--mw-ink)]"
              >
                cybercrime.gov.in
              </a>{" "}
              without waiting for a platform response.
            </p>
          </div>
        </div>
      }
    />
  );
}
