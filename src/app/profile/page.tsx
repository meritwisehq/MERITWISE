"use client";

import React, { useState } from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export default function ProfilePage() {
  const [certName, setCertName] = useState("");
  const [handle, setHandle] = useState("");
  const [college, setCollege] = useState("");
  const [city, setCity] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <StudentShell
      title="Profile"
      subtitle="Confirm your certificate name accurately before checkout or credential issuance. College, city, and state are optional."
    >
      <form onSubmit={handleSave} className="mw-surface rounded-[22px] p-6 space-y-5 max-w-2xl">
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="college" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
              College / institution (optional)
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
        </div>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Save profile
          </button>
          {savedNotice && (
            <span className="text-[13px] text-[var(--mw-success)]" role="status">
              Preferences captured locally. Sign in with Supabase configured to persist to server.
            </span>
          )}
        </div>
      </form>
    </StudentShell>
  );
}
