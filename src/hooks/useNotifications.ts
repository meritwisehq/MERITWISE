"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { EdgeNotificationPublicItem } from "@/lib/notifications/types";

const GUEST_READ_STORAGE_KEY = "mw-edge-notif-reads-v1";

function readGuestStore(): Record<string, number> {
  try {
    const raw = localStorage.getItem(GUEST_READ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function writeGuestRead(key: string): void {
  try {
    const store = readGuestStore();
    store[key] = Date.now();
    // Prune entries older than 90 days
    const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
    for (const [k, ts] of Object.entries(store)) {
      if (!Number.isFinite(ts) || ts < cutoff) delete store[k];
    }
    localStorage.setItem(GUEST_READ_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Storage blocked or quota exceeded — degrade silently
  }
}

export function useEdgeNotifications() {
  const [items, setItems] = useState<EdgeNotificationPublicItem[]>([]);
  const [isAuthed, setIsAuthed] = useState(false);
  const boundaryTimerRef = useRef<number | null>(null);
  const inFlightRef = useRef(false);

  const fetchFeed = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const res = await fetch("/api/edge-notifications", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        ok?: boolean;
        data?: {
          items?: EdgeNotificationPublicItem[];
          authenticated?: boolean;
          nextBoundaryIso?: string | null;
        };
      };
      if (!json.ok || !json.data) return;

      const authed = Boolean(json.data.authenticated);
      setIsAuthed(authed);

      const guestReads = authed ? {} : readGuestStore();
      const hydrated = (json.data.items ?? []).map((item) => ({
        ...item,
        read: item.read || Boolean(guestReads[`${item.id}:v${item.version}`]),
      }));
      setItems(hydrated);

      // Schedule automatic refetch when next scheduled notification activates or expires
      if (boundaryTimerRef.current) {
        window.clearTimeout(boundaryTimerRef.current);
        boundaryTimerRef.current = null;
      }
      if (json.data.nextBoundaryIso) {
        const delay = new Date(json.data.nextBoundaryIso).getTime() - Date.now() + 800;
        if (delay > 500 && delay < 24 * 60 * 60 * 1000) {
          boundaryTimerRef.current = window.setTimeout(() => {
            void fetchFeed();
          }, delay);
        }
      }
    } catch {
      // Fail closed & hide widget gracefully if unavailable
      setItems([]);
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    void fetchFeed();

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void fetchFeed();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Subscribe to auth changes & Realtime change signals (never sends private data over socket)
    const supabase = createClient();
    let unsubAuth: (() => void) | null = null;
    let channel: ReturnType<NonNullable<typeof supabase>["channel"]> | null = null;

    if (supabase) {
      const { data: authSub } = supabase.auth.onAuthStateChange((evt) => {
        if (evt === "SIGNED_OUT") {
          setItems([]);
          setIsAuthed(false);
        }
        void fetchFeed();
      });
      unsubAuth = () => authSub.subscription.unsubscribe();

      // Debounced change signal on edge_notifications triggers a secure server refetch
      channel = supabase
        .channel("edge-notifications-sync")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "edge_notifications" },
          () => {
            void fetchFeed();
          }
        )
        .subscribe();
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (boundaryTimerRef.current) window.clearTimeout(boundaryTimerRef.current);
      unsubAuth?.();
      if (supabase && channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [fetchFeed]);

  const markAsRead = useCallback(
    async (item: EdgeNotificationPublicItem) => {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id && x.version === item.version ? { ...x, read: true } : x))
      );
      if (isAuthed) {
        try {
          await fetch("/api/edge-notifications/read", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              notification_id: item.id,
              notification_version: item.version,
            }),
          });
        } catch {
          // Non-fatal
        }
      } else {
        writeGuestRead(`${item.id}:v${item.version}`);
      }
    },
    [isAuthed]
  );

  const trackEvent = useCallback(
    (notificationId: string, eventType: "impression" | "open" | "click" | "coupon_copy") => {
      try {
        void fetch("/api/edge-notifications/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notification_id: notificationId, event_type: eventType }),
          keepalive: true,
        });
      } catch {
        // Non-fatal
      }
    },
    []
  );

  return { items, markAsRead, trackEvent };
}
