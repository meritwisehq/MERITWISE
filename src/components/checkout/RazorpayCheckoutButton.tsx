"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { formatINR } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: Record<string, unknown>) => void) => void;
    };
  }
}

interface RazorpayCheckoutButtonProps {
  courseSlug: string;
  courseTitle: string;
  amountPaise: number;
  isSignedIn: boolean;
  publicKeyId: string | null;
}

export function RazorpayCheckoutButton({
  courseSlug,
  courseTitle,
  amountPaise,
  isSignedIn,
  publicKeyId,
}: RazorpayCheckoutButtonProps) {
  const router = useRouter();
  const [certificateName, setCertificateName] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    tone: "idle" | "error" | "success" | "cancelled";
    message?: string;
    paymentId?: string;
  }>({ tone: "idle" });

  useEffect(() => {
    if (!publicKeyId) return;
    if (window.Razorpay) {
      setScriptReady(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => setScriptReady(true), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setScriptReady(true);
    script.onerror = () =>
      setStatus({
        tone: "error",
        message: "Unable to load the secure checkout dialog. Please check your connection and retry.",
      });
    document.body.appendChild(script);
  }, [publicKeyId]);

  if (!publicKeyId) {
    return (
      <div className="rounded-[14px] border border-[var(--mw-gold)]/40 bg-[var(--mw-gold-soft)] p-4 text-[13.5px] text-[var(--mw-ink)]">
        Online checkout is temporarily unavailable right now. All course lessons remain free to
        study, and you can return anytime to complete certification.
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="space-y-3">
        <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
          Sign in to confirm your certificate name and complete secure checkout.
        </p>
        <Link
          href={`/login?next=${encodeURIComponent(`/checkout/${courseSlug}`)}`}
          className="min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2"
        >
          <Lock className="w-4 h-4" />
          Sign in to continue — {formatINR(amountPaise)}
        </Link>
      </div>
    );
  }

  const startPayment = async () => {
    setStatus({ tone: "idle" });
    if (certificateName.trim().length < 2) {
      setStatus({
        tone: "error",
        message: "Please enter the full name you would like displayed on your certificate.",
      });
      return;
    }
    if (!acceptedTerms) {
      setStatus({
        tone: "error",
        message: "Please confirm the assessment and refund terms before proceeding.",
      });
      return;
    }
    if (!window.Razorpay || !scriptReady) {
      setStatus({
        tone: "error",
        message: "Checkout is still loading. Please try again in a moment.",
      });
      return;
    }

    setLoading(true);
    try {
      const orderRes = await fetch("/api/checkout/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseSlug,
          certificateName: certificateName.trim(),
          acceptedTerms: true,
        }),
      });
      const orderJson = (await orderRes.json()) as {
        ok: boolean;
        data?: { key_id?: string; order_id?: string; amount?: number; currency?: string };
        error?: { message?: string };
      };

      if (!orderRes.ok || !orderJson.ok || !orderJson.data?.order_id) {
        setStatus({
          tone: "error",
          message: orderJson.error?.message || "Could not initiate payment. Please retry.",
        });
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderJson.data.key_id ?? publicKeyId,
        amount: orderJson.data.amount,
        currency: orderJson.data.currency ?? "INR",
        name: "MERITWISE",
        description: `Optional Certification Assessment — ${courseTitle}`,
        order_id: orderJson.data.order_id,
        theme: { color: "#BD9953" },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setStatus({
              tone: "cancelled",
              message: "Checkout was cancelled. No payment was captured.",
            });
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyJson = (await verifyRes.json()) as {
              ok: boolean;
              data?: { verified?: boolean; paymentId?: string };
              error?: { message?: string };
            };
            if (!verifyRes.ok || !verifyJson.ok || !verifyJson.data?.verified) {
              setStatus({
                tone: "error",
                message:
                  verifyJson.error?.message ||
                  "We could not verify this payment signature. Please contact support before retrying.",
              });
            } else {
              const verifiedOrderId = response.razorpay_order_id;
              const verifiedPaymentId = response.razorpay_payment_id;
              setStatus({
                tone: "success",
                paymentId: verifiedPaymentId,
                message: "Payment verified! Redirecting to your confirmation receipt…",
              });
              router.push(
                `/payments/${encodeURIComponent(verifiedOrderId)}/status?payment_id=${encodeURIComponent(verifiedPaymentId)}&course=${encodeURIComponent(courseSlug)}&amount=${encodeURIComponent(String(amountPaise))}`
              );
            }
          } catch {
            setStatus({
              tone: "error",
              message:
                "Network interruption while confirming payment. Do not pay again — check Purchases in a moment.",
            });
          } finally {
            setLoading(false);
          }
        },
      });

      rzp.on("payment.failed", (evt: Record<string, unknown>) => {
        const err = evt.error as { description?: string } | undefined;
        setLoading(false);
        setStatus({
          tone: "error",
          message: err?.description || "Payment failed. No charge was completed.",
        });
      });

      rzp.open();
    } catch {
      setLoading(false);
      setStatus({
        tone: "error",
        message: "Unable to start checkout right now. Please try again.",
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="checkout-cert-name" className="text-[13.5px] font-medium text-[var(--mw-ink)]">
          Full name on certificate
        </label>
        <input
          id="checkout-cert-name"
          type="text"
          value={certificateName}
          onChange={(e) => setCertificateName(e.target.value)}
          placeholder="Enter your exact legal name"
          className="w-full min-h-[46px] px-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[14.5px]"
        />
      </div>

      <label className="flex items-start gap-2.5 text-[13px] text-[var(--mw-ink-muted)] cursor-pointer">
        <input
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-[#BD9953]"
        />
        <span>
          I confirm my certificate name and agree to the{" "}
          <Link href="/assessment-policy" className="underline text-[var(--mw-ink)]">
            assessment terms
          </Link>{" "}
          and{" "}
          <Link href="/refund-policy" className="underline text-[var(--mw-ink)]">
            refund policy
          </Link>
          .
        </span>
      </label>

      {status.tone !== "idle" && status.message && (
        <div
          role={status.tone === "error" ? "alert" : "status"}
          className={`rounded-[14px] p-3.5 text-[13.5px] flex items-start gap-2 border ${
            status.tone === "success"
              ? "bg-[var(--mw-success-bg)] border-[var(--mw-success)]/30 text-[var(--mw-ink)]"
              : status.tone === "cancelled"
                ? "bg-[var(--mw-warning-bg)] border-[var(--mw-gold)]/40 text-[var(--mw-ink)]"
                : "bg-[var(--mw-danger-bg)] border-[var(--mw-danger)]/35 text-[var(--mw-ink)]"
          }`}
        >
          {status.tone === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--mw-success)] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[var(--mw-danger)] shrink-0 mt-0.5" />
          )}
          <div>
            <p>{status.message}</p>
            {status.paymentId && (
              <p className="font-mono text-[12px] text-[var(--mw-ink-muted)] mt-1">
                Payment reference: {status.paymentId}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        {status.tone !== "success" ? (
          <button
            type="button"
            onClick={startPayment}
            disabled={loading}
            className="min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 mw-press"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Opening secure checkout…" : `Pay ${formatINR(amountPaise)}`}
          </button>
        ) : (
          <Link
            href={`/assessments/${encodeURIComponent(courseSlug)}/instructions`}
            className="min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 mw-press"
          >
            Continue to assessment
          </Link>
        )}
        <Link
          href="/refund-policy"
          className="min-h-[48px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center justify-center"
        >
          Refund policy
        </Link>
      </div>
    </div>
  );
}
