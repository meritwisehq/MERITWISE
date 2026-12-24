"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Bookmark,
  BookOpen,
  ClipboardCheck,
  History,
  LayoutDashboard,
  LifeBuoy,
  Bell,
  Receipt,
  Settings,
  StickyNote,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/my-learning", label: "My learning", icon: BookOpen },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/profile", label: "Profile", icon: User },
] as const;

const SECONDARY_NAV = [
  { href: "/history", label: "History", icon: History },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/purchases", label: "Purchases", icon: Receipt },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/support", label: "Support", icon: LifeBuoy },
] as const;

export function StudentShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-8 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mw-dock-safe-bottom">
      <aside className="lg:col-span-3 space-y-6 lg:sticky lg:top-28 lg:border-r lg:border-[var(--mw-border)] lg:pr-6">
        <nav aria-label="Student primary navigation" className="space-y-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
            Workspace
          </p>
          {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3 min-h-[42px] rounded-[10px] text-[14.5px] font-medium transition-colors",
                  active
                    ? "bg-[var(--mw-ink)]/[0.06] dark:bg-white/[0.08] text-[var(--mw-ink)]"
                    : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.03] dark:hover:bg-white/[0.04]"
                )}
              >
                <Icon
                  className={cn("w-4 h-4", active && "text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]")}
                  strokeWidth={1.75}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        <nav
          aria-label="Student secondary navigation"
          className="space-y-1.5 pt-5 border-t border-[var(--mw-border)]"
        >
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
            Library &amp; Account
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-0.5">
            {SECONDARY_NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13.5px] transition-colors",
                    active
                      ? "bg-[var(--mw-ink)]/[0.05] dark:bg-white/[0.07] font-medium text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.03]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </aside>

      <div className="lg:col-span-9 space-y-10 min-w-0">
        <header className="space-y-2 pb-6 border-b border-[var(--mw-border)]">
          <h1
            className="font-medium tracking-[-0.04em] leading-[1.06] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[620px]">
              {subtitle}
            </p>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}
