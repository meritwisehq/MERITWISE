"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ExternalLink } from "lucide-react";

interface ApprovalItem {
  item: string;
  value: string | null;
  evidence: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
}

interface PageInventoryItem {
  path: string;
  title: string;
  isPolicy: boolean;
  reviewStatus: string;
  sectionsCount: number;
}

export function PublicPagesStudio() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [register, setRegister] = useState<Record<string, ApprovalItem[]>>({});
  const [pages, setPages] = useState<PageInventoryItem[]>([]);

  useEffect(() => {
    fetch("/api/admin/approval-register")
      .then((r) => r.json())
      .then(
        (json: {
          ok: boolean;
          data?: { register: Record<string, ApprovalItem[]>; pages: PageInventoryItem[] };
          error?: { message?: string };
        }) => {
          if (!json.ok || !json.data) {
            setError(json.error?.message || "Unable to load approval register.");
          } else {
            setRegister(json.data.register);
            setPages(json.data.pages);
          }
        }
      )
      .catch(() => setError("Network error while loading approval register."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-48 mw-surface rounded-[20px] animate-pulse" />;
  }
  if (error) {
    return (
      <div className="rounded-[16px] border border-[var(--mw-danger)]/35 bg-[var(--mw-danger-bg)] p-5 text-[14px]">
        {error}
      </div>
    );
  }

  const allItems = Object.values(register).flat();
  const pendingCount = allItems.filter((i) => !i.approvedAt || !i.value).length;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="mw-surface rounded-[16px] p-4">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Public &amp; policy pages</p>
          <p className="text-[26px] font-medium tabular text-[var(--mw-ink)]">{pages.length}</p>
        </div>
        <div className="mw-surface rounded-[16px] p-4">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Policy documents</p>
          <p className="text-[26px] font-medium tabular text-[var(--mw-ink)]">
            {pages.filter((p) => p.isPolicy).length}
          </p>
        </div>
        <div className="mw-surface rounded-[16px] p-4">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Approval items pending</p>
          <p className="text-[26px] font-medium tabular text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            {pendingCount}
          </p>
        </div>
        <div className="mw-surface rounded-[16px] p-4">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Approval items verified</p>
          <p className="text-[26px] font-medium tabular text-[var(--mw-success)]">
            {allItems.length - pendingCount}
          </p>
        </div>
      </div>

      {/* Confidential Approval Register */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">
            Confidential approval register
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
            Staff-only release checklist. Missing values remain hidden from public visitors until
            verified evidence and counsel sign-off are recorded.
          </p>
        </div>

        <div className="space-y-5">
          {Object.entries(register).map(([group, items]) => (
            <div key={group} className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
              <div className="px-5 py-3 border-b border-[var(--mw-border)] bg-[var(--mw-bg-alt)] text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
                {group}
              </div>
              <ul className="divide-y divide-[var(--mw-border)]">
                {items.map((item) => {
                  const done = Boolean(item.value && item.approvedAt);
                  return (
                    <li key={item.item} className="px-5 py-3.5 flex items-start justify-between gap-4 text-[13.5px]">
                      <div className="flex items-start gap-2.5">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--mw-success)] shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
                        )}
                        <span className="text-[var(--mw-ink)]">{item.item}</span>
                      </div>
                      <span className="text-[12px] text-[var(--mw-ink-subtle)] shrink-0">
                        {done ? "Approved" : "Pending"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 33-Route Registry */}
      <section className="space-y-4">
        <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">33-route content inventory</h2>
        <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead className="border-b border-[var(--mw-border)] bg-[var(--mw-bg-alt)] text-[12px] uppercase tracking-[0.06em] text-[var(--mw-ink-subtle)]">
              <tr>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Sections</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--mw-border)]">
              {pages.map((p) => (
                <tr key={p.path}>
                  <td className="px-4 py-3 font-mono text-[12.5px]">
                    <Link href={p.path} className="inline-flex items-center gap-1 hover:underline text-[var(--mw-ink)]">
                      {p.path} <ExternalLink className="w-3 h-3 opacity-50" />
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[var(--mw-ink)]">{p.title}</td>
                  <td className="px-4 py-3 text-[var(--mw-ink-muted)]">{p.isPolicy ? "Policy" : "Public"}</td>
                  <td className="px-4 py-3 text-right tabular text-[var(--mw-ink-muted)]">{p.sectionsCount}</td>
                  <td className="px-4 py-3 text-right capitalize text-[12.5px] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                    {p.reviewStatus.replace("_", " ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
