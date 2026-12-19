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
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <aside className="lg:col-span-3 space-y-5 lg:sticky lg:top-24">
        <div className="mw-surface rounded-[22px] p-3 space-y-4">
          <nav aria-label="Student primary navigation" className="space-y-1">
            <p className="px-3 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mw-ink-subtle)]">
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
                    "flex items-center gap-3 px-3 min-h-[42px] rounded-[12px] text-[14px] font-medium transition-colors",
                    active
                      ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                      : "text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  <Icon className={cn("w-4 h-4", active && "text-[var(--mw-deep-gold)]")} />
                  {label}
                </Link>
              );
            })}
          </nav>

          <nav aria-label="Student secondary navigation" className="space-y-0.5 pt-3 border-t border-[var(--mw-border)]">
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--mw-ink-subtle)]">
              Records & Preferences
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
                      "flex items-center gap-2.5 px-3 min-h-[38px] rounded-[10px] text-[13px] transition-colors",
                      active
                        ? "bg-[var(--mw-surface-muted)] font-semibold text-[var(--mw-ink)]"
                        : "text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)] hover:text-[var(--mw-ink)]"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </aside>

      <div className="lg:col-span-9 space-y-6">
        <header className="space-y-1">
          <h1 className="font-editorial text-[32px] sm:text-[40px] leading-tight text-[var(--mw-ink)]">
            {title}
          </h1>
          {subtitle && <p className="text-[15px] text-[var(--mw-ink-muted)]">{subtitle}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}
