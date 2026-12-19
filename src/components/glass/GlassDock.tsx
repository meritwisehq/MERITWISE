"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Award, User, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const DOCK_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/courses", label: "Courses", icon: Compass },
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/certificates", label: "Wallet", icon: Award },
  { href: "/profile", label: "Profile", icon: User },
] as const;

/**
 * WWDC25 Liquid Glass floating bottom dock for mobile viewports.
 * Contracts slightly on downward scroll and expands on upward scroll or focus.
 */
export function GlassDock() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);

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

  // Hide dock on lesson player / exam attempt / admin screens to keep focus unobstructed
  if (
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Mobile navigation"
      onFocus={() => setCompact(false)}
      className={cn(
        "md:hidden fixed bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-40 mw-glass mw-glass-elevated rounded-full px-2 w-max max-w-[calc(100vw-24px)] transition-all duration-250 no-print bg-[var(--mw-surface)]/85",
        compact ? "py-1 scale-[0.94]" : "py-1.5 scale-100"
      )}
    >
      <ul className="flex items-center justify-center gap-1">
        {DOCK_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                className={cn(
                  "flex flex-col items-center justify-center min-h-[44px] rounded-full text-[11px] font-medium transition-all",
                  compact ? "w-[48px] px-0" : "min-w-[58px] px-2.5",
                  active
                    ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                )}
              >
                <Icon className={cn("w-4 h-4", active && "text-[var(--mw-deep-gold)]")} />
                {!compact && <span className="mt-0.5 leading-none">{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
