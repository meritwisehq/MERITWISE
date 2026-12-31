"use client";

import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface CheckoutAccountBarProps {
  email: string;
  courseSlug: string;
}

/**
 * Displays the active Google account before course purchase with an explicit
 * account-switching action (signs out and restarts OAuth with prompt=select_account).
 */
export function CheckoutAccountBar({ email, courseSlug }: CheckoutAccountBarProps) {
  const [switching, setSwitching] = useState(false);

  const handleChangeAccount = async () => {
    setSwitching(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
        const origin = window.location.origin;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(`/checkout/${courseSlug}`)}`,
            scopes: "openid email profile",
            queryParams: {
              prompt: "select_account",
            },
          },
        });
        if (!error) return;
      }
      window.location.href = `/login?next=${encodeURIComponent(`/checkout/${courseSlug}`)}`;
    } catch {
      window.location.href = `/login?next=${encodeURIComponent(`/checkout/${courseSlug}`)}`;
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[13.5px]">
      <div className="min-w-0">
        <p className="text-[12px] text-[var(--mw-ink-subtle)]">Purchasing with</p>
        <p className="font-medium text-[var(--mw-ink)] truncate">{email}</p>
      </div>
      <button
        type="button"
        onClick={handleChangeAccount}
        disabled={switching}
        className="text-[13px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] underline underline-offset-4 hover:opacity-80 shrink-0 disabled:opacity-50"
      >
        {switching ? "Switching…" : "Change account"}
      </button>
    </div>
  );
}
