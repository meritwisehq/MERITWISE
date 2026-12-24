import React from "react";

export default function CoursesLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12" aria-busy="true">
      <div className="space-y-4 max-w-[600px]">
        <div className="h-12 w-56 rounded-[10px] bg-[var(--mw-bg-alt)] animate-pulse" />
        <div className="h-5 w-full rounded-[8px] bg-[var(--mw-bg-alt)] animate-pulse" />
      </div>
      <div className="h-12 w-full rounded-[10px] bg-[var(--mw-bg-alt)] animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="space-y-4">
            <div className="aspect-[16/9] w-full rounded-[14px] bg-[var(--mw-bg-alt)] animate-pulse" />
            <div className="h-4 w-1/3 rounded-[6px] bg-[var(--mw-bg-alt)] animate-pulse" />
            <div className="h-6 w-3/4 rounded-[6px] bg-[var(--mw-bg-alt)] animate-pulse" />
            <div className="h-4 w-full rounded-[6px] bg-[var(--mw-bg-alt)] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
