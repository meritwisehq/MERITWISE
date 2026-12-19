import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { formatINR } from "@/lib/format";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { RazorpayCheckoutButton } from "@/components/checkout/RazorpayCheckoutButton";
import { getRazorpayPublicKeyId } from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/supabase/server";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course: slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const user = await getCurrentUser();
  const publicKeyId = getRazorpayPublicKeyId() || null;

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
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Learning remains free. This optional fee covers the formal timed assessment and a
            verifiable Certificate of Completion upon passing.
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

        <RazorpayCheckoutButton
          courseSlug={course.slug}
          courseTitle={course.title}
          amountPaise={course.certificationFeePaise}
          isSignedIn={Boolean(user)}
          publicKeyId={publicKeyId}
        />
      </GlassSurface>
    </div>
  );
}
