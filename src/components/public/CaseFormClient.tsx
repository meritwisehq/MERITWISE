"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Copy, Printer, Search } from "lucide-react";

type CaseType = "support" | "fraud" | "grievance";

const CONTACT_TOPICS = [
  { value: "pre-enrolment", label: "Pre-enrolment question" },
  { value: "sign-in", label: "Sign-in & Google account" },
  { value: "learning", label: "Learning & course resources" },
  { value: "payment", label: "Payment & order status" },
  { value: "refund", label: "Refund review" },
  { value: "assessment", label: "Assessment & timer" },
  { value: "credential", label: "Credential & correction" },
  { value: "privacy", label: "Privacy & data request" },
  { value: "account-deletion", label: "Account deletion request" },
  { value: "accessibility", label: "Accessibility & adjustment" },
  { value: "copyright", label: "Copyright notice" },
  { value: "security", label: "Security concern" },
  { value: "other", label: "Other" },
] as const;

interface SubmissionResult {
  referenceCode: string;
  accessKey?: string;
  receiptIso: string;
  ackDeadlineIso?: string;
  redressDeadlineIso?: string;
  caseType: CaseType;
}

function formatIST(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso)) + " IST";
}

export function CaseFormClient({
  caseType,
  defaultTopic = "pre-enrolment",
  defaultName = "",
  defaultEmail = "",
}: {
  caseType: CaseType;
  defaultTopic?: string;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [topic, setTopic] = useState(
    caseType === "fraud" ? "fraud" : caseType === "grievance" ? "grievance" : defaultTopic
  );
  const [name, setName] = useState(defaultName);
  const [replyContact, setReplyContact] = useState(defaultEmail);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [channel, setChannel] = useState("");
  const [suspiciousText, setSuspiciousText] = useState("");
  const [requestedResolution, setRequestedResolution] = useState("");
  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copied, setCopied] = useState(false);

  // Case lookup state
  const [lookupRef, setLookupRef] = useState("");
  const [lookupKey, setLookupKey] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupData, setLookupData] = useState<{
    reference_code: string;
    status: string;
    subject: string;
    created_at: string;
    ack_deadline_at: string | null;
    redress_deadline_at: string | null;
    events: Array<{ id: string; actor_role: string; body: string; created_at: string }>;
  } | null>(null);

  const submitLabel =
    caseType === "fraud"
      ? "Submit fraud report"
      : caseType === "grievance"
        ? "Submit grievance"
        : "Submit request";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!replyContact.trim()) {
      setError("Enter a contact method we can use.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Tell us what happened.");
      return;
    }
    if (/\d{13,19}/.test(message.replace(/[\s-]/g, "")) || /\b(cvv|upi\s*pin|otp)\s*[:=#]?\s*\d{3,8}/i.test(message)) {
      setError("Remove payment secrets before continuing.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseType,
          category: topic,
          requesterName: name.trim() || undefined,
          replyContact: replyContact.trim(),
          subject: subject.trim() || `${caseType.toUpperCase()} — ${topic}`,
          description: message.trim(),
          orderRef: orderRef.trim() || undefined,
          channel: channel.trim() || undefined,
          suspiciousText: suspiciousText.trim() || undefined,
          requestedResolution: requestedResolution.trim() || undefined,
          idempotencyKey,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: SubmissionResult;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(
          json.error?.message ||
            "We could not confirm submission. Check for an existing reference before trying again."
        );
      } else {
        setResult(json.data);
      }
    } catch {
      setError(
        "We could not confirm submission. Check for an existing reference before trying again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const onLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupData(null);
    if (!lookupRef.trim() || !lookupKey.trim()) {
      setLookupError("Enter both your case reference and private access key.");
      return;
    }
    setLookupBusy(true);
    try {
      const res = await fetch("/api/cases/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: lookupRef.trim(),
          accessKey: lookupKey.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: typeof lookupData;
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setLookupError("We could not open this case with the details provided.");
      } else {
        setLookupData(json.data);
      }
    } catch {
      setLookupError("We could not open this case right now. Please try again shortly.");
    } finally {
      setLookupBusy(false);
    }
  };

  return (
    <div className="space-y-12 max-w-[760px]">
      {result ? (
        <div
          role="status"
          className="rounded-[20px] border border-[var(--mw-success)]/35 bg-[var(--mw-surface)] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[var(--mw-success)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">
                Your {caseType === "fraud" ? "fraud report" : caseType === "grievance" ? "grievance" : "request"} has been recorded.
              </h2>
              <p className="text-[14px] text-[var(--mw-ink-muted)]">
                Save this reference and keep your tracking details private.
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--mw-border)] text-[14px]">
            <div>
              <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Case reference</dt>
              <dd className="font-mono font-semibold text-[var(--mw-ink)] flex items-center gap-2">
                {result.referenceCode}
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText(result.referenceCode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  aria-label="Copy reference"
                  className="p-1 text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {copied && <span className="text-[11px] font-sans text-[var(--mw-success)]">Copied</span>}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Received</dt>
              <dd className="text-[var(--mw-ink)]">{formatIST(result.receiptIso)}</dd>
            </div>
            {result.ackDeadlineIso && (
              <div>
                <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Acknowledgement target (48 hrs)</dt>
                <dd className="text-[var(--mw-ink)]">{formatIST(result.ackDeadlineIso)}</dd>
              </div>
            )}
            {result.redressDeadlineIso && (
              <div>
                <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Redressal target (1 month)</dt>
                <dd className="text-[var(--mw-ink)]">{formatIST(result.redressDeadlineIso)}</dd>
              </div>
            )}
          </dl>

          {result.accessKey && (
            <div className="rounded-[14px] border border-[var(--mw-gold)]/50 bg-[var(--mw-gold-soft)] p-4 space-y-1.5">
              <p className="text-[13px] font-semibold text-[var(--mw-ink)]">
                Save your private access key now. You will need it to read replies.
              </p>
              <p className="font-mono text-[14px] text-[var(--mw-ink)] break-all">
                {result.accessKey}
              </p>
              <p className="text-[12px] text-[var(--mw-ink-muted)]">
                For your security this key is shown only once and is not stored in plain text.
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium inline-flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print acknowledgement
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-8 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-[14px] border border-[var(--mw-danger)]/35 bg-[var(--mw-danger-bg)] p-4 text-[13.5px] text-[var(--mw-ink)] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-[var(--mw-danger)] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {caseType === "support" && (
            <div className="space-y-1.5">
              <label htmlFor="case-topic" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                Topic <span className="text-[var(--mw-danger)]">*</span>
              </label>
              <select
                id="case-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
              >
                {CONTACT_TOPICS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="case-name" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                Your name {caseType === "fraud" ? "(optional)" : "*"}
              </label>
              <input
                id="case-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="case-contact" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                Reply email or contact method <span className="text-[var(--mw-danger)]">*</span>
              </label>
              <input
                id="case-contact"
                type="text"
                value={replyContact}
                onChange={(e) => setReplyContact(e.target.value)}
                placeholder="Email address or callback number"
                className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="case-subject" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
              Subject <span className="text-[var(--mw-danger)]">*</span>
            </label>
            <input
              id="case-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Short summary of your request"
              className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
            />
          </div>

          {caseType === "fraud" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="case-channel" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                  Channel (optional)
                </label>
                <input
                  id="case-channel"
                  type="text"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  placeholder="Phone, WhatsApp, email, website"
                  className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="case-suspicious" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                  Suspicious text or address (plain text)
                </label>
                <input
                  id="case-suspicious"
                  type="text"
                  value={suspiciousText}
                  onChange={(e) => setSuspiciousText(e.target.value)}
                  placeholder="Paste as plain text — never include passwords or OTPs"
                  className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="case-ref" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
              Order, course, or payment reference (optional — redacted)
            </label>
            <input
              id="case-ref"
              type="text"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="Do not enter card numbers, CVV, OTP, or UPI PIN"
              className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="case-message" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
              Details <span className="text-[var(--mw-danger)]">*</span>
            </label>
            <textarea
              id="case-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what happened clearly. Remove passwords, OTPs, and full card/UPI details."
              className="w-full p-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
            />
          </div>

          {caseType === "grievance" && (
            <div className="space-y-1.5">
              <label htmlFor="case-res" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
                Requested resolution (optional)
              </label>
              <input
                id="case-res"
                type="text"
                value={requestedResolution}
                onChange={(e) => setRequestedResolution(e.target.value)}
                className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14.5px]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-medium text-[15px] disabled:opacity-60"
          >
            {submitting ? "Submitting…" : submitLabel}
          </button>
        </form>
      )}

      {/* Track an existing case with reference + private access key */}
      <section
        id="track-case"
        className="scroll-mt-28 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] p-6 sm:p-8 space-y-5 no-print"
      >
        <div className="space-y-1">
          <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Track a case</h2>
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            A ticket number alone cannot open a case. Enter both your reference code and the
            private access key shown when you submitted it.
          </p>
        </div>

        <form onSubmit={onLookup} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={lookupRef}
            onChange={(e) => setLookupRef(e.target.value)}
            placeholder="Case reference"
            aria-label="Case reference"
            className="min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[13.5px]"
          />
          <input
            type="password"
            value={lookupKey}
            onChange={(e) => setLookupKey(e.target.value)}
            placeholder="Private access key"
            aria-label="Private access key"
            className="min-h-[44px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-mono text-[13.5px]"
          />
          <button
            type="submit"
            disabled={lookupBusy}
            className="min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {lookupBusy ? "Checking…" : "Open case"}
          </button>
        </form>

        {lookupError && (
          <p role="alert" className="text-[13.5px] text-[var(--mw-danger)]">
            {lookupError}
          </p>
        )}

        {lookupData && (
          <div className="rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 space-y-3 text-[14px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono font-semibold text-[var(--mw-ink)]">
                {lookupData.reference_code}
              </span>
              <span className="capitalize font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                {lookupData.status.replace("_", " ")}
              </span>
            </div>
            <p className="font-medium text-[var(--mw-ink)]">{lookupData.subject}</p>
            <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">
              Received {formatIST(lookupData.created_at)}
            </p>
            {lookupData.events.length > 0 && (
              <ul className="pt-3 border-t border-[var(--mw-border)] space-y-2">
                {lookupData.events.map((ev) => (
                  <li key={ev.id} className="text-[13.5px]">
                    <span className="font-medium capitalize text-[var(--mw-ink)]">{ev.actor_role}: </span>
                    <span className="text-[var(--mw-ink-muted)]">{ev.body}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
