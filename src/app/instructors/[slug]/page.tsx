import React from "react";
import Link from "next/link";

export default async function InstructorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <div className="mx-auto max-w-[780px] px-5 py-14 space-y-5">
      <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
        Instructor Profile
      </p>
      <h1 className="font-editorial text-[36px] text-[var(--mw-ink)] capitalize">
        {slug.replace(/-/g, " ")}
      </h1>
      <div className="mw-surface rounded-[22px] p-7 space-y-3">
        <p className="text-[15px] text-[var(--mw-ink-muted)]">
          MERITWISE faculty author curating structured, self-paced learning pathways focused on
          practical understanding and clear assessment standards.
        </p>
        <Link
          href="/courses"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
        >
          Browse courses
        </Link>
      </div>
    </div>
  );
}
