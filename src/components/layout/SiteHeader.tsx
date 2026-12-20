"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Search, Sun, Monitor, Menu, X, LogOut } from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { createClient } from "@/lib/supabase/client";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/courses", label: "Explore courses" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/verify", label: "Verify certificate" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const { preference, resolved, cycleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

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
    const onScroll = () => setScrolled(window.scrollY > 12);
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

  // Dedicated workspace layouts render their own compact chrome
  if (pathname.startsWith("/admin") || pathname.startsWith("/attempt/")) {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-all duration-250 no-print px-3 sm:px-6",
          scrolled ? "pt-2 pb-2" : "pt-3.5 pb-2"
        )}
      >
        <div
          className={cn(
            "mx-auto max-w-[1360px] flex items-center justify-between gap-3 px-4 sm:px-5 h-[58px] rounded-full transition-all duration-250",
            scrolled
              ? "mw-glass mw-glass-elevated"
              : "mw-glass"
          )}
        >
          <Link
            href="/"
            className="flex items-center min-h-[44px] pr-2 rounded-full shrink-0"
            aria-label="MERITWISE home"
          >
            <BrandMark variant="auto" size="md" showWordmark />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "px-4 py-2 min-h-[40px] inline-flex items-center rounded-full text-[13.5px] font-medium transition-colors whitespace-nowrap",
                    active
                      ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-border)]/50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search courses and pages (Command K)"
              className="inline-flex items-center gap-2 min-h-[40px] px-3 rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface)]/70 text-[13px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors mw-press"
            >
              <Search className="w-4 h-4" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden lg:inline text-[11px] font-mono px-1.5 py-0.5 rounded bg-[var(--mw-border)]/70 text-[var(--mw-ink-muted)]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={`Theme: ${preference} (resolved: ${resolved})`}
              aria-label={`Switch theme. Current: ${preference}`}
              className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--mw-border-strong)] bg-[var(--mw-surface)]/90 text-[var(--mw-ink)] hover:bg-[var(--mw-gold-soft)] transition-colors mw-press"
            >
              {preference === "system" ? (
                <Monitor className="w-4 h-4" />
              ) : resolved === "dark" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            {isSignedIn ? (
              <div className="hidden sm:inline-flex items-center gap-1.5">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap mw-press"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--mw-border)] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap mw-press"
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center border border-[var(--mw-border)] bg-[var(--mw-surface)]/70 text-[var(--mw-ink)]"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden mt-2 mx-auto max-w-[1360px] mw-glass mw-glass-elevated rounded-[22px] p-3 flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] px-4 flex items-center rounded-[14px] text-[15px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-border)]/50"
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-[var(--mw-border)] my-1" />
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-4 flex items-center rounded-[14px] text-[15px] text-[var(--mw-ink-muted)] hover:bg-[var(--mw-border)]/50"
            >
              Student Dashboard
            </Link>
            <Link
              href="/help"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[44px] px-4 flex items-center rounded-[14px] text-[15px] text-[var(--mw-ink-muted)] hover:bg-[var(--mw-border)]/50"
            >
              Help Centre & FAQ
            </Link>
            {isSignedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="min-h-[44px] mt-1 rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink)] font-semibold flex items-center justify-center gap-2 text-[14px]"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] mt-1 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold flex items-center justify-center text-[14px]"
              >
                Sign in with Google
              </Link>
            )}
          </div>
        )}
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
