"use client";

import React, { useEffect, useRef, useState } from "react";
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
 * - Distinct background track vs. lifted inverted active droplet:
 *   Light mode: warm frosted stone track + obsidian active capsule (gold icon)
 *   Dark mode:  smoked obsidian frosted track + warm ivory active capsule (deep-gold icon)
 * - Real squash-and-stretch spring physics matching SquashToggle across the site.
 */
export function GlassDock() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [squashing, setSquashing] = useState(false);
  const prevPathRef = useRef<string>(pathname);
  const squashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHiddenRoute = HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isWorkspaceRoute = WORKSPACE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  // Trigger squash-and-stretch droplet physics on every tab navigation
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      setSquashing(true);
      if (squashTimerRef.current) clearTimeout(squashTimerRef.current);
      squashTimerRef.current = setTimeout(() => setSquashing(false), 260);
    }
    return () => {
      if (squashTimerRef.current) clearTimeout(squashTimerRef.current);
    };
  }, [pathname]);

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
        "md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 rounded-full px-1.5 w-max max-w-[calc(100vw-24px)] transition-all duration-300 no-print",
        // Distinct frosted outer layer so the lifted active pill pops unmistakably
        "bg-[#E8E3D9]/86 backdrop-blur-2xl backdrop-saturate-[180%] border border-[#141311]/[0.12]",
        "shadow-[0_18px_42px_-16px_rgba(17,16,14,0.28),inset_0_1px_0_rgba(255,255,255,0.68),inset_0_-1px_0_rgba(17,16,14,0.06)]",
        "dark:bg-[#191917]/88 dark:border-white/[0.14]",
        "dark:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-1px_0_rgba(0,0,0,0.5)]",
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
                onClick={() => {
                  if (!active) {
                    setSquashing(true);
                    if (squashTimerRef.current) clearTimeout(squashTimerRef.current);
                    squashTimerRef.current = setTimeout(() => setSquashing(false), 260);
                  }
                }}
                className={cn(
                  "relative flex flex-col items-center justify-center min-h-[44px] rounded-full text-[11px] font-medium transition-transform duration-150 active:scale-[0.92] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/60",
                  compact ? "w-[50px] px-0" : "min-w-[70px] px-3.5",
                  active
                    ? "text-[#F8F6F1] dark:text-[#141311]"
                    : "text-[#4D4A43] hover:text-[#141311] dark:text-[#B5B2AA] dark:hover:text-[#F8F6F1]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mw-mobile-dock-active"
                    animate={{
                      scaleX: squashing ? 1.16 : 1,
                      scaleY: squashing ? 0.82 : 1,
                    }}
                    transition={{
                      layout: { type: "spring", stiffness: 520, damping: 28, mass: 0.72 },
                      scaleX: { type: "spring", stiffness: 640, damping: 20 },
                      scaleY: { type: "spring", stiffness: 640, damping: 20 },
                    }}
                    className={cn(
                      "absolute inset-0 rounded-full -z-10",
                      "bg-[#161614] shadow-[0_6px_16px_-4px_rgba(17,16,14,0.42),inset_0_1px_0_rgba(255,255,255,0.18)]",
                      "dark:bg-[#F3EFE6] dark:shadow-[0_6px_18px_-4px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.9)]"
                    )}
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    "w-[17px] h-[17px] transition-colors",
                    active && "text-[#E8D5A3] dark:text-[#8A692F]"
                  )}
                  strokeWidth={active ? 2 : 1.75}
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
