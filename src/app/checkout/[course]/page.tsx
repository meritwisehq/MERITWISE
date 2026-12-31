import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { formatINR } from "@/lib/format";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { RazorpayCheckoutButton } from "@/components/checkout/RazorpayCheckoutButton";
import { CheckoutAccountBar } from "@/components/checkout/CheckoutAccountBar";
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
  const access = user ? await verifyCourseAccess(course.id) : null;
  const alreadyEnrolled = Boolean(access && (access.enrollmentId !== null || access.reason === "entitled"));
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
        Course enrollment checkout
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

        {alreadyEnrolled ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-[14px] border border-[var(--mw-success)]/30 bg-[var(--mw-success-bg)] p-4 text-[14px] text-[var(--mw-ink)]">
              <CheckCircle2 className="w-5 h-5 text-[var(--mw-success)] shrink-0 mt-0.5" />
              <p>
                You are already enrolled in <strong>{course.title}</strong>. No additional payment is needed.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/course/${course.slug}`}
                className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium"
              >
                Open course
              </Link>
              <Link
                href="/purchases"
                className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium"
              >
                View receipt
              </Link>
            </div>
          </div>
        ) : checkoutAvailable ? (
          <>
            {user?.email && (
              <CheckoutAccountBar email={user.email} courseSlug={course.slug} />
            )}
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
