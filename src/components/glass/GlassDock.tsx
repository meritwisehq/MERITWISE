"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  Award,
  BookOpen,
  Compass,
  Home,
  LayoutDashboard,
  ShieldCheck,
  User,
} from "lucide-react";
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
  "/assessments",
  "/purchases",
  "/notifications",
  "/support",
] as const;

const HIDDEN_PREFIXES = ["/admin", "/attempt/", "/learn/", "/checkout/"] as const;

const WORKSPACE_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/my-learning", label: "Learning", icon: BookOpen },
  { href: "/certificates", label: "Wallet", icon: Award },
  { href: "/profile", label: "Profile", icon: User },
] as const;

/**
 * Floating WWDC25 Liquid Glass mobile bottom navigation bar.
 * - On authenticated workspace routes: Overview · Learning · Wallet · Profile
 * - On public routes: Home · Courses · Verify · Account/Sign in
 * - Hidden on focused flows (/admin, /attempt/, /learn/, /checkout/)
 * - Spring-animated active pill matching SquashToggle across the site.
 */
export function GlassDock() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const isHiddenRoute = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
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

  if (isHiddenRoute) {
    return null;
  }

  const useWorkspaceNav = isSignedIn && isWorkspaceRoute;
  const items = useWorkspaceNav
    ? WORKSPACE_ITEMS
    : ([
        { href: "/", label: "Home", icon: Home },
        { href: "/courses", label: "Courses", icon: Compass },
        { href: "/verify", label: "Verify", icon: ShieldCheck },
        {
          href: isSignedIn ? "/dashboard" : "/login",
          label: isSignedIn ? "Account" : "Sign in",
          icon: User,
        },
      ] as const);

  return (
    <nav
      aria-label={useWorkspaceNav ? "Learner navigation" : "Mobile navigation"}
      onFocus={() => setCompact(false)}
      className={cn(
        "md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 mw-glass mw-glass-elevated rounded-full px-1.5 w-max max-w-[calc(100vw-24px)] transition-all duration-250 no-print",
        compact ? "py-1 scale-[0.94]" : "py-1.5 scale-100"
      )}
    >
      <ul className="flex items-center justify-center gap-0.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={cn(
                  "relative flex flex-col items-center justify-center min-h-[44px] rounded-full text-[11px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60",
                  compact ? "w-[50px] px-0" : "min-w-[68px] px-3",
                  active
                    ? "text-[var(--mw-ink)]"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mw-mobile-dock-active"
                    transition={{ type: "spring", stiffness: 520, damping: 28, mass: 0.72 }}
                    className="mw-squash-droplet absolute inset-0 rounded-full -z-10"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    "w-[17px] h-[17px] transition-colors",
                    active && "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]"
                  )}
                  strokeWidth={1.8}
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
