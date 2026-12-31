import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, ShieldCheck } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { CredentialTiltCard } from "@/components/certificates/CredentialTiltCard";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { PRODUCTION_ORIGIN } from "@/lib/constants";
import { formatDateIST } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Certificate Details",
  robots: { index: false, follow: false },
};

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/certificates/${normalized}`)}`);
  }

  const supabase = await createServerSupabaseClient();
  let credential: {
    public_code: string;
    recipient_name: string;
    course_title: string;
    classification: string | null;
    status: string;
    issued_at: string | null;
  } | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("credentials")
      .select("public_code, recipient_name, course_title, classification, status, issued_at")
      .eq("user_id", user.id)
      .eq("public_code", normalized)
      .maybeSingle();
    credential = data;
  }

  const verifyUrl = `${PRODUCTION_ORIGIN}/verify/${encodeURIComponent(normalized)}`;
  const linkedInUrl = credential
    ? `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(credential.course_title)}&organizationName=${encodeURIComponent("MERITWISE")}&certId=${encodeURIComponent(credential.public_code)}&certUrl=${encodeURIComponent(verifyUrl)}`
    : null;

  return (
    <StudentShell
      title={credential ? credential.course_title : "Certificate"}
      subtitle={
        credential
          ? `Issued to ${credential.recipient_name} · ${credential.public_code}`
          : "Private certificate wallet record."
      }
    >
      <Link
        href="/certificates"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to certificate wallet
      </Link>

      {!credential ? (
        <div className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 space-y-4">
          <MeritwiseAccent className="h-[8px] w-auto" />
          <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">
            Certificate not found in your wallet
          </h2>
          <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[52ch]">
            We could not find an issued credential matching{" "}
            <span className="font-mono text-[var(--mw-ink)]">{normalized}</span> under your
            account. You can also check public validity anytime on the verification page.
          </p>
          <Link href={`/verify/${encodeURIComponent(normalized)}`} className="mw-btn-secondary h-[44px] px-5 text-[14px]">
            Check public verification
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Interactive foil-tilt credential standing card */}
          <CredentialTiltCard className="rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-10 shadow-[0_24px_60px_-32px_rgba(17,17,17,0.16)] dark:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.7)]">
          <div className="space-y-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                <MeritwiseAccent className="h-[7px] w-auto" />
                <span className="uppercase tracking-[0.1em]">Certificate of Completion</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--mw-success-bg)] text-[var(--mw-success)] text-[12.5px] font-semibold capitalize">
                <ShieldCheck className="w-3.5 h-3.5" />
                {credential.status}
              </span>
            </div>

            <div className="space-y-1.5 py-4 border-y border-[var(--mw-border)]">
              <p className="text-[13px] text-[var(--mw-ink-subtle)]">Awarded to</p>
              <p
                className="font-editorial font-normal text-[var(--mw-ink)] leading-[1.08]"
                style={{ fontSize: "clamp(32px, 4vw, 48px)" }}
              >
                {credential.recipient_name}
              </p>
              <p className="pt-2 text-[16px] text-[var(--mw-ink-muted)]">
                for completing <strong className="font-medium text-[var(--mw-ink)]">{credential.course_title}</strong>
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-[14px]">
              <div>
                <dt className="text-[var(--mw-ink-subtle)]">Credential ID</dt>
                <dd className="mt-1 font-mono font-medium text-[var(--mw-ink)]">
                  {credential.public_code}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--mw-ink-subtle)]">Issued</dt>
                <dd className="mt-1 tabular font-medium text-[var(--mw-ink)]">
                  {credential.issued_at ? formatDateIST(credential.issued_at, false) : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[var(--mw-ink-subtle)]">Classification</dt>
                <dd className="mt-1 font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                  {credential.classification ?? "Standard"}
                </dd>
              </div>
            </dl>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href={`/verify/${encodeURIComponent(credential.public_code)}`}
                className="mw-btn-primary h-[48px] px-6 text-[14.5px]"
              >
                <span>Open public verification</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              {linkedInUrl && (
                <a
                  href={linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mw-btn-secondary h-[48px] px-6 text-[14.5px]"
                >
                  <span>Add to LinkedIn</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
          </CredentialTiltCard>
        </div>
      )}
    </StudentShell>
  );
}
