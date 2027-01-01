"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
 * Floating Liquid Glass mobile bottom navigation bar.
 * - Monochromatic two-layer optical stack: the bottom track is a darker
 *   translucent glass version of the lighter, luminous active droplet above it.
 * - Light mode: warm frosted taupe/stone track + luminous ivory glass lens (deep-gold icon).
 * - Dark mode:  deep smoked obsidian track + lighter graphite glass lens (champagne-gold icon).
 * - Pointer-tracked specular sheen via rAF CSS vars + squash-and-stretch spring physics.
 */
export function GlassDock() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [squashing, setSquashing] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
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
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = navRef.current;
    if (!el) return;
    const { clientX, clientY } = e;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
      const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
      el.style.setProperty("--mw-dock-mx", `${x.toFixed(1)}%`);
      el.style.setProperty("--mw-dock-my", `${y.toFixed(1)}%`);
      el.style.setProperty("--mw-dock-spot", "0.85");
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.setProperty("--mw-dock-spot", "0.38");
  }, []);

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
      ref={navRef}
      aria-label={useWorkspaceNav ? "Learner navigation" : "Mobile navigation"}
      onFocus={() => setCompact(false)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "mw-dock-track md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 isolate overflow-hidden rounded-full px-1.5 w-max max-w-[calc(100vw-24px)] transition-all duration-300 no-print",
        compact ? "py-1 scale-[0.94]" : "py-1.5 scale-100"
      )}
    >
      <ul className="relative z-10 flex items-center justify-center gap-0.5">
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
                  "relative flex flex-col items-center justify-center min-h-[44px] rounded-full text-[11px] font-medium tracking-[-0.01em] transition-[color,transform] duration-200 active:scale-[0.93] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--mw-gold)]/70",
                  compact ? "w-[52px] px-0" : "min-w-[74px] px-4",
                  active
                    ? "text-[#171512] dark:text-[#F8F6F1] font-semibold"
                    : "text-[#3B362E] hover:text-[#171512] dark:text-[#B4AFA5] dark:hover:text-[#F8F6F1]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mw-mobile-dock-active"
                    animate={{
                      scaleX: squashing ? 1.15 : 1,
                      scaleY: squashing ? 0.84 : 1,
                    }}
                    transition={{
                      layout: { type: "spring", stiffness: 520, damping: 30, mass: 0.72 },
                      scaleX: { type: "spring", stiffness: 640, damping: 20 },
                      scaleY: { type: "spring", stiffness: 640, damping: 20 },
                    }}
                    className="mw-dock-droplet absolute inset-0 rounded-full -z-10 overflow-hidden"
                    aria-hidden="true"
                  />
                )}
                <motion.span
                  animate={{ scale: active ? 1.05 : 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  className="relative flex items-center justify-center"
                >
                  <Icon
                    className={cn(
                      "w-[17px] h-[17px] transition-colors duration-200",
                      active && "text-[#8A692F] dark:text-[#E8D5A3]"
                    )}
                    strokeWidth={active ? 2.1 : 1.75}
                  />
                </motion.span>
                {!compact && <span className="mt-0.5 leading-none">{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
