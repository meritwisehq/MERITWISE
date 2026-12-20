"use client";

import React, { useState } from "react";
import { Trash2 } from "lucide-react";

export interface SavedNoteItem {
  id: string;
  kind: "note" | "bookmark";
  lessonTitle: string;
  timestampSeconds: number | null;
  text: string;
  createdAt: string;
}

export function NotesClient({ initial }: { initial: SavedNoteItem[] }) {
  const [items, setItems] = useState(initial);

  const remove = async (id: string, kind: "note" | "bookmark") => {
    const res = await fetch("/api/notes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, kind }),
    });
    if (res.ok) setItems((prev) => prev.filter((i) => !(i.id === id && i.kind === kind)));
  };

  if (items.length === 0) {
    return (
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        No saved notes yet. Add notes and bookmarks directly inside the Lesson Studio.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article
          key={`${item.kind}-${item.id}`}
          className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 flex items-start justify-between gap-4"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--mw-ink-subtle)]">
              <span className="capitalize font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {item.kind}
              </span>
              <span>{item.lessonTitle}</span>
              {item.timestampSeconds !== null && (
                <span className="font-mono">
                  {Math.floor(item.timestampSeconds / 60)}:{String(item.timestampSeconds % 60).padStart(2, "0")}
                </span>
              )}
            </div>
            <p className="text-[14.5px] text-[var(--mw-ink)] whitespace-pre-wrap break-words">
              {item.text}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void remove(item.id, item.kind)}
            aria-label={`Delete ${item.kind}`}
            className="p-2 rounded-full text-[var(--mw-ink-subtle)] hover:text-[var(--mw-danger)] hover:bg-[var(--mw-danger-bg)] shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </article>
      ))}
    </div>
  );
}
