"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";

interface CertificateNameConfirmModalProps {
  open: boolean;
  initialName?: string;
  onConfirm: (confirmedName: string) => Promise<void> | void;
  onReviewLater: () => void;
}

/**
 * Strips invisible control characters while preserving Unicode letters,
 * Indian naming conventions, initials, spaces, hyphens, and apostrophes.
 */
function cleanCertificateName(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F-\u009F]/g, "").replace(/\s+/g, " ").trim();
}

export function CertificateNameConfirmModal({
  open,
  initialName = "",
  onConfirm,
  onReviewLater,
}: CertificateNameConfirmModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cleanCertificateName(name);
    if (cleaned.length < 2) {
      setError("Please enter your full name as you want it printed on your certificate.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onConfirm(cleaned);
    } catch {
      setError("Could not save your certificate name. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-name-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[440px] mw-glass mw-glass-elevated rounded-[26px] p-7 sm:p-8 space-y-5"
      >
        <div className="space-y-2">
          <h2
            id="cert-name-modal-title"
            className="font-editorial text-[28px] leading-[1.1] text-[var(--mw-ink)]"
          >
            Confirm your certificate name
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[var(--mw-ink-muted)]">
            Enter your full name exactly as you would like it to appear on your certificate.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="confirm-cert-full-name"
            className="block text-[13.5px] font-medium text-[var(--mw-ink)]"
          >
            Full name
          </label>
          <input
            id="confirm-cert-full-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Your full name"
            autoFocus
            className="w-full h-[50px] px-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[15px] text-[var(--mw-ink)]"
          />
          <p className="text-[12.5px] leading-[1.45] text-[var(--mw-ink-subtle)]">
            Please check your spelling and initials carefully. Changes after issuance may require a
            correction request.
          </p>
          {error && (
            <p role="alert" className="text-[13px] text-[var(--mw-danger)]">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-[48px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-92 transition-opacity disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>Confirm and continue</span>
          </button>
          <button
            type="button"
            onClick={onReviewLater}
            disabled={saving}
            className="h-[48px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14.5px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04] transition-colors"
          >
            Review later
          </button>
        </div>
      </form>
    </div>
  );
}
