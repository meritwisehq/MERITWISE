import React from "react";
import Link from "next/link";
import { Award, ShieldCheck } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { formatDateIST } from "@/lib/format";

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
  const cleanHandle = handle.toLowerCase().trim();
  const db = createAdminSupabaseClient() ?? (await createServerSupabaseClient());

  let profile: { id: string; display_name: string | null; college: string | null } | null = null;
  let credentials: Array<{
    id: string;
    public_code: string;
    course_title: string;
    classification: string | null;
    issued_at: string;
  }> = [];

  if (db) {
    const { data: prof } = await db
      .from("profiles")
      .select("id, display_name, college, passport_public")
      .eq("handle", cleanHandle)
      .eq("passport_public", true)
      .maybeSingle();

    if (prof) {
      profile = {
        id: String(prof.id),
        display_name: prof.display_name ? String(prof.display_name) : null,
        college: prof.college ? String(prof.college) : null,
      };
      const { data: creds } = await db
        .from("credentials")
        .select("id, public_code, course_title, classification, issued_at")
        .eq("user_id", profile.id)
        .eq("status", "issued")
        .order("issued_at", { ascending: false });
      credentials = (creds ?? []).map((c) => ({
        id: String(c.id),
        public_code: String(c.public_code),
        course_title: String(c.course_title),
        classification: c.classification ? String(c.classification) : null,
        issued_at: String(c.issued_at),
      }));
    }
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-[780px] px-5 py-16 text-center space-y-4">
        <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
          Skill Passport
        </p>
        <h1 className="font-editorial text-[34px] text-[var(--mw-ink)]">@{cleanHandle}</h1>
        <div className="mw-surface rounded-[24px] p-8 space-y-3">
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            This skill passport is private or has not been published by its owner. MERITWISE skill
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
    <div className="mx-auto max-w-[860px] px-5 sm:px-8 py-14 space-y-10">
      <header className="space-y-2 pb-6 border-b border-[var(--mw-border)]">
        <p className="text-[12.5px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          Verified Skill Passport
        </p>
        <h1 className="font-editorial text-[38px] sm:text-[48px] text-[var(--mw-ink)]">
          {profile.display_name || `@${cleanHandle}`}
        </h1>
        <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
          @{cleanHandle}
          {profile.college ? ` · ${profile.college}` : ""}
        </p>
      </header>

      {credentials.length === 0 ? (
        <p className="text-[15px] text-[var(--mw-ink-muted)]">
          No issued credentials displayed yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {credentials.map((cred) => (
            <article key={cred.id} className="mw-surface rounded-[20px] p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <Award className="w-5 h-5 text-[var(--mw-gold)]" />
                <span className="font-mono text-[12px] text-[var(--mw-ink-subtle)]">
                  {cred.public_code}
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">
                  {cred.course_title}
                </h2>
                <p className="text-[13px] text-[var(--mw-ink-muted)]">
                  {cred.classification ? `${cred.classification} · ` : ""}
                  Issued {formatDateIST(cred.issued_at, false)}
                </p>
              </div>
              <Link
                href={`/verify/${cred.public_code}`}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium underline underline-offset-4 text-[var(--mw-ink)]"
              >
                <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)]" /> Verify credential
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
