import React from "react";
import Link from "next/link";
import { Award, Download, Eye, Share2, ShieldCheck } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { buildLinkedInLicenseUrl, buildLinkedInPostUrl } from "@/lib/domain/linkedin";

export const dynamic = "force-dynamic";
export const metadata = { title: "Certificate Wallet" };

export default async function CertificatesWalletPage() {
  const user = await getCurrentUser();
  let credentials: Array<{
    id: string;
    public_code: string;
    recipient_name: string;
    course_title: string;
    classification: string;
    status: string;
    issued_at: string;
  }> = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("credentials")
        .select("id, public_code, recipient_name, course_title, classification, status, issued_at")
        .eq("user_id", user.id)
        .order("issued_at", { ascending: false });
      credentials = (data ?? []).map((c) => ({
        id: String(c.id),
        public_code: String(c.public_code),
        recipient_name: String(c.recipient_name),
        course_title: String(c.course_title),
        classification: String(c.classification ?? "pass"),
        status: String(c.status),
        issued_at: String(c.issued_at),
      }));
    }
  }

  return (
    <StudentShell
      title="Certificates"
      subtitle="Access, download, and share your verified Certificates of Completion."
    >
      {!user ? (
        <div className="py-14 px-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-4">
          <p className="text-[15px] text-[var(--mw-ink-muted)]">
            Sign in with Google to access your issued certificates.
          </p>
          <Link
            href="/login?next=/certificates"
            className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center"
          >
            Continue with Google
          </Link>
        </div>
      ) : credentials.length === 0 ? (
        <div className="py-16 px-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-center space-y-4">
          <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
            No certificates issued yet
          </h2>
          <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[460px] mx-auto">
            Earned certificates appear here automatically once you complete the required lessons of
            an enrolled course and pass its final assessment.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <Link
              href="/my-learning"
              className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center hover:opacity-90 transition-opacity"
            >
              Go to My learning
            </Link>
            <Link
              href="/verify"
              className="min-h-[46px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium text-[var(--mw-ink)] inline-flex items-center hover:bg-[var(--mw-ink)]/[0.04] transition-colors"
            >
              Verify a credential
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {credentials.map((cred) => (
            <article
              key={cred.id}
              className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <span className="font-mono text-[12px] text-[var(--mw-ink-subtle)]">
                  {cred.public_code}
                </span>
              </div>
              <div className="space-y-1">
                <h2 className="text-[19px] font-medium text-[var(--mw-ink)]">
                  {cred.course_title}
                </h2>
                <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                  Awarded to <strong className="text-[var(--mw-ink)]">{cred.recipient_name}</strong>
                </p>
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                  Issued{" "}
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(cred.issued_at))}{" "}
                  · {cred.status}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[var(--mw-border)]">
                <Link
                  href={`/certificates/${cred.id}`}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
                >
                  <Eye className="w-3.5 h-3.5" /> View certificate
                </Link>
                {cred.status === "issued" && (
                  <a
                    href={`/api/credentials/${cred.id}/download`}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </a>
                )}
                <Link
                  href={`/verify/${cred.public_code}`}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Verify link
                </Link>
                {cred.status === "issued" && (
                  <a
                    href={buildLinkedInPostUrl({
                      courseTitle: cred.course_title,
                      publicCode: cred.public_code,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[#0A66C2] text-white text-[13px] font-medium hover:bg-[#004182] transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Post on LinkedIn
                  </a>
                )}
                <a
                  href={buildLinkedInLicenseUrl({
                    courseTitle: cred.course_title,
                    publicCode: cred.public_code,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium hover:border-[var(--mw-gold)] transition-colors"
                >
                  Add to LinkedIn ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </StudentShell>
  );
}
