import React from "react";
import { getIntegrationDiagnostics } from "@/lib/env";

export const metadata = { title: "Platform Status" };

export default function StatusPage() {
  const diagnostics = getIntegrationDiagnostics();

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-6">
      <div className="space-y-2">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Live Diagnostics
        </p>
        <h1 className="font-editorial text-[36px] sm:text-[44px] text-[var(--mw-ink)]">
          Platform status
        </h1>
        <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
          Current integration configuration state. Secret keys and tokens are never displayed.
        </p>
      </div>

      <div className="mw-surface rounded-[22px] divide-y divide-[var(--mw-border)]">
        {diagnostics.map((d) => (
          <div key={d.id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--mw-ink)]">{d.label}</h2>
              <p className="text-[12.5px] text-[var(--mw-ink-muted)]">{d.setupHint}</p>
            </div>
            <span
              className={`text-[11.5px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full shrink-0 ${
                d.configured
                  ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                  : "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]"
              }`}
            >
              {d.mode}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
