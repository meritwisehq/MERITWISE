"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Playfair_Display } from "next/font/google";
import { motion } from "motion/react";
import { ArrowRight, Info, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { safeLocalPath } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const loginSerif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-login-serif",
  display: "swap",
});

/** Official multicoloured Google "G" mark per Google Identity Branding Guidelines. */
function GoogleLogo() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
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
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function resolveFriendlyError(code: string | null): string | null {
  switch (code) {
    case "cancelled":
    case "access_denied":
      return "Sign-in was cancelled. You can try again whenever you're ready.";
    case "expired":
      return "Your session has expired. Sign in again to continue.";
    case "network":
      return "We couldn't connect to Google. Check your internet connection and try again.";
    case "institutional":
      return "Your organisation may restrict Google sign-in. Try using a personal Google account.";
    case "unavailable":
      return "Sign-in is temporarily unavailable. Please try again shortly.";
    case "auth_callback_failed":
    case "missing_code":
      return "We couldn't sign you in. Please try again.";
    default:
      return null;
  }
}

function LoginCard() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = safeLocalPath(params.get("next"), "/dashboard");
  const urlError = resolveFriendlyError(params.get("error"));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(urlError);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) {
        router.replace(nextPath);
      }
    });
    return () => {
      active = false;
    };
  }, [nextPath, router]);

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError("Sign-in is temporarily unavailable. Please try again shortly.");
      return;
    }

    setLoading(true);
    try {
      const origin = window.location.origin;
      const { error: authErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          scopes: "openid email profile",
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (authErr) {
        setError("We couldn't connect to Google. Check your internet connection and try again.");
        setLoading(false);
      }
    } catch {
      setError("We couldn't connect to Google. Check your internet connection and try again.");
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[468px] space-y-6"
    >
      <div
        className="rounded-[30px] p-7 sm:p-11 space-y-7 border border-white/75 dark:border-white/10 backdrop-blur-[28px] bg-white/[0.68] dark:bg-[#171719]/[0.66]"
        style={{
          boxShadow:
            "0 24px 64px -20px rgba(17, 17, 17, 0.09), 0 4px 16px -4px rgba(17, 17, 17, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
        }}
      >
        {/* Brand symbol & heading */}
        <div className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="scale-[0.9] origin-center">
              <BrandMark size="lg" variant="auto" showWordmark={false} />
            </div>
          </div>
          <div className="space-y-2.5">
            <h1
              className="font-normal text-[28px] sm:text-[35px] leading-[1.12] tracking-[-0.02em] text-[var(--mw-ink)]"
              style={{ fontFamily: "var(--font-login-serif), var(--font-serif), Georgia, serif" }}
            >
              Welcome to MERITWISE
            </h1>
            <p className="text-[15.5px] leading-[1.52] text-[var(--mw-ink-muted)] max-w-[32ch] mx-auto">
              Access your courses, track your progress and earn certificates.
            </p>
          </div>
        </div>

        {/* Human-readable authentication error */}
        {error && (
          <div
            role="alert"
            className="rounded-[16px] border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] px-4 py-3.5 text-[13.5px] leading-[1.5] text-[var(--mw-ink)] space-y-2"
          >
            <p>{error}</p>
            <div className="flex items-center gap-4 text-[13px] font-medium">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="underline underline-offset-4 hover:opacity-75"
              >
                Try again
              </button>
              <Link href="/help#contact" className="underline underline-offset-4 hover:opacity-75">
                Get help
              </Link>
            </div>
          </div>
        )}

        {/* Official Google Sign-In button */}
        <div className="space-y-3.5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-[54px] px-6 rounded-full flex items-center justify-center gap-3 text-[15px] font-medium tracking-[0.005em] transition-all duration-200 border border-[#747775]/40 dark:border-[#8E918F]/55 bg-white dark:bg-[#131314] text-[#1F1F1F] dark:text-[#E3E3E3] hover:bg-[#F7F8F8] dark:hover:bg-[#1E1F20] hover:shadow-[0_4px_14px_-4px_rgba(0,0,0,0.12)] active:scale-[0.99] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-gold)]"
          >
            {loading ? (
              <>
                <Loader2 className="w-[18px] h-[18px] animate-spin text-[var(--mw-ink-muted)]" aria-hidden="true" />
                <span>Connecting to Google…</span>
              </>
            ) : (
              <>
                <GoogleLogo />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Subtle concise personal account recommendation */}
          <p className="flex items-center justify-center gap-1.5 text-[12.5px] leading-[1.45] text-[var(--mw-ink-subtle)] text-center">
            <Info className="w-3.5 h-3.5 shrink-0 opacity-80" strokeWidth={1.7} aria-hidden="true" />
            <span>We recommend using your personal Google account.</span>
          </p>
        </div>

        {/* Legal acknowledgement & support */}
        <div className="pt-5 border-t border-[var(--mw-border)] text-center space-y-3">
          <p className="text-[12.5px] leading-[1.55] text-[var(--mw-ink-subtle)]">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2 text-[var(--mw-ink)] hover:opacity-75">
              Terms of Use
            </Link>{" "}
            and acknowledge our{" "}
            <Link href="/privacy" className="underline underline-offset-2 text-[var(--mw-ink)] hover:opacity-75">
              Privacy Policy
            </Link>
            .
          </p>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
            Having trouble signing in?{" "}
            <Link
              href="/help#contact"
              className="font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:opacity-75"
            >
              Get help
            </Link>
          </p>
        </div>
      </div>

      {/* Subtle optional secondary navigation */}
      <div className="text-center">
        <Link
          href="/courses"
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
        >
          <span>Explore courses</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div
      className={`${loginSerif.variable} relative mx-auto w-full px-5 sm:px-8 py-12 sm:py-16 flex items-center justify-center min-h-[calc(100svh-112px)]`}
      style={{
        background:
          "radial-gradient(62% 52% at 50% 44%, color-mix(in srgb, var(--mw-champagne) 22%, transparent) 0%, transparent 100%)",
      }}
    >
      <Suspense
        fallback={
          <div className="w-full max-w-[468px] h-[420px] rounded-[30px] border border-[var(--mw-border)] bg-[var(--mw-surface)] animate-pulse" />
        }
      >
        <LoginCard />
      </Suspense>
    </div>
  );
}
