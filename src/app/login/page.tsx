"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import { safeLocalPath } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

function GoogleMark() {
  return (
    <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29A7.18 7.18 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.62H1.29A11.96 11.96 0 0 0 0 12c0 1.92.46 3.74 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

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
    <GlassSurface variant="elevated" className="w-full max-w-[440px] p-8 sm:p-10 space-y-7">
      <div className="space-y-4 text-center flex flex-col items-center">
        <SignatureLogo size="md" showWordmark />
        <div className="space-y-2 pt-1">
          <h1 className="text-[28px] sm:text-[32px] font-medium tracking-[-0.035em] leading-[1.08] text-[var(--mw-ink)]">
            Welcome back.
          </h1>
          <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[34ch] mx-auto">
            Continue with Google to access enrolled courses, cross-device progress, assessments,
            and your certificate wallet.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[14px] border border-[var(--mw-gold)]/50 bg-[var(--mw-gold-soft)] p-3.5 text-[13px] leading-[1.55] text-[var(--mw-ink)]"
        >
          {error}
        </div>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="group w-full min-h-[50px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] font-medium text-[15px] flex items-center justify-center gap-3 hover:bg-[var(--mw-bg-alt)] transition-all disabled:opacity-60 mw-press shadow-sm"
        >
          <GoogleMark />
          <span>{loading ? "Redirecting to Google…" : "Continue with Google"}</span>
          <ArrowRight className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 ml-auto hidden sm:block" />
        </button>
        <p className="text-center text-[12px] text-[var(--mw-ink-subtle)]">
          No passwords or one-time codes required.
        </p>
      </div>

      <div className="text-center space-y-2 pt-5 border-t border-[var(--mw-border)] text-[12.5px] leading-[1.6] text-[var(--mw-ink-subtle)]">
        <p>
          Explore course overviews and verify credentials without signing in.{" "}
          <Link href="/courses" className="underline underline-offset-2 text-[var(--mw-ink)]">
            Browse courses
          </Link>
        </p>
        <p>
          By continuing, you acknowledge our{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-[var(--mw-ink)]">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-[var(--mw-ink)]">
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
    <div className="relative mx-auto max-w-[1360px] px-5 py-16 sm:py-24 flex items-center justify-center min-h-[70svh]">
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full opacity-[0.07] -z-10"
        style={{ background: "radial-gradient(circle, #BD9953 0%, transparent 65%)" }}
        aria-hidden="true"
      />
      <Suspense fallback={<div className="w-full max-w-[440px] h-80 mw-surface rounded-[26px] animate-pulse" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
