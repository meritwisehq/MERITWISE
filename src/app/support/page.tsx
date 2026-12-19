"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StudentShell } from "@/components/layout/StudentShell";

function SupportForm() {
  const params = useSearchParams();
  const [category, setCategory] = useState(params.get("category") ?? "account");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, subject, description }),
      });
      const json = (await res.json()) as { ok: boolean; data?: { referenceCode?: string } };
      if (json.ok && json.data?.referenceCode) {
        setReference(json.data.referenceCode);
        setSubject("");
        setDescription("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      {reference && (
        <div
          role="status"
          className="rounded-[18px] border border-[var(--mw-success)]/40 bg-[var(--mw-success-bg)] p-5 text-[14px] text-[var(--mw-ink)]"
        >
          <strong>Ticket submitted.</strong> Reference code:{" "}
          <span className="font-mono font-semibold">{reference}</span>. All replies stay in-app
          (target acknowledgement: 48 hours for grievances).
        </div>
      )}

      <form onSubmit={onSubmit} className="mw-surface rounded-[22px] p-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="cat" className="text-[13.5px] font-medium">
            Category
          </label>
          <select
            id="cat"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          >
            <option value="account">Account &amp; Sign-in</option>
            <option value="media">Video / Audio / PDF Issue</option>
            <option value="assessment">Assessment &amp; Timer</option>
            <option value="payment">Payment &amp; Reconciliation</option>
            <option value="correction">Certificate Name Correction</option>
            <option value="privacy">Privacy &amp; Data Rights</option>
            <option value="grievance">Formal Grievance</option>
            <option value="fraud">Report Fraud</option>
            <option value="copyright">Copyright Notice</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="subj" className="text-[13.5px] font-medium">
            Subject
          </label>
          <input
            id="subj"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Brief summary of the issue"
            className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="desc" className="text-[13.5px] font-medium">
            Details
          </label>
          <textarea
            id="desc"
            required
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include course name, order reference, or credential ID if relevant…"
            className="w-full p-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px] disabled:opacity-60"
        >
          {submitting ? "Submitting…" : "Create support ticket"}
        </button>
      </form>
    </div>
  );
}

export default function SupportPage() {
  return (
    <StudentShell
      title="Support & tickets"
      subtitle="Create a tracked support or grievance ticket without sending emails."
    >
      <Suspense fallback={<div className="h-64 mw-surface rounded-[22px] animate-pulse" />}>
        <SupportForm />
      </Suspense>
    </StudentShell>
  );
}
