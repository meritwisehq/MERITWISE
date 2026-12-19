"use client";

import React, { useState } from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { useTheme } from "@/components/layout/ThemeProvider";

export default function SettingsPage() {
  const { preference, setPreference } = useTheme();
  const [dailyGoal, setDailyGoal] = useState<15 | 30 | 60>(30);
  const [passportPublic, setPassportPublic] = useState(false);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false);

  return (
    <StudentShell
      title="Settings"
      subtitle="Appearance, daily learning goals, privacy controls, data export, and account deletion requests."
    >
      <div className="space-y-5 max-w-2xl">
        <section className="mw-surface rounded-[22px] p-6 space-y-3">
          <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">Appearance</h2>
          <div className="flex flex-wrap gap-2">
            {(["system", "light", "dark"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreference(t)}
                aria-pressed={preference === t}
                className={`min-h-[40px] px-5 rounded-full text-[13.5px] font-medium capitalize border transition-colors ${
                  preference === t
                    ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                    : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        <section className="mw-surface rounded-[22px] p-6 space-y-3">
          <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">Daily learning goal</h2>
          <div className="flex flex-wrap gap-2">
            {([15, 30, 60] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDailyGoal(mins)}
                aria-pressed={dailyGoal === mins}
                className={`min-h-[40px] px-5 rounded-full text-[13.5px] font-medium tabular border transition-colors ${
                  dailyGoal === mins
                    ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)] border-[var(--mw-gold)]"
                    : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
                }`}
              >
                {mins} min / day
              </button>
            ))}
          </div>
        </section>

        <section className="mw-surface rounded-[22px] p-6 space-y-4">
          <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">Privacy controls</h2>
          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <span>
              <span className="block text-[14px] font-medium text-[var(--mw-ink)]">
                Public skill passport (/u/handle)
              </span>
              <span className="block text-[12.5px] text-[var(--mw-ink-muted)]">
                Off by default. Revoke anytime to hide your achievements page immediately.
              </span>
            </span>
            <input
              type="checkbox"
              checked={passportPublic}
              onChange={(e) => setPassportPublic(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[#BD9953]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 cursor-pointer pt-3 border-t border-[var(--mw-border)]">
            <span>
              <span className="block text-[14px] font-medium text-[var(--mw-ink)]">
                Opt into pseudonymous leaderboard
              </span>
              <span className="block text-[12.5px] text-[var(--mw-ink-muted)]">
                Never exposes raw email addresses or payment records.
              </span>
            </span>
            <input
              type="checkbox"
              checked={leaderboardOptIn}
              onChange={(e) => setLeaderboardOptIn(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[#BD9953]"
            />
          </label>
        </section>

        <section className="mw-surface rounded-[22px] p-6 space-y-3">
          <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">Data rights</h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
            Export your learning records or submit an account deletion request.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/account-deletion"
              className="min-h-[42px] px-5 rounded-full border border-[var(--mw-danger)]/40 text-[var(--mw-danger)] text-[13.5px] font-medium inline-flex items-center"
            >
              Account deletion info
            </Link>
          </div>
        </section>
      </div>
    </StudentShell>
  );
}
