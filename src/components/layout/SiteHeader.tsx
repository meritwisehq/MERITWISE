"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Award,
  BookOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import { ScrollProgressBar } from "./ScrollProgressBar";
import { cn } from "@/lib/utils";

interface HeaderUserInfo {
  initials: string;
  name: string;
  email: string;
}

function getInitialsFromUser(rawUser: unknown): HeaderUserInfo {
  const user = rawUser as {
    email?: string | null;
    user_metadata?: { full_name?: string | null; name?: string | null } | null;
  } | null;
  const email = user?.email?.trim() ?? "";
  const fullName =
    user?.user_metadata?.full_name?.trim() ||
    user?.user_metadata?.name?.trim() ||
    "";
  if (fullName) {
    const parts = fullName.split(/\s+/).filter(Boolean);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
    return { initials: initials || "ME", name: fullName, email };
  }
  if (email) {
    const prefix = email.split("@")[0] ?? "ME";
    const initials = prefix
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 2)
      .toUpperCase();
    return { initials: initials || "ME", name: prefix, email };
  }
  return { initials: "ME", name: "Account", email: "" };
}

const NAV_LINKS = [
  { href: "/courses", label: "Courses" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/certification", label: "Certification" },
  { href: "/verify", label: "Verify" },
  { href: "/blog", label: "Journal" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { resolved, setPreference } = useTheme();
  const [compact, setCompact] = useState(false);
  const [elevated, setElevated] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<HeaderUserInfo>({
    initials: "ME",
    name: "Account",
    email: "",
  });
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }: { data: { user: unknown } }) => {
      setIsSignedIn(Boolean(data.user));
      if (data.user) {
        setUserInfo(getInitialsFromUser(data.user));
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange(
      (_evt: unknown, session: unknown) => {
        const s = session as { user?: unknown } | null;
        setIsSignedIn(Boolean(s));
        if (s?.user) {
          setUserInfo(getInitialsFromUser(s.user));
        } else {
          setAccountMenuOpen(false);
          setUserInfo({ initials: "ME", name: "Account", email: "" });
        }
      }
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!accountMenuRef.current?.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onEsc);
    };
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (!supabase) return;
    setAccountMenuOpen(false);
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
            "mx-auto max-w-[1440px] flex items-center justify-between gap-3 pl-4 sm:pl-5 pr-2 sm:pr-2.5 rounded-full transition-all duration-300 ease-out",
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

          {/* Right: Search pill, 2-state theme toggle, divider, account avatar dropdown */}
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
              <div ref={accountMenuRef} className="relative hidden sm:inline-flex">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-label="Open account menu"
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className={cn(
                    "rounded-full flex items-center justify-center border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] text-[12px] font-semibold tracking-[0.03em] hover:border-[var(--mw-gold)] hover:bg-[var(--mw-gold-soft)]/50 transition-colors mw-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60",
                    compact ? "w-[34px] h-[34px]" : "w-[36px] h-[36px]"
                  )}
                >
                  {userInfo.initials}
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      role="menu"
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-[calc(100%+10px)] w-[232px] rounded-[18px] mw-glass mw-glass-elevated p-1.5 z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-[var(--mw-border)] mb-1">
                        <p className="text-[13px] font-semibold text-[var(--mw-ink)] truncate">
                          {userInfo.name}
                        </p>
                        {userInfo.email && (
                          <p className="text-[11.5px] text-[var(--mw-ink-subtle)] truncate">
                            {userInfo.email}
                          </p>
                        )}
                      </div>

                      <Link
                        role="menuitem"
                        href="/dashboard"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[var(--mw-ink-muted)]" strokeWidth={1.75} />
                        Dashboard
                      </Link>
                      <Link
                        role="menuitem"
                        href="/my-learning"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                      >
                        <BookOpen className="w-4 h-4" strokeWidth={1.75} />
                        My learning
                      </Link>
                      <Link
                        role="menuitem"
                        href="/certificates"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                      >
                        <Award className="w-4 h-4" strokeWidth={1.75} />
                        Certificates
                      </Link>
                      <Link
                        role="menuitem"
                        href="/settings"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
                      >
                        <Settings className="w-4 h-4" strokeWidth={1.75} />
                        Settings
                      </Link>

                      <div className="border-t border-[var(--mw-border)] my-1" />

                      <button
                        role="menuitem"
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" strokeWidth={1.75} />
                        Sign out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "hidden sm:inline-flex items-center justify-center rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] text-[13px] font-medium hover:border-[var(--mw-gold)] hover:bg-[var(--mw-gold-soft)]/50 transition-colors whitespace-nowrap mw-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/55",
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
