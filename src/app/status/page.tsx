import React from "react";
import Link from "next/link";
import { getIntegrationDiagnostics } from "@/lib/env";

export const metadata = {
  title: "Service Status",
  description: "Current availability of MERITWISE learning, account, checkout, and verification services.",
};

const CUSTOMER_LABELS: Record<string, string> = {
  supabase: "Accounts & Cloud Sync",
  r2: "Audio Lessons",
  youtube: "Video Playback",
  razorpay: "Certification Checkout",
  resend: "Receipts & Certificate Notifications",
};

export default function StatusPage() {
  const diagnostics = getIntegrationDiagnostics();

  return (
    <div className="mx-auto max-w-[780px] px-5 sm:px-8 py-12 space-y-6">
      <div className="space-y-2">
        <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
          Availability
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[44px] text-[var(--mw-ink)]">
          Service status
        </h1>
        <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
          Live availability of core MERITWISE services. Detailed operational diagnostics are
          restricted to the protected administrator workspace.
        </p>
      </div>

      <div className="mw-surface rounded-[22px] divide-y divide-[var(--mw-border)]">
        {diagnostics.map((d) => {
          const available = d.configured || d.id === "youtube";
          return (
            <div key={d.id} className="p-5 flex items-center justify-between gap-4">
              <h2 className="text-[15px] font-semibold text-[var(--mw-ink)]">
                {CUSTOMER_LABELS[d.id] ?? "Platform Service"}
              </h2>
              <span
                className={`text-[12px] font-semibold px-3 py-1 rounded-full shrink-0 ${
                  available
                    ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                    : "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]"
                }`}
              >
                {available ? "Operational" : "Temporarily unavailable"}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-[13px] text-[var(--mw-ink-subtle)]">
        Need help with an active course or order?{" "}
        <Link href="/support" className="underline text-[var(--mw-ink)]">
          Contact support
        </Link>
        .
      </p>
    </div>
  );
}
