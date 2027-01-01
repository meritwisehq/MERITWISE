"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Info,
  Share2,
  ShieldAlert,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  X,
} from "lucide-react";
import { CertificateArtwork } from "./CertificateArtwork";
import { buildLinkedInPostUrl } from "@/lib/domain/linkedin";
import type { QrLogoBox } from "@/lib/domain/qr";

export interface CertificateViewerClientProps {
  id: string;
  publicCode: string;
  recipientName: string;
  courseTitle: string;
  classification: string | null;
  status: string;
  hasPdf: boolean;
  issueDateLabel: string;
  verifyUrl: string;
  qrPath: string;
  qrTotalModules: number;
  qrLogoBox: QrLogoBox | null;
}

export function CertificateViewerClient({
  id,
  publicCode,
  recipientName,
  courseTitle,
  classification,
  status,
  hasPdf,
  issueDateLabel,
  verifyUrl,
  qrPath,
  qrTotalModules,
  qrLogoBox,
}: CertificateViewerClientProps) {
  const [zoomed, setZoomed] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const detailsRef = useRef<HTMLDialogElement>(null);
  const correctionRef = useRef<HTMLDialogElement>(null);

  const isIssued = status === "issued";
  const isProcessing = isIssued && !hasPdf;

  const copyVerifyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2600);
    } catch {
      setCopyState("error");
      setTimeout(() => setCopyState("idle"), 3200);
    }
  };

  return (
    <div className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <Link
            href="/certificates"
            className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to certificates</span>
          </Link>
          <h1 className="text-[clamp(28px,3.2vw,42px)] font-medium tracking-[-0.045em] leading-[1.08] text-[var(--mw-ink)]">
            Your certificate
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-pressed={zoomed}
            aria-label={zoomed ? "Fit certificate to width" : "Zoom in on certificate"}
            title={zoomed ? "Fit to width" : "Zoom"}
            className="w-[44px] h-[44px] rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] inline-flex items-center justify-center hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-deep-gold)]"
          >
            {zoomed ? <ZoomOut className="w-[17px] h-[17px]" /> : <ZoomIn className="w-[17px] h-[17px]" />}
          </button>

          <button
            type="button"
            onClick={() => detailsRef.current?.showModal()}
            className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] text-[14px] font-medium inline-flex items-center gap-2 hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-deep-gold)]"
          >
            <Info className="w-[16px] h-[16px]" aria-hidden="true" />
            <span>Details</span>
          </button>

          <button
            type="button"
            onClick={copyVerifyLink}
            className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] text-[14px] font-medium inline-flex items-center gap-2 hover:border-[var(--mw-gold)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-deep-gold)]"
          >
            {copyState === "copied" ? (
              <>
                <Check className="w-[16px] h-[16px] text-[var(--mw-success)]" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="w-[16px] h-[16px]" aria-hidden="true" />
                <span>Copy verification link</span>
              </>
            )}
          </button>

          {isIssued && (
            <a
              href={buildLinkedInPostUrl({
                courseTitle,
                publicCode,
                verifyUrl,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-full bg-[#0A66C2] text-white text-[14px] font-medium inline-flex items-center gap-2 hover:bg-[#004182] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2]"
            >
              <Share2 className="w-[16px] h-[16px]" aria-hidden="true" />
              <span>Post on LinkedIn</span>
            </a>
          )}

          {isIssued && hasPdf ? (
            <a
              href={`/api/credentials/${id}/download`}
              className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mw-deep-gold)]"
            >
              <Download className="w-[16px] h-[16px]" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          ) : (
            <span className="min-h-[44px] px-5 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-subtle)] text-[14px] font-medium inline-flex items-center gap-2 cursor-not-allowed">
              <Download className="w-[16px] h-[16px]" aria-hidden="true" />
              <span>{isProcessing ? "PDF processing…" : "Download unavailable"}</span>
            </span>
          )}
        </div>
      </div>

      {/* Accessible clipboard feedback */}
      <div role="status" aria-live="polite" className="sr-only">
        {copyState === "copied"
          ? "Verification link copied to clipboard."
          : copyState === "error"
            ? "Could not copy verification link. Open Details to copy it manually."
            : ""}
      </div>

      {/* Honest status banner for non-active or processing states */}
      {status === "revoked" && (
        <div className="flex items-start gap-3 p-4 rounded-[14px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] text-[var(--mw-danger)] text-[14px]">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            This credential has been revoked and is no longer valid for verification. Downloads are
            disabled.
          </p>
        </div>
      )}
      {status === "superseded" && (
        <div className="flex items-start gap-3 p-4 rounded-[14px] border border-[var(--mw-warning)]/30 bg-[var(--mw-warning-bg)] text-[var(--mw-warning)] text-[14px]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            This certificate version has been superseded by an updated reissue. Check your
            certificate wallet for the active version.
          </p>
        </div>
      )}
      {status === "expired" && (
        <div className="flex items-start gap-3 p-4 rounded-[14px] border border-[var(--mw-warning)]/30 bg-[var(--mw-warning-bg)] text-[var(--mw-warning)] text-[14px]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>This credential has expired and no longer verifies as currently active.</p>
        </div>
      )}
      {isProcessing && (
        <div className="flex items-start gap-3 p-4 rounded-[14px] border border-[var(--mw-warning)]/30 bg-[var(--mw-warning-bg)] text-[var(--mw-warning)] text-[14px]">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            Your certificate PDF is still being generated and stored securely. Please refresh this
            page in a moment to download it.
          </p>
        </div>
      )}

      {/* Always-light ivory certificate sheet with zoom & mobile scroll/pinch support */}
      <div
        tabIndex={0}
        aria-label="Issued MERITWISE Certificate of Completion"
        className="rounded-[6px] bg-white shadow-[0_14px_40px_rgba(73,55,27,0.14),0_2px_6px_rgba(36,29,18,0.1)] overflow-auto focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mw-deep-gold)]"
        style={{ touchAction: "pan-x pan-y pinch-zoom" }}
      >
        <div className={zoomed ? "w-[max(150%,920px)]" : "w-full"}>
          <CertificateArtwork
            recipientName={recipientName}
            courseTitle={courseTitle}
            publicCode={publicCode}
            issueDateLabel={issueDateLabel}
            verifyUrl={verifyUrl}
            qrPath={qrPath}
            qrTotalModules={qrTotalModules}
            qrLogoBox={qrLogoBox}
            status={status}
          />
        </div>
      </div>

      {/* Footer metadata bar matching MERITWISE-Certificate.html */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-[13.5px] text-[var(--mw-ink-muted)]">
        <span>
          Certificate of Completion &nbsp;/&nbsp; <span className="text-[var(--mw-ink)]">{courseTitle}</span>
        </span>
        <button
          type="button"
          onClick={() => correctionRef.current?.showModal()}
          className="underline underline-offset-4 decoration-[var(--mw-border-strong)] hover:decoration-[var(--mw-gold)] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors min-h-[36px]"
        >
          Need a name correction?
        </button>
      </div>

      {/* Accessible Certificate Details dialog */}
      <dialog
        ref={detailsRef}
        aria-labelledby="mw-cert-details-title"
        className="m-auto w-[min(92%,480px)] rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-[var(--mw-ink)] p-7 shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-xs"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <h2 id="mw-cert-details-title" className="text-[22px] font-medium tracking-[-0.03em]">
            Certificate details
          </h2>
          <button
            type="button"
            onClick={() => detailsRef.current?.close()}
            aria-label="Close certificate details"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-[var(--mw-surface-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <dl className="space-y-3.5 text-[14px]">
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Recipient</dt>
            <dd className="font-medium mt-0.5">{recipientName}</dd>
          </div>
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Course</dt>
            <dd className="font-medium mt-0.5">{courseTitle}</dd>
          </div>
          {classification && (
            <div>
              <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Classification</dt>
              <dd className="mt-0.5">{classification}</dd>
            </div>
          )}
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Credential ID</dt>
            <dd className="font-mono mt-0.5">{publicCode}</dd>
          </div>
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Issue date</dt>
            <dd className="mt-0.5">{issueDateLabel}</dd>
          </div>
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Status</dt>
            <dd className="capitalize mt-0.5">{status}</dd>
          </div>
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Issued by</dt>
            <dd className="mt-0.5">AXIOMIS TECHNOLOGIES through MERITWISE</dd>
          </div>
          <div>
            <dt className="text-[12px] uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">Canonical verification URL</dt>
            <dd className="mt-0.5 break-all">
              <Link href={`/verify/${publicCode}`} className="underline underline-offset-4 hover:text-[var(--mw-deep-gold)]">
                {verifyUrl}
              </Link>
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => detailsRef.current?.close()}
          className="mt-6 w-full min-h-[44px] rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
        >
          Close
        </button>
      </dialog>

      {/* Accessible Name Correction dialog */}
      <dialog
        ref={correctionRef}
        aria-labelledby="mw-cert-correction-title"
        className="m-auto w-[min(92%,460px)] rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] text-[var(--mw-ink)] p-7 shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-xs"
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <h2 id="mw-cert-correction-title" className="text-[22px] font-medium tracking-[-0.03em]">
            Name corrections
          </h2>
          <button
            type="button"
            onClick={() => correctionRef.current?.close()}
            aria-label="Close name correction dialog"
            className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-[var(--mw-surface-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
          To request a spelling or legal name correction on credential{" "}
          <span className="font-mono text-[var(--mw-ink)]">{publicCode}</span>, open the Help Centre
          and submit a Credential &amp; correction request with the approved spelling.
        </p>
        <p className="text-[13.5px] leading-[1.55] text-[var(--mw-ink-subtle)] mt-2.5">
          Once approved, a corrected version is issued and the previous credential ID is marked as
          superseded.
        </p>
        <div className="flex flex-col sm:flex-row gap-2.5 mt-6">
          <Link
            href="/contact"
            className="flex-1 min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center justify-center"
          >
            Open Help Centre
          </Link>
          <button
            type="button"
            onClick={() => correctionRef.current?.close()}
            className="min-h-[44px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium"
          >
            Close
          </button>
        </div>
      </dialog>
    </div>
  );
}
