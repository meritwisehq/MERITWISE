"use client";

import { useEffect } from "react";

export const RECENTLY_VIEWED_STORAGE_KEY = "mw_recently_viewed_courses_v1";

/**
 * Records the currently viewed course slug into scoped local storage (max 6 entries)
 * so the /courses catalogue can surface up to 3 recently viewed courses.
 */
export function RecentlyViewedTracker({ slug }: { slug: string }) {
  useEffect(() => {
    if (!slug) return;
    try {
      const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      const existing = Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [];
      const next = [slug, ...existing.filter((item) => item !== slug)].slice(0, 6);
      window.localStorage.setItem(RECENTLY_VIEWED_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }, [slug]);

  return null;
}
