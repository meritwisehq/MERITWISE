import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Receipt, ShieldCheck } from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { formatINR } from "@/lib/format";

export const metadata = {
  title: "Payment Status",
  robots: { index: false, follow: false },
};

export default async function PaymentStatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ order: string }>;
  searchParams: Promise<{ payment_id?: string; course?: string; amount?: string }>;
}) {
  const { order } = await params;
  const sp = await searchParams;
  const paymentId = sp.payment_id?.trim() || "";
  const courseSlug = sp.course?.trim() || "";
  const amountPaise = Number(sp.amount ?? 0);
  const course = courseSlug ? await getCourseBySlug(courseSlug) : null;

  return (
    <div className="mx-auto max-w-[720px] px-5 sm:px-8 py-14 space-y-6">
      <GlassSurface className="p-8 sm:p-10 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[var(--mw-success-bg)] flex items-center justify-center mw-complete-pop">
            <CheckCircle2 className="w-7 h-7 text-[var(--mw-success)]" />
          </div>
          <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
            Payment Confirmed
          </p>
          <h1 className="font-editorial text-[34px] sm:text-[42px] leading-tight text-[var(--mw-ink)]">
            Thank you for your payment
          </h1>
          <p className="text-[15px] text-[var(--mw-ink-muted)] max-w-md">
            Your payment signature has been verified securely. Keep your references below for your
            records.
          </p>
        </div>

        <dl className="mw-surface rounded-[18px] p-5 divide-y divide-[var(--mw-border)] text-[14.5px]">
          {course && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Assessment</dt>
              <dd className="font-semibold text-[var(--mw-ink)] text-right">{course.title}</dd>
            </div>
          )}
          {Number.isFinite(amountPaise) && amountPaise > 0 && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Amount</dt>
              <dd className="font-semibold tabular text-[var(--mw-ink)]">
                {formatINR(amountPaise)}
              </dd>
            </div>
          )}
          <div className="py-2.5 flex justify-between gap-4">
            <dt className="text-[var(--mw-ink-muted)]">Order ID</dt>
            <dd className="font-mono text-[13px] text-[var(--mw-ink)] break-all text-right">
              {decodeURIComponent(order)}
            </dd>
          </div>
          {paymentId && (
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-[var(--mw-ink-muted)]">Payment ID</dt>
              <dd className="font-mono text-[13px] text-[var(--mw-ink)] break-all text-right">
                {paymentId}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {course ? (
            <Link
              href={`/assessments/${course.slug}/instructions`}
              className="flex-1 min-h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 mw-press"
            >
              Start assessment <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="flex-1 min-h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center gap-2 mw-press"
            >
              Go to dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <Link
            href="/purchases"
            className="min-h-[48px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] font-medium text-[14.5px] inline-flex items-center justify-center gap-2"
          >
            <Receipt className="w-4 h-4" />
            View purchases
          </Link>
        </div>

        <p className="text-[12px] text-[var(--mw-ink-subtle)] flex items-center justify-center gap-1.5 text-center pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--mw-deep-gold)] shrink-0" />
          Verified via HMAC-SHA256 payment confirmation. Do not pay a second time for this order.
        </p>
      </GlassSurface>
    </div>
  );
}
