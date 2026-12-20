"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { safeLocalPath } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const params = useSearchParams();
  const nextPath = safeLocalPath(params.get("next"), "/dashboard");
  const errorCode = params.get("error");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorCode === "auth_callback_failed"
      ? "Sign-in could not be completed. Please try again on the same address (keep localhost:3000 or 127.0.0.1:3000 consistent)."
      : null
  );

  const handleGoogleSignIn = async () => {
    setError(null);
    const supabase = createClient();
    if (!supabase) {
      setError(
        "Sign-in is temporarily unavailable right now. You can continue browsing course overviews and public verification."
      );
      return;
    }
    setLoading(true);
    try {
      const origin = window.location.origin;
      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (authErr) setError(authErr.message);
    } catch {
      setError("Could not start Google sign-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassSurface className="w-full max-w-md p-8 space-y-6">
      <div className="space-y-2 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[var(--mw-gold-soft)] flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6 text-[var(--mw-deep-gold)]" />
        </div>
        <h1 className="font-editorial text-[32px] text-[var(--mw-ink)]">Sign in to MERITWISE</h1>
        <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
          Sign in with Google to enroll in courses, sync cross-device progress, take assessments,
          and access your verified certificates. No passwords or OTP emails.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[14px] border border-[var(--mw-gold)]/50 bg-[var(--mw-gold-soft)] p-3.5 text-[13px] text-[var(--mw-ink)]"
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className="w-full min-h-[48px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-60 mw-press"
      >
        {loading ? "Redirecting to Google…" : "Continue with Google"}
        <ArrowRight className="w-4 h-4" />
      </button>

      <div className="text-center space-y-2 pt-2 border-t border-[var(--mw-border)] text-[12.5px] text-[var(--mw-ink-subtle)]">
        <p>
          Browse course overviews and public verification anytime without an account.{" "}
          <Link href="/courses" className="underline text-[var(--mw-ink)]">
            Explore courses
          </Link>
        </p>
        <p>
          By signing in you acknowledge our{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </GlassSurface>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-[1360px] px-5 py-16 flex items-center justify-center min-h-[65svh]">
      <Suspense fallback={<div className="w-full max-w-md h-80 mw-surface rounded-[24px] animate-pulse" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
