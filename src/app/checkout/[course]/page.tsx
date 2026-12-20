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

export const dynamic = "force-dynamic";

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
  const feePaise = course.sellingPricePaise;
  const checkoutAvailable =
    course.status === "published" && course.enrollmentEnabled && feePaise !== null;

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-6">
      <Link
        href={`/course/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to course
      </Link>

      <h1 className="text-[34px] sm:text-[42px] font-medium tracking-[-0.035em] text-[var(--mw-ink)]">
        Certification checkout
      </h1>

      <GlassSurface className="p-7 sm:p-9 space-y-6">
        <div className="space-y-2 pb-5 border-b border-[var(--mw-border)]">
          <h2 className="text-[22px] font-medium text-[var(--mw-ink)]">{course.title}</h2>
          <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
            {checkoutAvailable
              ? "Review the program fee before proceeding to secure payment."
              : "Enrollment or pricing for this course has not been configured yet. No charge can be created."}
          </p>
        </div>

        {checkoutAvailable ? (
          <>
            <dl className="space-y-2.5 text-[15px] tabular">
              <div className="flex justify-between">
                <dt className="text-[var(--mw-ink-muted)]">Program fee</dt>
                <dd className="font-semibold text-[var(--mw-ink)]">{formatINR(feePaise)}</dd>
              </div>
              <div className="flex justify-between pt-3 border-t border-[var(--mw-border)] text-[17px]">
                <dt className="font-semibold text-[var(--mw-ink)]">Payable total (INR)</dt>
                <dd className="font-bold text-[var(--mw-ink)]">{formatINR(feePaise)}</dd>
              </div>
            </dl>

            <RazorpayCheckoutButton
              courseSlug={course.slug}
              courseTitle={course.title}
              amountPaise={feePaise}
              isSignedIn={Boolean(user)}
              publicKeyId={publicKeyId}
            />
          </>
        ) : (
          <Link
            href="/courses"
            className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
          >
            Return to catalogue
          </Link>
        )}
      </GlassSurface>
    </div>
  );
}
