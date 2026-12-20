"use client";

import React, { useEffect, useState } from "react";

interface CaseRow {
  id: string;
  reference_code: string;
  category: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  ack_deadline_at?: string | null;
  redress_deadline_at?: string | null;
}

export function SupportQueueStudio() {
  const [cases, setCases] = useState<CaseRow[]>([]);
  const [replyById, setReplyById] = useState<Record<string, string>>({});

  const load = async () => {
    const res = await fetch("/api/admin/cases");
    const json = (await res.json()) as { ok: boolean; data?: CaseRow[] };
    if (json.ok && Array.isArray(json.data)) setCases(json.data);
  };

  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/cases", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status, replyBody: replyById[id]?.trim() || undefined }),
    });
    if (res.ok) {
      setReplyById((p) => ({ ...p, [id]: "" }));
      void load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Support, Fraud &amp; Grievance Queue</h2>
        <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
          Consumer grievances show statutory 48-hour acknowledgement and 1-month IST redressal deadlines.
        </p>
      </div>

      {cases.length === 0 ? (
        <p className="mw-surface rounded-[18px] p-8 text-[14px] text-[var(--mw-ink-muted)] text-center">
          No open cases right now.
        </p>
      ) : (
        <div className="space-y-4">
          {cases.map((c) => (
            <div key={c.id} className="mw-surface rounded-[18px] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                <span className="font-mono font-semibold text-[var(--mw-ink)]">{c.reference_code}</span>
                <span className="capitalize text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] font-medium">
                  {c.category} · {c.status.replace("_", " ")}
                </span>
              </div>
              <h3 className="text-[15.5px] font-medium text-[var(--mw-ink)]">{c.subject}</h3>
              <p className="text-[13.5px] text-[var(--mw-ink-muted)] whitespace-pre-wrap">{c.description}</p>
              {c.ack_deadline_at && (
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">
                  48h ack target: {new Date(c.ack_deadline_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--mw-border)]">
                <input
                  value={replyById[c.id] ?? ""}
                  onChange={(e) => setReplyById((p) => ({ ...p, [c.id]: e.target.value }))}
                  placeholder="Optional public reply…"
                  className="flex-1 min-w-[200px] min-h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px]"
                />
                <button type="button" onClick={() => void updateStatus(c.id, "in_progress")} className="min-h-[38px] px-3.5 rounded-full border border-[var(--mw-border-strong)] text-[12.5px] font-medium">
                  Mark in progress
                </button>
                <button type="button" onClick={() => void updateStatus(c.id, "resolved")} className="min-h-[38px] px-3.5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12.5px] font-medium">
                  Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
