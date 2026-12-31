"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, Check, Megaphone, Tag, X } from "lucide-react";
import { GoldAccent } from "@/components/brand/GoldAccent";
import { useEdgeNotifications } from "@/hooks/useNotifications";
import type { EdgeNotificationCategory, EdgeNotificationPublicItem } from "@/lib/notifications/types";
import { cn } from "@/lib/utils";
import styles from "./NotificationStyles.module.css";

const EXCLUDED_PREFIXES = [
  "/checkout",
  "/learn",
  "/attempt",
  "/assessments",
  "/certificates",
  "/login",
  "/auth",
  "/admin",
  "/payments",
];

function CategoryIcon({ category }: { category: EdgeNotificationCategory }) {
  if (category === "offer") return <Tag className="w-[18px] h-[18px]" strokeWidth={1.65} aria-hidden="true" />;
  if (category === "course") return <BookOpen className="w-[18px] h-[18px]" strokeWidth={1.65} aria-hidden="true" />;
  return <Megaphone className="w-[18px] h-[18px]" strokeWidth={1.65} aria-hidden="true" />;
}

function formatExpiryShort(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `Ends ${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  }).format(d)}`;
}

/**
 * MERITWISE Interactive Edge Notification System.
 * Discreetly integrated into the right viewport edge with seamless concave curves,
 * vertical category rail, and horizontal liquid expansion.
 * Automatically hidden when empty or on focused flows (checkout, lessons, exams, certs, admin).
 */
/**
 * Development-only preview items so the complete edge notification interaction
 * can be inspected locally when no live Supabase rows are published.
 * Strictly gated behind NODE_ENV === "development" — never shown in production.
 */
const DEV_PREVIEW_ITEMS: EdgeNotificationPublicItem[] = [
  {
    id: "dev-preview-offer",
    version: 1,
    category: "offer",
    label: "OFFERS",
    title: "A little more for your learning.",
    description: "Save 20% on eligible courses for a limited period.",
    actionType: "link",
    actionLabel: "Explore courses",
    actionUrl: "/courses",
    couponCode: "MERIT20",
    expiresAt: null,
    read: false,
  },
  {
    id: "dev-preview-course",
    version: 1,
    category: "course",
    label: "COURSE UPDATES",
    title: "Something new to explore.",
    description: "Discover our latest additions to the course catalogue.",
    actionType: "link",
    actionLabel: "View courses",
    actionUrl: "/courses",
    couponCode: null,
    expiresAt: null,
    read: false,
  },
  {
    id: "dev-preview-announcement",
    version: 1,
    category: "announcement",
    label: "ANNOUNCEMENTS",
    title: "Stay up to date.",
    description: "View important updates about your MERITWISE learning experience.",
    actionType: "link",
    actionLabel: "Learn more",
    actionUrl: "/how-it-works",
    couponCode: null,
    expiresAt: null,
    read: false,
  },
];

export function EdgeNotifications() {
  const pathname = usePathname();
  const { items: liveItems, markAsRead, trackEvent } = useEdgeNotifications();
  const [devReadIds, setDevReadIds] = useState<Set<string>>(() => new Set());

  const isDevPreview =
    process.env.NODE_ENV === "development" && liveItems.length === 0;

  const items: EdgeNotificationPublicItem[] = isDevPreview
    ? DEV_PREVIEW_ITEMS.map((item) => ({
        ...item,
        read: devReadIds.has(item.id),
      }))
    : liveItems;

  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [hiddenByEnv, setHiddenByEnv] = useState(false);

  const hostRef = useRef<HTMLElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const wingRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hoverTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const readTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const impressedRef = useRef<Set<string>>(new Set());

  const isExcludedRoute = EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p));

  // Hide automatically during fullscreen video playback or open native dialogs
  useEffect(() => {
    const check = () => {
      const hasFullscreen = Boolean(document.fullscreenElement);
      const hasOpenDialog = Boolean(document.querySelector("dialog[open]"));
      setHiddenByEnv(hasFullscreen || hasOpenDialog);
    };
    check();
    document.addEventListener("fullscreenchange", check);
    const observer = new MutationObserver(check);
    observer.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["open"] });
    return () => {
      document.removeEventListener("fullscreenchange", check);
      observer.disconnect();
    };
  }, []);

  const clearTimers = useCallback(() => {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (readTimerRef.current) {
      window.clearTimeout(readTimerRef.current);
      readTimerRef.current = null;
    }
  }, []);

  const closeAll = useCallback(() => {
    clearTimers();
    setOpen(false);
    setPinned(false);
    setActiveIndex(-1);
  }, [clearTimers]);

  // Close when navigating to a new route or when item list shrinks
  useEffect(() => {
    closeAll();
  }, [pathname, closeAll]);

  // Record one privacy-safe impression per eligible live item shown on screen
  useEffect(() => {
    if (isDevPreview || isExcludedRoute || hiddenByEnv || items.length === 0) return;
    for (const item of items) {
      const key = `${item.id}:v${item.version}`;
      if (!impressedRef.current.has(key)) {
        impressedRef.current.add(key);
        trackEvent(item.id, "impression");
      }
    }
  }, [items, isDevPreview, isExcludedRoute, hiddenByEnv, trackEvent]);

  // Outside click / focus dismissal
  useEffect(() => {
    if (!open) return;
    const onOutside = (e: Event) => {
      if (hostRef.current && !hostRef.current.contains(e.target as Node)) {
        closeAll();
      }
    };
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open, closeAll]);

  // Smoothly align horizontal wing to selected category icon while keeping inside viewport
  useEffect(() => {
    const rail = hostRef.current;
    const wing = wingRef.current;
    if (!rail || !wing || activeIndex < 0) return;
    const updateY = () => {
      const h = wing.offsetHeight || 130;
      const railH = 54 + items.length * 60 + 8;
      const iconCenterY = 54 + activeIndex * 60 + 30;
      const ideal = iconCenterY - h / 2;
      const clamped = Math.max(0, Math.min(Math.max(0, railH - h), ideal));
      rail.style.setProperty("--edge-wing-y", `${clamped}px`);
    };
    const raf = requestAnimationFrame(updateY);
    window.addEventListener("resize", updateY);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateY);
    };
  }, [activeIndex, items.length, open]);

  // Cleanup timers on unmount
  useEffect(() => () => clearTimers(), [clearTimers]);

  const selectCategory = useCallback(
    (idx: number) => {
      const item = items[idx];
      if (!item) return;
      if (readTimerRef.current) window.clearTimeout(readTimerRef.current);
      setOpen(true);
      setActiveIndex(idx);
      if (!isDevPreview) trackEvent(item.id, "open");

      // Mark read ONLY after ~900ms of actual viewing
      if (!item.read) {
        readTimerRef.current = window.setTimeout(() => {
          if (isDevPreview) {
            setDevReadIds((prev) => {
              const next = new Set(prev);
              next.add(item.id);
              return next;
            });
          } else {
            void markAsRead(item);
          }
        }, 900);
      }
    },
    [items, isDevPreview, markAsRead, trackEvent]
  );

  const handleCopyCoupon = async (item: EdgeNotificationPublicItem) => {
    if (!item.couponCode) return;
    try {
      await navigator.clipboard.writeText(item.couponCode);
      setCopiedId(item.id);
      if (!isDevPreview) trackEvent(item.id, "coupon_copy");
      window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 2000);
    } catch {
      // Clipboard blocked silently
    }
  };

  if (isExcludedRoute || hiddenByEnv || items.length === 0) {
    return null;
  }

  const unreadCount = items.filter((i) => !i.read).length;
  const activeItem = activeIndex >= 0 ? items[activeIndex] ?? null : null;

  return (
    <aside
      ref={hostRef}
      className={styles.host}
      style={{ "--edge-count": items.length } as React.CSSProperties}
      aria-label="MERITWISE updates"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        if (leaveTimerRef.current) {
          window.clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }
        if (!open) {
          hoverTimerRef.current = window.setTimeout(() => setOpen(true), 180);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        if (hoverTimerRef.current) {
          window.clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = null;
        }
        if (!pinned) {
          leaveTimerRef.current = window.setTimeout(() => closeAll(), 350);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          closeAll();
          bellRef.current?.focus();
        } else if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
          e.preventDefault();
          const dir = e.key === "ArrowDown" ? 1 : -1;
          const next = (activeIndex + dir + items.length) % items.length;
          selectCategory(next);
          btnRefs.current[next]?.focus();
        }
      }}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (!open || touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        if (endX - touchStartXRef.current > 48) {
          closeAll();
        }
        touchStartXRef.current = null;
      }}
    >
      <div className={cn(styles.rail, open && styles.railOpen)}>
        <button
          ref={bellRef}
          type="button"
          className={cn(styles.trigger, open && styles.triggerOpen)}
          aria-expanded={open}
          aria-controls="mw-edge-list"
          aria-label={
            open
              ? "Close updates"
              : unreadCount > 0
                ? `Open updates, ${unreadCount} unread`
                : "Open updates"
          }
          onClick={() => {
            if (open || pinned) {
              closeAll();
            } else {
              setPinned(true);
              setOpen(true);
              const firstUnread = Math.max(
                0,
                items.findIndex((i) => !i.read)
              );
              selectCategory(firstUnread);
            }
          }}
        >
          {open ? (
            <X className="w-[18px] h-[18px]" strokeWidth={1.7} aria-hidden="true" />
          ) : (
            <Bell className="w-[19px] h-[19px]" strokeWidth={1.65} aria-hidden="true" />
          )}
          {!open && unreadCount > 0 && (
            <span className={styles.unreadDot} aria-hidden="true">
              <GoldAccent variant="bullet" className="h-[6px] text-[var(--edge-gold)]" />
            </span>
          )}
        </button>

        <nav id="mw-edge-list" className={styles.list} aria-label="Update categories">
          {items.map((item, idx) => {
            const isSelected = activeIndex === idx;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  btnRefs.current[idx] = el;
                }}
                type="button"
                className={cn(
                  styles.catBtn,
                  !item.read && styles.catUnread,
                  isSelected && styles.catActive
                )}
                aria-expanded={isSelected}
                aria-controls="mw-edge-detail"
                aria-label={`${item.label}: ${item.title}`}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && open) {
                    selectCategory(idx);
                  }
                }}
                onClick={() => {
                  setPinned(true);
                  selectCategory(idx);
                }}
              >
                <span className={styles.catRing}>
                  <CategoryIcon category={item.category} />
                </span>
              </button>
            );
          })}
        </nav>

        {/* Horizontal expanding notification surface connected seamlessly to the vertical rail */}
        <section
          ref={wingRef}
          id="mw-edge-detail"
          aria-live="polite"
          className={cn(styles.wing, open && activeItem && styles.wingShow)}
        >
          {activeItem && (
            <div key={activeItem.id} className={styles.wingInner}>
              <span className={styles.wingLabel}>{activeItem.label}</span>
              <h2 className={styles.wingTitle}>{activeItem.title}</h2>
              <p className={styles.wingDesc}>{activeItem.description}</p>

              {activeItem.couponCode && (
                <div className={styles.couponRow}>
                  <span className={styles.couponCode}>{activeItem.couponCode}</span>
                  <button
                    type="button"
                    className={styles.couponBtn}
                    onClick={() => void handleCopyCoupon(activeItem)}
                  >
                    {copiedId === activeItem.id ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" /> Copied
                      </span>
                    ) : (
                      "Copy code"
                    )}
                  </button>
                </div>
              )}

              {(activeItem.actionUrl || activeItem.expiresAt) && (
                <div className={styles.wingFooter}>
                  {activeItem.actionUrl && activeItem.actionLabel && (
                    <Link
                      href={activeItem.actionUrl}
                      className={styles.actionLink}
                      onClick={() => {
                        if (!isDevPreview) trackEvent(activeItem.id, "click");
                        closeAll();
                      }}
                    >
                      <span>{activeItem.actionLabel}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  {activeItem.expiresAt && (
                    <span className={styles.expiry}>{formatExpiryShort(activeItem.expiresAt)}</span>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}
