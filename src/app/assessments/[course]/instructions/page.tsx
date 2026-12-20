import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { getCourseBySlug } from "@/lib/data/catalogue-source";

export default async function AssessmentInstructionsPage({
  params,
}: {
  params: Promise<{ course: string }>;
}) {
  const { course: slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const qCount = course.assessment.questions;
  const passPct = course.assessment.passPercent;
  const passCount = qCount !== null && passPct !== null ? Math.ceil((qCount * passPct) / 100) : null;

  return (
    <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-12 space-y-6">
      <Link
        href={`/course/${course.slug}`}
        className="inline-flex items-center gap-1.5 text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to course
      </Link>

      <h1 className="font-editorial text-[34px] sm:text-[42px] text-[var(--mw-ink)]">
        Assessment instructions
      </h1>
      <p className="text-[16px] text-[var(--mw-ink-muted)]">{course.title}</p>

      <div className="mw-surface rounded-[24px] p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular">
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Questions</p>
            <p className="text-[22px] font-semibold">{qCount ?? "TBA"}</p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Duration</p>
            <p className="text-[22px] font-semibold">
              {course.assessment.durationMinutes !== null
                ? `${course.assessment.durationMinutes} min`
                : "TBA"}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Pass threshold</p>
            <p className="text-[22px] font-semibold">
              {passPct !== null
                ? `${passPct}%${passCount !== null && qCount !== null ? ` (${passCount}/${qCount})` : ""}`
                : "TBA"}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">Retry cooldown</p>
            <p className="text-[22px] font-semibold">
              {course.assessment.cooldownMinutes !== null
                ? `${course.assessment.cooldownMinutes} min`
                : "TBA"}
            </p>
          </div>
        </div>

        <ul className="space-y-2.5 text-[14.5px] text-[var(--mw-ink-muted)]">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Four options per question with exactly one correct answer and zero negative marking.
          </li>
          <li className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Server-enforced timer keeps running if your browser closes. Late answers are rejected.
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-1" />
            Questions and explanations are kept securely protected throughout every assessment.
          </li>
        </ul>

        <p className="text-[13px] text-[var(--mw-ink-subtle)] pt-3 border-t border-[var(--mw-border)]">
          Classification bands (when pass threshold is 70%): ≥95% Gold Distinction · ≥85%
          Distinction · ≥75% First Class · ≥70% Pass.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/checkout/${course.slug}`}
            className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] inline-flex items-center"
          >
            Check eligibility &amp; checkout
          </Link>
          <Link
            href="/assessment-policy"
            className="min-h-[46px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[14px] font-medium inline-flex items-center"
          >
            Full assessment policy
          </Link>
        </div>
      </div>
    </div>
  );
}
