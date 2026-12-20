"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  href: string | null;
  readAt: string | null;
  createdAt: string;
}

export function NotificationsClient({ initial }: { initial: NotificationItem[] }) {
  const [items, setItems] = useState(initial);
  const unreadCount = items.filter((i) => !i.readAt).length;

  const markRead = async (id?: string) => {
    const res = await fetch("/api/notifications/read", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { all: true }),
    });
    if (res.ok) {
      const now = new Date().toISOString();
      setItems((prev) =>
        prev.map((item) => (!id || item.id === id ? { ...item, readAt: item.readAt ?? now } : item))
      );
    }
  };

  if (items.length === 0) {
    return (
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        You&apos;re all caught up. Only course purchase receipts and first certificate-ready
        messages are ever sent by email.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void markRead()}
            className="text-[13px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1.5"
          >
            <Check className="w-3.5 h-3.5" /> Mark all as read ({unreadCount})
          </button>
        </div>
      )}
      <div className="divide-y divide-[var(--mw-border)] rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
        {items.map((n) => (
          <div
            key={n.id}
            className={`p-5 flex items-start justify-between gap-4 ${n.readAt ? "opacity-75" : ""}`}
          >
            <div className="flex items-start gap-3">
              <Bell className={`w-4 h-4 mt-1 shrink-0 ${n.readAt ? "text-[var(--mw-ink-subtle)]" : "text-[var(--mw-gold)]"}`} />
              <div className="space-y-1">
                <p className="text-[15px] font-medium text-[var(--mw-ink)]">{n.title}</p>
                <p className="text-[13.5px] text-[var(--mw-ink-muted)]">{n.body}</p>
                <p className="text-[12px] text-[var(--mw-ink-subtle)]">
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(n.createdAt))}
                </p>
                {n.href && (
                  <Link href={n.href} className="inline-block text-[13px] underline text-[var(--mw-ink)] pt-1">
                    Open
                  </Link>
                )}
              </div>
            </div>
            {!n.readAt && (
              <button
                type="button"
                onClick={() => void markRead(n.id)}
                className="text-[12.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] shrink-0"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
