"use client";

import React, { useState } from "react";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";

export function WishlistButton({
  courseId,
  initialSaved,
  isSignedIn,
  courseSlug,
}: {
  courseId: string;
  initialSaved: boolean;
  isSignedIn: boolean;
  courseSlug: string;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!isSignedIn) {
      router.push(`/login?next=${encodeURIComponent(`/course/${courseSlug}`)}`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/wishlists", {
        method: saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      if (res.ok) {
        setSaved(!saved);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      className="w-full h-[42px] rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium text-[var(--mw-ink)] inline-flex items-center justify-center gap-2 hover:bg-[var(--mw-ink)]/[0.04] transition-colors disabled:opacity-60"
    >
      <Bookmark className={`w-4 h-4 ${saved ? "fill-[var(--mw-gold)] text-[var(--mw-gold)]" : ""}`} />
      {saved ? "Saved to wishlist" : "Save for later"}
    </button>
  );
}
