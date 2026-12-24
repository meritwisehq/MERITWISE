"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Moon, Search, Sun, Monitor, Menu, X, LogOut } from "lucide-react";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/certification", label: "Certification" },
  { href: "/verify", label: "Verify" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { preference, resolved, cycleTheme } = useTheme();
  const [compact, setCompact] = useState(false);
  const [elevated, setElevated] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }: { data: { user: unknown } }) => {
      setIsSignedIn(Boolean(data.user));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt: unknown, session: unknown) => {
      setIsSignedIn(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setIsSignedIn(false);
    window.location.href = "/";
  };

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setElevated(y > 20);
        if (y > lastY + 14 && y > 140) {
          setCompact(true);
        } else if (y < lastY - 10 || y < 90) {
          setCompact(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Dedicated workspace layouts render their own focused chrome
  if (pathname.startsWith("/admin") || pathname.startsWith("/attempt/")) {
    return null;
  }

  const activeNavHref =
    NAV_LINKS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      ?.href ?? null;
  const indicatorHref = hoveredHref ?? activeNavHref;

  return (
    <>
      <ScrollProgressBar />
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 transition-all duration-300 ease-out no-print px-3 sm:px-6",
          compact ? "pt-2" : "pt-3.5 sm:pt-4"
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-[1440px] flex items-center justify-between gap-3 px-4 sm:px-5 rounded-full transition-all duration-300 ease-out",
            compact ? "h-[48px]" : "h-[54px]",
            elevated
              ? "mw-glass mw-glass-elevated"
              : "bg-[#F8F6F0]/74 dark:bg-[#0C0C0B]/74 backdrop-blur-xl border border-[#111110]/[0.075] dark:border-white/[0.09] shadow-[0_8px_28px_-16px_rgba(17,17,16,0.12),inset_0_1px_0_rgba(255,255,255,0.78)] dark:shadow-[0_12px_30px_-16px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]"
          )}
          onMouseLeave={() => setHoveredHref(null)}
        >
          <span className="mw-glass-lens-bg" aria-hidden="true" />

          {/* Left: Original logo & wordmark */}
          <Link
            href="/"
            className="flex items-center min-h-[44px] pr-2 shrink-0"
            aria-label="MERITWISE home"
          >
            <SignatureLogo size={compact ? "sm" : "md"} showWordmark />
          </Link>

          {/* Center: Clean navigation with morphing liquid selection */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-0.5"
          >
            {NAV_LINKS.map((item) => {
              const active = activeNavHref === item.href;
              const isHighlighted = indicatorHref === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => setHoveredHref(item.href)}
                  onFocus={() => setHoveredHref(item.href)}
                  className={cn(
                    "relative px-4 py-1.5 min-h-[36px] inline-flex items-center rounded-full text-[14px] font-medium transition-colors whitespace-nowrap",
                    active
                      ? "text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="mw-nav-liquid-indicator"
                      transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                      className="absolute inset-0 rounded-full bg-[var(--mw-ink)]/[0.06] dark:bg-white/[0.09] -z-10"
                      aria-hidden="true"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, theme, account */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search courses and pages"
              title="Search (⌘K)"
              className={cn(
                "min-w-[36px] min-h-[36px] rounded-full inline-flex items-center justify-center gap-2 text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors mw-press",
                compact ? "px-2" : "px-2.5 lg:pr-2"
              )}
            >
              <Search className="w-[16px] h-[16px]" strokeWidth={1.75} />
              {!compact && (
                <>
                  <span className="hidden lg:inline text-[13.5px] font-medium">Search</span>
                  <kbd className="hidden lg:inline-flex items-center justify-center h-[20px] px-1.5 rounded-[5px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)]/80 text-[10.5px] font-medium text-[var(--mw-ink-subtle)] leading-none">
                    ⌘K
                  </kbd>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={`Theme: ${preference} (${resolved})`}
              aria-label={`Switch theme. Current: ${preference}`}
              className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors mw-press"
            >
              {preference === "system" ? (
                <Monitor className="w-[17px] h-[17px]" strokeWidth={1.75} />
              ) : resolved === "dark" ? (
                <Moon className="w-[17px] h-[17px]" strokeWidth={1.75} />
              ) : (
                <Sun className="w-[17px] h-[17px]" strokeWidth={1.75} />
              )}
            </button>

            {isSignedIn ? (
              <div className="hidden sm:inline-flex items-center gap-1.5 ml-1">
                <Link
                  href="/dashboard"
                  className={cn(
                    "inline-flex items-center justify-center rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink)] text-[13.5px] font-medium hover:bg-[var(--mw-ink)]/[0.04] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap mw-press",
                    compact ? "h-[34px] px-3.5" : "h-[36px] px-4"
                  )}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "hidden sm:inline-flex items-center justify-center ml-1 rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink)] text-[13.5px] font-medium hover:bg-[var(--mw-ink)]/[0.04] dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap mw-press",
                  compact ? "h-[34px] px-3.5" : "h-[36px] px-4"
                )}
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-[18px] h-[18px]" strokeWidth={1.75} />
              ) : (
                <Menu className="w-[18px] h-[18px]" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu sheet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileMenuOpen(false)}
                className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-[2px] -z-10"
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden mt-2 mx-auto max-w-[1440px] mw-glass mw-glass-elevated rounded-[22px] p-3 flex flex-col gap-0.5"
              >
                {NAV_LINKS.map((item) => {
                  const active = activeNavHref === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "min-h-[46px] px-4 flex items-center justify-between rounded-[12px] text-[15px] font-medium transition-colors",
                        active
                          ? "bg-[var(--mw-ink)]/[0.06] dark:bg-white/[0.09] text-[var(--mw-ink)]"
                          : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04]"
                      )}
                    >
                      {item.label}
                      {active && <MeritwiseAccent className="h-[7px] w-auto" />}
                    </Link>
                  );
                })}
                <div className="border-t border-[var(--mw-border)] my-1.5" />
                {isSignedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[46px] px-4 flex items-center rounded-[12px] text-[15px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/certificates"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[46px] px-4 flex items-center rounded-[12px] text-[15px] text-[var(--mw-ink-muted)] hover:bg-[var(--mw-ink)]/[0.04]"
                    >
                      Certificates
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="min-h-[46px] mt-1.5 rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink)] font-medium flex items-center justify-center gap-2 text-[14px]"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[46px] mt-1.5 mw-btn-primary text-[14.5px]"
                  >
                    Sign in
                  </Link>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
