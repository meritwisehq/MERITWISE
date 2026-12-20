"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MorphTabs } from "@/components/glass/MorphTabs";
import { ChartPanel } from "@/components/glass/ChartPanel";

const ANALYTICS_VIEWS = [
  { id: "executive", label: "Executive" },
  { id: "finance", label: "Finance" },
  { id: "acquisition", label: "Acquisition" },
  { id: "learners", label: "Learners" },
  { id: "geography", label: "Geography (India)" },
  { id: "academic", label: "Academic" },
  { id: "funnel", label: "Paid Funnel" },
  { id: "assessments", label: "Assessments" },
  { id: "operations", label: "Operations" },
  { id: "goals", label: "Goals & Insights" },
] as const;

const PAID_FUNNEL_STAGES = [
  "Website visitors",
  "Course views",
  "Enroll Now",
  "Authentication",
  "Checkout",
  "Successful payment",
  "Course enrollment",
  "Learning started",
  "Course completed",
  "Assessment attempted",
  "Assessment passed",
  "Certificate issued",
];

export default function AnalyticsSuitePage() {
  const [view, setView] = useState<string>("executive");

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin Console
          </Link>
          <h1 className="text-[34px] sm:text-[42px] font-medium tracking-[-0.035em] text-[var(--mw-ink)]">
            Analytics suite
          </h1>
          <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
            All-inclusive paid-course intelligence (IST). Honest zero-vs-unavailable reporting with
            no fabricated figures.
          </p>
        </div>
        <span className="text-[12px] px-3 py-1 rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink-subtle)]">
          Option B · Paid Course Model
        </span>
      </div>

      <MorphTabs
        layoutId="analytics-subviews"
        activeId={view}
        onChange={setView}
        items={ANALYTICS_VIEWS.map((v) => ({ id: v.id, label: v.label }))}
      />

      {view === "funnel" ? (
        <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">
              Paid-course conversion funnel (12 stages)
            </h2>
            <p className="text-[13.5px] text-[var(--mw-ink-muted)] mt-1">
              Deduplicated by learner and enrollment. Live counts populate once course traffic and
              captured purchases begin.
            </p>
          </div>
          <ol className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {PAID_FUNNEL_STAGES.map((stage, i) => (
              <li key={stage} className="py-3 flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-4">
                  <span className="font-mono text-[12px] text-[var(--mw-gold)] w-6">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[var(--mw-ink)]">{stage}</span>
                </span>
                <span className="text-[var(--mw-ink-subtle)] text-[13px]">Unavailable</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartPanel
            title={`${ANALYTICS_VIEWS.find((v) => v.id === view)?.label} — Primary trend`}
            subtitle="Dynamic ECharts panel · IST reporting window · April–March fiscal alignment"
            option={null}
            emptyMessage="Awaiting live Supabase analytics rollups. Zero production figures are fabricated."
            tableHeaders={["Metric", "Formula", "Status"]}
            tableRows={[
              ["Net revenue (INR)", "Captured course purchases − refunds − gateway fees", "Unavailable"],
              ["Checkout conversion", "Successful payments / Enroll Now clicks", "Unavailable"],
              ["Average order value", "Gross captured revenue / paid orders", "Unavailable"],
              ["Enrollment-to-completion", "Completed enrollments / active paid enrollments", "Unavailable"],
              ["Assessment pass rate", "Passed graded attempts / total graded attempts", "Unavailable"],
              ["Certificates issued", "Verified issued credentials", "Unavailable"],
            ]}
          />
          <ChartPanel
            title="Commerce & coupon utilization"
            subtitle="Payment success rate, refunds, coupon usage, and course-wise revenue"
            option={null}
            emptyMessage="Live charts populate automatically once paid enrollments and scheduled rollups run."
          />
        </div>
      )}
    </div>
  );
}
