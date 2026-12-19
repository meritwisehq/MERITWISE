import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { formatINR } from "@/lib/format";
import { GlassSurface } from "@/components/glass/GlassSurface";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course: slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-6">
      <Link
        href={`/course/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to course
      </Link>

      <h1 className="font-editorial text-[34px] sm:text-[42px] text-[var(--mw-ink)]">
        Optional certification checkout
      </h1>

      <GlassSurface className="p-7 sm:p-9 space-y-6">
        <div className="space-y-2 pb-5 border-b border-[var(--mw-border)]">
          <p className="text-[12px] uppercase tracking-[0.16em] text-[var(--mw-deep-gold)] font-semibold">
            Assessment &amp; Credential Summary
          </p>
          <h2 className="text-[22px] font-semibold text-[var(--mw-ink)]">{course.title}</h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
            Learning remains 100% free. This fee covers the formal assessment (
            {course.assessment.questions} questions · {course.assessment.durationMinutes} min ·{" "}
            {course.assessment.passPercent}% pass threshold · free retries after{" "}
            {course.assessment.cooldownMinutes} min cooldown) and verified Certificate of Completion
            upon passing.
          </p>
        </div>

        <dl className="space-y-2.5 text-[15px] tabular">
          <div className="flex justify-between">
            <dt className="text-[var(--mw-ink-muted)]">Self-paced lessons</dt>
            <dd className="font-semibold text-[var(--mw-success)]">₹0 (Free)</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--mw-ink-muted)]">Certification assessment fee</dt>
            <dd className="font-semibold text-[var(--mw-ink)]">
              {formatINR(course.certificationFeePaise)}
            </dd>
          </div>
          <div className="flex justify-between pt-3 border-t border-[var(--mw-border)] text-[17px]">
            <dt className="font-semibold text-[var(--mw-ink)]">Payable total (INR)</dt>
            <dd className="font-bold text-[var(--mw-ink)]">
              {formatINR(course.certificationFeePaise)}
            </dd>
          </div>
        </dl>

        <div className="rounded-[14px] border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] p-4 text-[13px] text-[var(--mw-ink)] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
          <span>
            Payment gateway integration requires live Razorpay test credentials in{" "}
            <code>.env.local</code>. Checkout never simulates payment success or unlocks assessment
            access from the browser.
          </span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/login?next=${encodeURIComponent(`/checkout/${course.slug}`)}`}
            className="min-h-[48px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[15px] inline-flex items-center justify-center"
          >
            Sign in to continue — {formatINR(course.certificationFeePaise)}
          </Link>
          <Link
            href="/refund-policy"
            className="min-h-[48px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center justify-center"
          >
            Refund policy
          </Link>
        </div>
      </GlassSurface>
    </div>
  );
}
