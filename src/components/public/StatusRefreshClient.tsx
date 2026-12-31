"use client";

import React, { useState } from "react";
import { RefreshCw } from "lucide-react";

export interface PublicStatusItem {
  id: string;
  label: string;
  capability: string;
  status: "operational" | "degraded" | "outage" | "maintenance" | "unknown";
}

const STATUS_STYLE: Record<PublicStatusItem["status"], { label: string; cls: string }> = {
  operational: { label: "Operational", cls: "bg-[var(--mw-success-bg)] text-[var(--mw-success)]" },
  degraded: { label: "Degraded performance", cls: "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]" },
  outage: { label: "Service interruption", cls: "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]" },
  maintenance: { label: "Scheduled maintenance", cls: "bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]" },
  unknown: { label: "Unknown", cls: "bg-[var(--mw-bg-alt)] text-[var(--mw-ink-muted)]" },
};

export function StatusRefreshClient({
  initialItems,
  initialCheckedIso,
}: {
  initialItems: PublicStatusItem[];
  initialCheckedIso: string | null;
}) {
  const [items, setItems] = useState(initialItems);
  const [checkedIso, setCheckedIso] = useState<string | null>(initialCheckedIso);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const json = (await res.json()) as {
          ok: boolean;
          data?: { timestampUtc?: string; integrations?: Array<{ id: string; configured: boolean }> };
        };
        if (json.ok && json.data?.timestampUtc) {
          setCheckedIso(json.data.timestampUtc);
          if (Array.isArray(json.data.integrations)) {
            const byId = new Map(json.data.integrations.map((i) => [i.id, i.configured]));
            setItems((prev) =>
              prev.map((item) => {
                if (!byId.has(item.id)) return item;
                return {
                  ...item,
                  status: byId.get(item.id) ? "operational" : "unknown",
                };
              })
            );
          }
        }
      }
    } finally {
      setRefreshing(false);
    }
  };

  const formattedTime = checkedIso
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(checkedIso)) + " IST"
    : "Not recently verified";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-5">
        <div className="space-y-0.5">
          <p className="text-[13px] text-[var(--mw-ink-subtle)]">Last check</p>
          <p className="text-[14.5px] font-medium text-[var(--mw-ink)] tabular">{formattedTime}</p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          className="min-h-[42px] px-4 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px] font-medium inline-flex items-center gap-2 hover:bg-[var(--mw-ink)]/[0.04]"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          Refresh status
        </button>
      </div>

      <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] divide-y divide-[var(--mw-border)] overflow-hidden">
        {items.map((item) => {
          const badge = STATUS_STYLE[item.status];
          return (
            <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="text-[15.5px] font-medium text-[var(--mw-ink)]">{item.label}</h2>
                <p className="text-[13px] text-[var(--mw-ink-muted)]">{item.capability}</p>
              </div>
              <span className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold shrink-0 w-fit ${badge.cls}`}>
                {badge.label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="text-[13px] text-[var(--mw-ink-subtle)]">
        No incidents were published for this period. Absence of incidents does not guarantee
        uninterrupted availability — components marked Unknown have not been freshly measured.
      </p>
    </div>
  );
}
