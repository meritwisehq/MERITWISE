"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import type { EChartsOption } from "echarts";
import { MorphTabs } from "@/components/glass/MorphTabs";
import { ChartPanel } from "@/components/glass/ChartPanel";
import { formatINR } from "@/lib/format";

const ANALYTICS_VIEWS = [
  { id: "executive", label: "Executive" },
  { id: "finance", label: "Finance" },
  { id: "learners", label: "Learners" },
  { id: "geography", label: "Geography (India)" },
  { id: "funnel", label: "Conversion Funnel" },
  { id: "assessments", label: "Assessments" },
  { id: "operations", label: "Operations" },
] as const;

interface AnalyticsData {
  refreshedAt: string;
  totals: {
    totalCourses: number;
    publishedCourses: number;
    learners: number;
    enrollments: number;
    activeEnrollments: number;
    completedEnrollments: number;
    orders: number;
    capturedOrders: number;
    grossRevenuePaise: number;
    avgOrderPaise: number;
    couponOrders: number;
    attempts: number;
    submittedAttempts: number;
    passedAttempts: number;
    passRate: number | null;
    issuedCredentials: number;
    revokedCredentials: number;
    openTickets: number;
    resolvedTickets: number;
  };
  geography: Array<{ state: string; count: number }>;
  funnel: Array<{ stage: string; count: number }>;
}

export default function AnalyticsSuitePage() {
  const [view, setView] = useState<string>("executive");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics");
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setError(json?.error?.message ?? "Unable to load live analytics.");
      } else {
        setData(json.data);
      }
    } catch {
      setError("Network error while loading analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const primaryOption = useMemo<EChartsOption | null>(() => {
    if (!data) return null;
    const t = data.totals;

    if (view === "geography") {
      if (data.geography.length === 0) return null;
      return {
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: data.geography.map((g) => g.state) },
        yAxis: { type: "value", minInterval: 1 },
        series: [
          {
            type: "bar",
            data: data.geography.map((g) => g.count),
            itemStyle: { color: "#BD9953", borderRadius: [6, 6, 0, 0] },
          },
        ],
      };
    }

    if (view === "assessments") {
      return {
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: ["Started", "Submitted", "Passed", "Certificates"] },
        yAxis: { type: "value", minInterval: 1 },
        series: [
          {
            type: "bar",
            data: [t.attempts, t.submittedAttempts, t.passedAttempts, t.issuedCredentials],
            itemStyle: { color: "#BD9953", borderRadius: [6, 6, 0, 0] },
          },
        ],
      };
    }

    if (view === "operations") {
      return {
        tooltip: { trigger: "axis" },
        xAxis: { type: "category", data: ["Open Tickets", "Resolved Tickets", "Revoked Certs"] },
        yAxis: { type: "value", minInterval: 1 },
        series: [
          {
            type: "bar",
            data: [t.openTickets, t.resolvedTickets, t.revokedCredentials],
            itemStyle: { color: "#111111", borderRadius: [6, 6, 0, 0] },
          },
        ],
      };
    }

    return {
      tooltip: { trigger: "axis" },
      xAxis: {
        type: "category",
        data: ["Learners", "Orders", "Paid", "Enrolled", "Completed", "Certificates"],
      },
      yAxis: { type: "value", minInterval: 1 },
      series: [
        {
          type: "bar",
          data: [
            t.learners,
            t.orders,
            t.capturedOrders,
            t.activeEnrollments,
            t.completedEnrollments,
            t.issuedCredentials,
          ],
          itemStyle: { color: "#BD9953", borderRadius: [6, 6, 0, 0] },
        },
      ],
    };
  }, [data, view]);

  const t = data?.totals;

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
            Live platform metrics in INR and IST. Zero fabricated figures.
            {data?.refreshedAt && (
              <>
                {" · Updated "}
                {new Intl.DateTimeFormat("en-IN", {
                  timeZone: "Asia/Kolkata",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(data.refreshedAt))}{" "}
                IST
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={loadAnalytics}
          disabled={loading}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium disabled:opacity-50"
        >
          <RefreshCw className={loading ? "w-3.5 h-3.5 animate-spin" : "w-3.5 h-3.5"} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-[16px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] p-4 text-[14px] text-[var(--mw-danger)]">
          {error}
        </div>
      )}

      {/* Live KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="mw-surface rounded-[18px] p-5 space-y-1">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Gross Revenue (INR)</p>
          <p className="text-[26px] font-semibold tabular text-[var(--mw-ink)]">
            {t ? formatINR(t.grossRevenuePaise) : "—"}
          </p>
        </div>
        <div className="mw-surface rounded-[18px] p-5 space-y-1">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Learners</p>
          <p className="text-[26px] font-semibold tabular text-[var(--mw-ink)]">
            {t ? t.learners : "—"}
          </p>
        </div>
        <div className="mw-surface rounded-[18px] p-5 space-y-1">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Active Enrollments</p>
          <p className="text-[26px] font-semibold tabular text-[var(--mw-ink)]">
            {t ? t.activeEnrollments : "—"}
          </p>
        </div>
        <div className="mw-surface rounded-[18px] p-5 space-y-1">
          <p className="text-[12px] text-[var(--mw-ink-subtle)]">Certificates Issued</p>
          <p className="text-[26px] font-semibold tabular text-[var(--mw-ink)]">
            {t ? t.issuedCredentials : "—"}
          </p>
        </div>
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
              Live conversion funnel
            </h2>
            <p className="text-[13.5px] text-[var(--mw-ink-muted)] mt-1">
              Exact database counts across every tracked enrollment, assessment, and credential
              stage.
            </p>
          </div>
          <ol className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {(data?.funnel ?? []).map((item, i) => (
              <li key={item.stage} className="py-3 flex items-center justify-between text-[14px]">
                <span className="flex items-center gap-4">
                  <span className="font-mono text-[12px] text-[var(--mw-gold)] w-6">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[var(--mw-ink)]">{item.stage}</span>
                </span>
                <span className="font-medium tabular text-[var(--mw-ink)]">{item.count}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ChartPanel
            title={`${ANALYTICS_VIEWS.find((v) => v.id === view)?.label} — Live snapshot`}
            subtitle="Real-time counts from platform records"
            option={primaryOption}
            emptyMessage={
              loading ? "Loading live metrics…" : "No data recorded for this view yet."
            }
            tableHeaders={["Metric", "Live value"]}
            tableRows={
              t
                ? [
                    ["Published courses", `${t.publishedCourses} / ${t.totalCourses}`],
                    ["Gross revenue (INR)", formatINR(t.grossRevenuePaise)],
                    ["Average order value", formatINR(t.avgOrderPaise)],
                    ["Captured orders", String(t.capturedOrders)],
                    ["Coupon orders", String(t.couponOrders)],
                    ["Completed enrollments", String(t.completedEnrollments)],
                    ["Pass rate", t.passRate !== null ? `${t.passRate}%` : "No graded attempts yet"],
                    ["Open / resolved tickets", `${t.openTickets} / ${t.resolvedTickets}`],
                  ]
                : []
            }
          />
          <ChartPanel
            title="Key totals summary"
            subtitle="Exact counts with zero estimates"
            option={null}
            emptyMessage={
              t
                ? `${t.capturedOrders} paid order(s) · ${t.activeEnrollments} active enrollment(s) · ${t.issuedCredentials} issued certificate(s) · ${t.openTickets} open ticket(s).`
                : loading
                ? "Loading totals…"
                : "Unavailable."
            }
          />
        </div>
      )}
    </div>
  );
}
