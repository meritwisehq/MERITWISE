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
  { id: "funnel", label: "Funnel" },
  { id: "assessments", label: "Assessments" },
  { id: "operations", label: "Operations" },
  { id: "goals", label: "Goals & Insights" },
] as const;

export default function AnalyticsSuitePage() {
  const [view, setView] = useState<string>("executive");

  return (
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Admin Console
          </Link>
          <h1 className="font-editorial text-[34px] sm:text-[42px] text-[var(--mw-ink)]">
            Analytics suite
          </h1>
          <p className="text-[14.5px] text-[var(--mw-ink-muted)]">
            IST-bucketed SQL rollups with strict zero-vs-unavailable honesty. No fabricated live
            figures are ever displayed.
          </p>
        </div>
        <span className="text-[12px] px-3 py-1 rounded-full border border-[var(--mw-border-strong)] text-[var(--mw-ink-subtle)]">
          Source: docs/METRICS.md
        </span>
      </div>

      <MorphTabs
        layoutId="analytics-subviews"
        activeId={view}
        onChange={setView}
        items={ANALYTICS_VIEWS.map((v) => ({ id: v.id, label: v.label }))}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartPanel
          title={`${ANALYTICS_VIEWS.find((v) => v.id === view)?.label} — Primary trend`}
          subtitle="Dynamic ECharts panel · IST reporting window · April–March fiscal alignment"
          option={null}
          emptyMessage="Awaiting live Supabase analytics rollups. Zero production figures are fabricated in unconfigured environments."
          tableHeaders={["Metric", "Formula", "Status"]}
          tableRows={[
            ["Net receipts (INR)", "Captured − refunds − unreversed gateway fees", "Unavailable"],
            ["Paid conversion", "Unique paid eligible completions / eligible completions", "Unavailable"],
            ["First pass rate", "Passed on attempt 1 / total attempt 1 submissions", "Unavailable"],
          ]}
        />
        <ChartPanel
          title="Data coverage & freshness"
          subtitle="Explicit denominators, privacy thresholds, and refresh budgets"
          option={null}
          emptyMessage="Configure Supabase connection and scheduled rollup workers to populate charts and CSV/XLSX exports."
        />
      </div>
    </div>
  );
}
