import React from "react";
import Link from "next/link";
import { ArrowLeft, AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatDateIST } from "@/lib/format";

export const metadata = {
  title: "Certificate Verification Result",
  robots: { index: false, follow: false },
};

export default async function VerifyCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalized = decodeURIComponent(code).trim().toUpperCase();
  const validFormat = /^MW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized);

  let status: "verified" | "revoked" | "superseded" | "expired" | "invalid" | "unavailable" = "invalid";
  let record: {
    recipient_name: string;
    course_title: string;
    classification: string | null;
    issued_at: string | null;
    public_code: string;
  } | null = null;

  if (validFormat) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      status = "unavailable";
    } else {
      const { data, error } = await supabase.rpc("mw_verify_credential", { code_input: normalized });
      if (error) {
        status = "unavailable";
      } else {
        const row = Array.isArray(data) ? data[0] : data;
        if (row) {
          record = row;
          status =
            row.status === "issued"
              ? "verified"
              : row.status === "revoked"
                ? "revoked"
                : row.status === "superseded"
                  ? "superseded"
                  : row.status === "expired"
                    ? "expired"
                    : "invalid";
        }
      }
    }
  }

  const badge =
    status === "verified"
      ? { icon: CheckCircle2, label: "Verified Credential", color: "text-[var(--mw-success)] bg-[var(--mw-success-bg)]" }
      : status === "superseded"
        ? { icon: AlertTriangle, label: "Superseded Version", color: "text-[var(--mw-warning)] bg-[var(--mw-warning-bg)]" }
        : status === "expired"
          ? { icon: AlertTriangle, label: "Expired Credential", color: "text-[var(--mw-warning)] bg-[var(--mw-warning-bg)]" }
          : status === "revoked"
            ? { icon: ShieldAlert, label: "Revoked Credential", color: "text-[var(--mw-danger)] bg-[var(--mw-danger-bg)]" }
            : status === "unavailable"
              ? { icon: AlertTriangle, label: "Verification Temporarily Unavailable", color: "text-[var(--mw-warning)] bg-[var(--mw-warning-bg)]" }
              : { icon: XCircle, label: "Invalid Credential ID", color: "text-[var(--mw-danger)] bg-[var(--mw-danger-bg)]" };

  const Icon = badge.icon;

  return (
    <div className="mx-auto max-w-[680px] px-5 sm:px-8 py-16 space-y-6">
      <Link
        href="/verify"
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Check another ID
      </Link>

      <div className="mw-surface rounded-[26px] p-8 space-y-5">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13.5px] font-semibold ${badge.color}`}>
          <Icon className="w-4 h-4" />
          {badge.label}
        </div>

        <p className="font-mono text-[15px] text-[var(--mw-ink-subtle)]">{normalized}</p>

        {record ? (
          <dl className="divide-y divide-[var(--mw-border)] text-[14.5px]">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Recipient</dt>
              <dd className="font-semibold text-[var(--mw-ink)]">{record.recipient_name}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Course</dt>
              <dd className="font-semibold text-[var(--mw-ink)]">{record.course_title}</dd>
            </div>
            {record.classification && (
              <div className="py-3 flex justify-between gap-4">
                <dt className="text-[var(--mw-ink-muted)]">Classification</dt>
                <dd className="text-[var(--mw-deep-gold)] font-semibold">{record.classification}</dd>
              </div>
            )}
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Issue date</dt>
              <dd className="tabular text-[var(--mw-ink)]">
                {record.issued_at ? formatDateIST(record.issued_at, false) : "—"}
              </dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Issuer</dt>
              <dd className="text-[var(--mw-ink)]">AXIOMIS TECHNOLOGIES (meritwise.in)</dd>
            </div>
          </dl>
        ) : (
          <p className="text-[14.5px] text-[var(--mw-ink-muted)] leading-relaxed">
            {status === "unavailable" ? (
              "Certificate verification is temporarily unavailable. Please try again shortly."
            ) : (
              <>
                No issued credential matches this identifier. Please check the Credential ID printed
                on the certificate or{" "}
                <Link href="/help#report-fraud" className="underline underline-offset-4 hover:text-[var(--mw-ink)]">
                  report suspected misuse
                </Link>
                .
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
