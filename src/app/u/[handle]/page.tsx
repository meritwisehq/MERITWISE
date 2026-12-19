import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Skill Passport",
  robots: { index: false, follow: false },
};

export default async function SkillPassportPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;

  return (
    <div className="mx-auto max-w-[780px] px-5 py-16 text-center space-y-4">
      <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
        Skill Passport
      </p>
      <h1 className="font-editorial text-[34px] text-[var(--mw-ink)]">@{handle}</h1>
      <div className="mw-surface rounded-[24px] p-8 space-y-3">
        <p className="text-[15px] text-[var(--mw-ink-muted)]">
          This skill passport is private or has not been published by its owner. Meritwise skill
          passports are strictly opt-in and revocable anytime in Settings.
        </p>
        <Link
          href="/courses"
          className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
        >
          Explore free courses
        </Link>
      </div>
    </div>
  );
}
