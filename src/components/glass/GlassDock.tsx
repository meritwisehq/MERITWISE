"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Award, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const WORKSPACE_PREFIXES = [
  "/dashboard",
  "/my-learning",
  "/certificates",
  "/history",
  "/profile",
  "/settings",
  "/saved",
  "/notes",
  "/assessments",
  "/purchases",
  "/notifications",
  "/support",
] as const;

const DOCK_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/my-learning", label: "Learning", icon: BookOpen },
  { href: "/certificates", label: "Wallet", icon: Award },
  { href: "/profile", label: "Profile", icon: User },
] as const;

/**
 * Floating mobile bottom dock reserved exclusively for signed-in learners
 * inside authenticated workspace routes. Never rendered for public visitors.
 */
export function GlassDock() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const isWorkspaceRoute = WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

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

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > lastY + 18 && y > 120) {
          setCompact(true);
        } else if (y < lastY - 12 || y < 80) {
          setCompact(false);
        }
        lastY = y;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!isSignedIn || !isWorkspaceRoute) {
    return null;
  }

  return (
    <nav
      aria-label="Learner navigation"
      onFocus={() => setCompact(false)}
      className={cn(
        "md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 mw-glass mw-glass-elevated rounded-full px-2 w-max max-w-[calc(100vw-24px)] transition-all duration-250 no-print",
        compact ? "py-1 scale-[0.95]" : "py-1.5 scale-100"
      )}
    >
      <ul className="flex items-center justify-center gap-1">
        {DOCK_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={cn(
                  "flex flex-col items-center justify-center min-h-[44px] rounded-full text-[11px] font-medium transition-all",
                  compact ? "w-[48px] px-0" : "min-w-[66px] px-3",
                  active
                    ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                )}
              >
                <Icon
                  className={cn("w-[17px] h-[17px]", active && "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]")}
                  strokeWidth={1.75}
                />
                {!compact && <span className="mt-0.5 leading-none">{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
