import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-5 py-24 text-center space-y-5">
      <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
        404 · Not Found
      </p>
      <h1 className="font-editorial text-[42px] text-[var(--mw-ink)]">Page not found</h1>
      <p className="text-[15.5px] text-[var(--mw-ink-muted)]">
        The page you requested does not exist or may have moved.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] inline-flex items-center"
        >
          Return home
        </Link>
        <Link
          href="/courses"
          className="min-h-[46px] px-6 rounded-full border border-[var(--mw-border-strong)] font-medium text-[14.5px] inline-flex items-center"
        >
          Browse courses
        </Link>
      </div>
    </div>
  );
}
