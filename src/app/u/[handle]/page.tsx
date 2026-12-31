import React from "react";
import Link from "next/link";
import { Award, ShieldCheck } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateIST } from "@/lib/format";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";

export const dynamic = "force-dynamic";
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
  const supabase = await createServerSupabaseClient();

  let publicProfile: {
    id: string;
    display_name: string | null;
    handle: string | null;
    college: string | null;
    state: string | null;
  } | null = null;
  let credentials: Array<{
    public_code: string;
    course_title: string;
    issued_at: string;
    status: string;
  }> = [];

  if (supabase) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, display_name, handle, college, state, passport_public")
      .eq("handle", handle.toLowerCase())
      .maybeSingle();

    if (profile && profile.passport_public) {
      publicProfile = {
        id: String(profile.id),
        display_name: profile.display_name ? String(profile.display_name) : null,
        handle: profile.handle ? String(profile.handle) : handle,
        college: profile.college ? String(profile.college) : null,
        state: profile.state ? String(profile.state) : null,
      };

      const { data: creds } = await supabase
        .from("credentials")
        .select("public_code, course_title, issued_at, status")
        .eq("user_id", publicProfile.id)
        .eq("status", "issued")
        .order("issued_at", { ascending: false })
        .limit(20);

      credentials = (creds ?? []).map((c) => ({
        public_code: String(c.public_code),
        course_title: String(c.course_title ?? "MERITWISE Credential"),
        issued_at: String(c.issued_at),
        status: String(c.status),
      }));
    }
  }

  if (!publicProfile) {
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
            Explore courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-14 space-y-10">
      <header className="space-y-3">
        <p className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          <MeritwiseAccent className="h-[6.5px] w-auto" />
          <span>Verified Skill Passport</span>
        </p>
        <h1 className="font-medium tracking-[-0.035em] text-[34px] sm:text-[46px] text-[var(--mw-ink)]">
          {publicProfile.display_name ?? `@${publicProfile.handle}`}
        </h1>
        <p className="text-[15px] text-[var(--mw-ink-muted)]">
          @{publicProfile.handle}
          {publicProfile.college ? ` · ${publicProfile.college}` : ""}
          {publicProfile.state ? ` · ${publicProfile.state}` : ""}
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-[18px] font-medium text-[var(--mw-ink)] flex items-center gap-2">
          <Award className="w-5 h-5 text-[var(--mw-gold)]" />
          Issued Credentials ({credentials.length})
        </h2>
        {credentials.length === 0 ? (
          <div className="mw-surface rounded-[20px] p-6 text-[14.5px] text-[var(--mw-ink-muted)]">
            No public credentials shared yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {credentials.map((c) => (
              <Link
                key={c.public_code}
                href={`/verify/${c.public_code}`}
                className="mw-surface rounded-[20px] p-5 space-y-2 hover:border-[var(--mw-gold)] transition-colors"
              >
                <p className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--mw-success)]">
                  <ShieldCheck className="w-3.5 h-3.5" /> Valid Credential
                </p>
                <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">{c.course_title}</h3>
                <p className="text-[12.5px] text-[var(--mw-ink-muted)] font-mono">
                  {c.public_code} · {formatDateIST(c.issued_at)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
