"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTheme } from "@/components/layout/ThemeProvider";

export function SettingsFormClient({
  isSignedIn,
  initialDailyGoal,
  initialPassportPublic,
  initialLeaderboardOptIn,
}: {
  isSignedIn: boolean;
  initialDailyGoal: 15 | 30 | 60;
  initialPassportPublic: boolean;
  initialLeaderboardOptIn: boolean;
}) {
  const { preference, setPreference } = useTheme();
  const [dailyGoal, setDailyGoal] = useState<15 | 30 | 60>(initialDailyGoal);
  const [passportPublic, setPassportPublic] = useState(initialPassportPublic);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(initialLeaderboardOptIn);
  const [notice, setNotice] = useState<string | null>(null);

  const persist = async (patch: Record<string, unknown>, okText: string) => {
    if (!isSignedIn) {
      setNotice("Sign in to sync preferences across devices.");
      return;
    }
    setNotice("Saving…");
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) setNotice(okText);
    else setNotice("Could not save setting. Please retry.");
  };

  return (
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
              onClick={() => {
                setDailyGoal(mins);
                void persist({ dailyGoalMinutes: mins }, `Daily goal set to ${mins} min / day.`);
              }}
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
            onChange={(e) => {
              const v = e.target.checked;
              setPassportPublic(v);
              void persist({ passportPublic: v }, v ? "Public skill passport enabled." : "Public skill passport hidden.");
            }}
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
            onChange={(e) => {
              const v = e.target.checked;
              setLeaderboardOptIn(v);
              void persist({ leaderboardOptIn: v }, "Leaderboard preference updated.");
            }}
            className="mt-1 w-5 h-5 accent-[#BD9953]"
          />
        </label>
        {notice && (
          <p role="status" className="text-[12.5px] text-[var(--mw-ink-muted)] pt-1">
            {notice}
          </p>
        )}
      </section>

      <section className="mw-surface rounded-[22px] p-6 space-y-3">
        <h2 className="text-[16px] font-semibold text-[var(--mw-ink)]">Data rights</h2>
        <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
          Export your learning records or submit an account deletion request.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/privacy#account-deletion"
            className="min-h-[42px] px-5 rounded-full border border-[var(--mw-danger)]/40 text-[var(--mw-danger)] text-[13.5px] font-medium inline-flex items-center"
          >
            Account deletion info
          </Link>
        </div>
      </section>
    </div>
  );
}
