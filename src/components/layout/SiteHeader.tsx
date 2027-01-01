"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Search, Sun, Menu, X, LogOut } from "lucide-react";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import { AccountMenu } from "./AccountMenu";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/certification", label: "Certification" },
  { href: "/verify", label: "Verify" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { resolved, setPreference } = useTheme();
  const [compact, setCompact] = useState(false);
  const [elevated, setElevated] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [accountInfo, setAccountInfo] = useState<{
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
  }>({});
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    const applyUser = (u: {
      email?: string;
      user_metadata?: Record<string, unknown>;
    } | null) => {
      setIsSignedIn(Boolean(u));
      if (u) {
        setAccountInfo({
          name:
            typeof u.user_metadata?.full_name === "string"
              ? u.user_metadata.full_name
              : typeof u.user_metadata?.name === "string"
                ? u.user_metadata.name
                : null,
          email: u.email ?? null,
          avatarUrl:
            typeof u.user_metadata?.avatar_url === "string"
              ? u.user_metadata.avatar_url
              : typeof u.user_metadata?.picture === "string"
                ? u.user_metadata.picture
                : null,
        });
      } else {
        setAccountInfo({});
      }
    };
    supabase.auth.getUser().then(({ data }) => {
      applyUser(data.user ?? null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      applyUser(session?.user ?? null);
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

  const toggleTheme = () => {
    setPreference(resolved === "dark" ? "light" : "dark");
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
        return;
      }

      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isEditable =
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target?.isContentEditable === true;
        if (!isEditable) {
          e.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Dedicated workspace layouts render their own focused chrome
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/learn/")
  ) {
    return null;
  }

  const activeNavHref =
    NAV_LINKS.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
      ?.href ?? null;
  const indicatorHref = hoveredHref ?? activeNavHref;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-40 transition-all duration-300 ease-out no-print px-3 sm:px-6",
          compact ? "pt-2" : "pt-3.5 sm:pt-4"
        )}
      >
        {/* Mobile-only progressive liquid blur veil above & behind top half of pill when scrolled */}
        <span
          aria-hidden="true"
          className={cn(
            "mw-top-blur-veil md:hidden pointer-events-none fixed top-0 inset-x-0 -z-10 transition-all duration-300 ease-out",
            compact ? "h-[36px]" : "h-[46px]",
            elevated ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          className={cn(
            "mx-auto max-w-[1440px] flex items-center justify-between gap-3 pl-4 sm:pl-5 pr-2 sm:pr-2.5 rounded-full transition-all duration-300 ease-out",
            compact ? "h-[48px]" : "h-[56px]",
            elevated ? "mw-glass mw-glass-elevated" : "mw-glass"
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

          {/* Right: Subtle search pill, 2-state theme toggle, divider, account menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search courses and pages"
              title="Search (⌘K or /)"
              className={cn(
                "min-w-[36px] min-h-[36px] rounded-full inline-flex items-center justify-center gap-2 border border-[var(--mw-border)] bg-[var(--mw-ink)]/[0.03] dark:bg-white/[0.05] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:border-[var(--mw-border-strong)] hover:bg-[var(--mw-ink)]/[0.055] dark:hover:bg-white/[0.08] transition-colors mw-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55",
                compact ? "px-2" : "px-2.5 lg:pl-3 lg:pr-2"
              )}
            >
              <Search className="w-[15px] h-[15px]" strokeWidth={1.75} />
              {!compact && (
                <>
                  <span className="hidden lg:inline text-[13px] font-medium">Search</span>
                  <kbd className="hidden lg:inline-flex items-center justify-center h-[20px] px-1.5 rounded-[6px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)]/90 text-[10px] font-medium text-[var(--mw-ink-subtle)] leading-none">
                    ⌘K
                  </kbd>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} mode`}
              className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors mw-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55"
            >
              {resolved === "dark" ? (
                <Moon className="w-[16.5px] h-[16.5px]" strokeWidth={1.75} />
              ) : (
                <Sun className="w-[16.5px] h-[16.5px]" strokeWidth={1.75} />
              )}
            </button>

            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-4 w-px bg-[var(--mw-border-strong)] mx-0.5"
            />

            {isSignedIn ? (
              <div className="hidden sm:inline-flex items-center">
                <AccountMenu
                  name={accountInfo.name}
                  email={accountInfo.email}
                  avatarUrl={accountInfo.avatarUrl}
                  onSignOut={handleSignOut}
                />
              </div>
            ) : pathname !== "/login" ? (
              <Link
                href="/login"
                className={cn(
                  "hidden sm:inline-flex items-center justify-center rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium hover:opacity-90 transition-all whitespace-nowrap mw-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55",
                  compact ? "h-[34px] px-3.5" : "h-[36px] px-4"
                )}
              >
                Sign in
              </Link>
            ) : null}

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

        {/* Mobile menu sheet — translucent forged glassmorphism */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileMenuOpen(false)}
                className="md:hidden fixed inset-0 bg-black/[0.08] dark:bg-black/30 backdrop-blur-[2px] -z-10"
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden mt-2.5 mx-auto max-w-[1440px] rounded-[24px] p-3 flex flex-col gap-1 bg-white/50 dark:bg-[#111110]/52 backdrop-blur-2xl backdrop-saturate-[185%] border border-white/65 dark:border-white/[0.14] shadow-[0_22px_54px_-18px_rgba(17,17,16,0.18),inset_0_1px_0_rgba(255,255,255,0.88),inset_0_-1px_0_rgba(17,17,16,0.05)] dark:shadow-[0_24px_60px_-18px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.18)]"
              >
                {NAV_LINKS.map((item) => {
                  const active = activeNavHref === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "min-h-[46px] px-4 flex items-center justify-between rounded-[14px] text-[15px] font-medium transition-colors",
                        active
                          ? "bg-[var(--mw-ink)]/[0.08] dark:bg-white/[0.12] text-[var(--mw-ink)] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                          : "text-[var(--mw-ink)]/80 hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08]"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="border-t border-[var(--mw-ink)]/[0.08] dark:border-white/[0.1] my-1.5" />
                {isSignedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[46px] px-4 flex items-center rounded-[14px] text-[15px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/certificates"
                      onClick={() => setMobileMenuOpen(false)}
                      className="min-h-[46px] px-4 flex items-center rounded-[14px] text-[15px] text-[var(--mw-ink)]/80 hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08]"
                    >
                      Certificates
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="min-h-[46px] mt-1.5 rounded-full border border-[var(--mw-ink)]/15 dark:border-white/20 bg-white/35 dark:bg-white/[0.06] text-[var(--mw-ink)] font-medium flex items-center justify-center gap-2 text-[14px] backdrop-blur-md"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </>
                ) : pathname !== "/login" ? (
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[46px] mt-1.5 rounded-full bg-[var(--mw-ink)]/92 text-[var(--mw-bg)] font-medium flex items-center justify-center text-[14.5px] shadow-[0_8px_22px_-8px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.22)]"
                  >
                    Sign in
                  </Link>
                ) : null}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
