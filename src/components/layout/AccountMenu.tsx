"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
} from "lucide-react";

interface AccountMenuProps {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  onSignOut: () => void;
}

const MENU_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-learning", label: "My courses", icon: BookOpen },
  { href: "/certificates", label: "My certificates", icon: Award },
  { href: "/purchases", label: "Purchase history", icon: Receipt },
  { href: "/profile", label: "Profile and settings", icon: Settings },
  { href: "/help", label: "Help and support", icon: HelpCircle },
] as const;

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "M").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Keyboard-accessible Liquid Glass account menu for signed-in learners.
 * Displays the Google profile photo with an initials fallback.
 */
export function AccountMenu({ name, email, avatarUrl, onSignOut }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const showImage = Boolean(avatarUrl) && !imgFailed;
  const initials = getInitials(name, email);

  return (
    <div ref={containerRef} className="relative ml-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Open account menu"
        className="w-[38px] h-[38px] rounded-full overflow-hidden border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] flex items-center justify-center text-[12.5px] font-semibold text-[var(--mw-ink)] hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-gold)]"
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl!}
            alt=""
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{initials}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2.5 w-[264px] mw-glass mw-glass-elevated rounded-[20px] p-2 z-50"
        >
          {(name || email) && (
            <div className="px-3 py-2.5 mb-1 border-b border-[var(--mw-border)]">
              {name && (
                <p className="text-[14px] font-medium text-[var(--mw-ink)] truncate">{name}</p>
              )}
              {email && (
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)] truncate">{email}</p>
              )}
            </div>
          )}

          <div className="space-y-0.5">
            {MENU_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] text-[13.5px] font-medium text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.05] dark:hover:bg-white/[0.08] transition-colors"
              >
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </div>

          <div className="mt-1 pt-1 border-t border-[var(--mw-border)]">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[12px] text-[13.5px] font-medium text-[var(--mw-danger)] hover:bg-[var(--mw-danger-bg)] transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
