import React from "react";

export default function CourseDetailLoading() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 sm:py-14" aria-busy="true">
      <div className="h-4 w-32 rounded-[6px] bg-[var(--mw-bg-alt)] animate-pulse mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="h-4 w-48 rounded-[6px] bg-[var(--mw-bg-alt)] animate-pulse" />
          <div className="h-14 w-3/4 rounded-[10px] bg-[var(--mw-bg-alt)] animate-pulse" />
          <div className="aspect-[16/9] w-full rounded-[16px] bg-[var(--mw-bg-alt)] animate-pulse" />
          <div className="h-24 w-full rounded-[10px] bg-[var(--mw-bg-alt)] animate-pulse" />
        </div>
        <div className="lg:col-span-4">
          <div className="h-96 w-full rounded-[22px] bg-[var(--mw-bg-alt)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
