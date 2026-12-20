"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type StudentProfileData } from "@/lib/data/student-activity";

export function ProfileFormClient({ initial }: { initial: StudentProfileData }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initial.displayName);
  const [certName, setCertName] = useState(initial.certificateName);
  const [handle, setHandle] = useState(initial.handle);
  const [college, setCollege] = useState(initial.college);
  const [city, setCity] = useState(initial.city);
  const [stateName, setStateName] = useState(initial.state);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          certificateName: certName,
          handle,
          college,
          city,
          state: stateName,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setFeedback({ tone: "err", text: json.error?.message || "Could not save profile." });
      } else {
        setFeedback({ tone: "ok", text: "Saved and synced to your account." });
        router.refresh();
      }
    } catch {
      setFeedback({ tone: "err", text: "Network error while saving profile." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mw-surface rounded-[22px] p-6 space-y-5 max-w-2xl">
      {initial.email && (
        <div className="space-y-1">
          <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">Signed in as</p>
          <p className="text-[14px] font-medium text-[var(--mw-ink)]">{initial.email}</p>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="displayName" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
          Display name
        </label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Used in your greeting and dashboard"
          className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="certName" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
          Legal name for certificates
        </label>
        <input
          id="certName"
          type="text"
          value={certName}
          onChange={(e) => setCertName(e.target.value)}
          placeholder="As it should appear on your Certificate of Completion"
          className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="handle" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
          Optional skill passport handle (/u/handle)
        </label>
        <input
          id="handle"
          type="text"
          value={handle}
          onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
          placeholder="your-handle (private by default)"
          className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
        />
        {handle && initial.passportPublic && (
          <Link href={`/u/${handle}`} className="text-[12.5px] underline text-[var(--mw-deep-gold)]">
            View public passport
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="college" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
            College (optional)
          </label>
          <input
            id="college"
            type="text"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="city" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
            City (optional)
          </label>
          <input
            id="city"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="state" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
            State (optional)
          </label>
          <input
            id="state"
            type="text"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            className="w-full min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save profile"}
        </button>
        {feedback && (
          <span
            role={feedback.tone === "err" ? "alert" : "status"}
            className={`text-[13px] ${
              feedback.tone === "ok" ? "text-[var(--mw-success)]" : "text-[var(--mw-danger)]"
            }`}
          >
            {feedback.text}
          </span>
        )}
      </div>
    </form>
  );
}
