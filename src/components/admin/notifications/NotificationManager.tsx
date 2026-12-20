"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import {
  Bell,
  BookOpen,
  Check,
  Copy,
  Megaphone,
  Pause,
  Play,
  Plus,
  Archive,
  Trash2,
  Tag,
  BarChart3,
  Monitor,
  Smartphone,
} from "lucide-react";
import {
  AUDIENCE_LABELS,
  CATEGORY_LABELS,
  type EdgeNotificationActionType,
  type EdgeNotificationAdminRow,
  type EdgeNotificationAnalyticsSummary,
  type EdgeNotificationAudience,
  type EdgeNotificationCategory,
  type EdgeNotificationStatus,
} from "@/lib/notifications/types";
import { istLocalInputToUtcIso, utcIsoToIstLocalInput } from "@/lib/notifications/validation";
import { cn } from "@/lib/utils";

interface CouponLite {
  id: string;
  code: string;
  discount_type: string;
  value: number;
  active: boolean;
  expires_at: string | null;
}

interface CourseLite {
  id: string;
  title: string;
  slug: string;
  status: string;
}

interface FormState {
  id: string | null;
  internal_name: string;
  category: EdgeNotificationCategory;
  title: string;
  description: string;
  action_type: EdgeNotificationActionType;
  action_label: string;
  action_url: string;
  course_id: string;
  coupon_id: string;
  audience: EdgeNotificationAudience;
  priority: number;
  status: EdgeNotificationStatus;
  starts_at_ist: string;
  expires_at_ist: string;
}

const EMPTY_FORM: FormState = {
  id: null,
  internal_name: "",
  category: "announcement",
  title: "",
  description: "",
  action_type: "link",
  action_label: "Explore courses",
  action_url: "/courses",
  course_id: "",
  coupon_id: "",
  audience: "all",
  priority: 10,
  status: "draft",
  starts_at_ist: "",
  expires_at_ist: "",
};

const STATUS_BADGE: Record<EdgeNotificationStatus, string> = {
  draft: "bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]",
  scheduled: "bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]",
  published: "bg-[var(--mw-success-bg)] text-[var(--mw-success)]",
  paused: "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]",
  expired: "bg-[var(--mw-surface-muted)] text-[var(--mw-ink-subtle)]",
  archived: "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]",
};

function PreviewIcon({ category }: { category: EdgeNotificationCategory }) {
  if (category === "offer") return <Tag className="w-[16px] h-[16px]" strokeWidth={1.65} />;
  if (category === "course") return <BookOpen className="w-[16px] h-[16px]" strokeWidth={1.65} />;
  return <Megaphone className="w-[16px] h-[16px]" strokeWidth={1.65} />;
}

export function NotificationManager() {
  const [subTab, setSubTab] = useState<"manage" | "analytics">("manage");
  const [rows, setRows] = useState<EdgeNotificationAdminRow[]>([]);
  const [coupons, setCoupons] = useState<CouponLite[]>([]);
  const [courses, setCourses] = useState<CourseLite[]>([]);
  const [analytics, setAnalytics] = useState<EdgeNotificationAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const chartRef = useRef<HTMLDivElement>(null);

  const showMsg = (kind: "ok" | "err", text: string) => {
    setFeedback({ kind, text });
    window.setTimeout(() => setFeedback(null), 4500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/edge-notifications", { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.ok) {
        setRows(json.data.notifications ?? []);
        setCoupons(json.data.coupons ?? []);
        setCourses(json.data.courses ?? []);
        setAnalytics(json.data.analytics ?? null);
      } else {
        showMsg("err", json.error?.message ?? "Failed to load notifications.");
      }
    } catch {
      showMsg("err", "Unable to reach notifications API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Render honest ECharts engagement chart inside Analytics sub-tab
  useEffect(() => {
    if (subTab !== "analytics" || !chartRef.current || !analytics) return;
    if (analytics.dailyEngagement.length === 0) return;

    const chart = echarts.init(chartRef.current);
    chart.setOption({
      tooltip: { trigger: "axis" },
      legend: { data: ["Opens", "Clicks"], bottom: 0, textStyle: { color: "#747474", fontSize: 12 } },
      grid: { top: 18, left: 36, right: 16, bottom: 36 },
      xAxis: {
        type: "category",
        data: analytics.dailyEngagement.map((d) => d.date.slice(5)),
        axisLine: { lineStyle: { color: "#dcdad3" } },
        axisLabel: { color: "#747474", fontSize: 11 },
      },
      yAxis: {
        type: "value",
        minInterval: 1,
        splitLine: { lineStyle: { color: "rgba(189,153,83,0.14)" } },
        axisLabel: { color: "#747474", fontSize: 11 },
      },
      series: [
        {
          name: "Opens",
          type: "bar",
          data: analytics.dailyEngagement.map((d) => d.opens),
          itemStyle: { color: "#BD9953", borderRadius: [4, 4, 0, 0] },
        },
        {
          name: "Clicks",
          type: "line",
          smooth: true,
          data: analytics.dailyEngagement.map((d) => d.clicks),
          lineStyle: { color: "#171614", width: 2 },
          itemStyle: { color: "#171614" },
        },
      ],
    });
    const onResize = () => chart.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      chart.dispose();
    };
  }, [subTab, analytics]);

  const startEdit = (row: EdgeNotificationAdminRow) => {
    setForm({
      id: row.id,
      internal_name: row.internal_name,
      category: row.category,
      title: row.title,
      description: row.description,
      action_type: row.action_type,
      action_label: row.action_label ?? "",
      action_url: row.action_url ?? "",
      course_id: row.course_id ?? "",
      coupon_id: row.coupon_id ?? "",
      audience: row.audience,
      priority: row.priority,
      status: row.status,
      starts_at_ist: utcIsoToIstLocalInput(row.starts_at),
      expires_at_ist: utcIsoToIstLocalInput(row.expires_at),
    });
    setSubTab("manage");
  };

  const handleSave = async (overrideStatus?: EdgeNotificationStatus) => {
    setBusy(true);
    try {
      const payload = {
        internal_name: form.internal_name.trim() || form.title.trim().slice(0, 60),
        category: form.category,
        title: form.title.trim(),
        description: form.description.trim(),
        action_type: form.action_type,
        action_label: form.action_type === "link" ? form.action_label.trim() || null : null,
        action_url: form.action_type === "link" ? form.action_url.trim() || null : null,
        course_id: form.course_id || null,
        coupon_id: form.coupon_id || null,
        audience: form.audience,
        priority: Number(form.priority) || 10,
        status: overrideStatus ?? form.status,
        starts_at: form.starts_at_ist ? istLocalInputToUtcIso(form.starts_at_ist) : null,
        expires_at: form.expires_at_ist ? istLocalInputToUtcIso(form.expires_at_ist) : null,
      };

      const res = await fetch("/api/admin/edge-notifications", {
        method: form.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form.id ? { id: form.id, action: "update", data: payload } : payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showMsg("err", json.error?.message ?? "Could not save notification.");
        return;
      }
      showMsg("ok", form.id ? "Notification updated (version synced)." : "Notification saved.");
      setForm(EMPTY_FORM);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (
    id: string,
    action: "publish" | "pause" | "archive" | "duplicate"
  ) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/edge-notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        showMsg("err", json.error?.message ?? `Could not ${action}.`);
        return;
      }
      showMsg("ok", `Notification ${action === "duplicate" ? "duplicated as draft" : `${action}d`}.`);
      await loadData();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/edge-notifications", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showMsg("ok", "Notification deleted.");
        if (form.id === id) setForm(EMPTY_FORM);
        await loadData();
      }
    } finally {
      setBusy(false);
    }
  };

  const selectedCoupon = coupons.find((c) => c.id === form.coupon_id) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-medium tracking-[-0.025em] text-[var(--mw-ink)]">
            Edge notifications
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)] mt-0.5">
            In-app right-edge updates only — publishing never sends marketing or push emails. Schedule times use IST and store UTC.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[var(--mw-border)] p-1 bg-[var(--mw-surface)]">
          <button
            type="button"
            onClick={() => setSubTab("manage")}
            className={cn(
              "px-4 h-[34px] rounded-full text-[13px] font-medium inline-flex items-center gap-1.5",
              subTab === "manage" ? "bg-[var(--mw-ink)] text-[var(--mw-bg)]" : "text-[var(--mw-ink-muted)]"
            )}
          >
            <Bell className="w-3.5 h-3.5" /> Manage
          </button>
          <button
            type="button"
            onClick={() => setSubTab("analytics")}
            className={cn(
              "px-4 h-[34px] rounded-full text-[13px] font-medium inline-flex items-center gap-1.5",
              subTab === "analytics" ? "bg-[var(--mw-ink)] text-[var(--mw-bg)]" : "text-[var(--mw-ink-muted)]"
            )}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Analytics
          </button>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={cn(
            "px-4 py-3 rounded-[12px] text-[13.5px] border",
            feedback.kind === "ok"
              ? "bg-[var(--mw-success-bg)] border-[var(--mw-success)]/30 text-[var(--mw-success)]"
              : "bg-[var(--mw-danger-bg)] border-[var(--mw-danger)]/30 text-[var(--mw-danger)]"
          )}
        >
          {feedback.text}
        </div>
      )}

      {subTab === "manage" ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Form Editor */}
          <div className="xl:col-span-7 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-medium text-[var(--mw-ink)]">
                {form.id ? "Edit notification" : "Create notification"}
              </h3>
              {form.id && (
                <button
                  type="button"
                  onClick={() => setForm(EMPTY_FORM)}
                  className="text-[12.5px] text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> New
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13.5px]">
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Internal name</span>
                <input
                  value={form.internal_name}
                  onChange={(e) => setForm((f) => ({ ...f, internal_name: e.target.value }))}
                  placeholder="e.g. Q1 launch announcement"
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as EdgeNotificationCategory }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  <option value="announcement">Announcement</option>
                  <option value="course">Course update</option>
                  <option value="offer">Offer (requires live coupon)</option>
                </select>
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)] flex justify-between">
                  <span>Display title</span>
                  <span className="tabular">{form.title.length}/45 recommended</span>
                </span>
                <input
                  maxLength={60}
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Short, clear headline"
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)] flex justify-between">
                  <span>Short description</span>
                  <span className="tabular">{form.description.length}/120 recommended</span>
                </span>
                <textarea
                  rows={2}
                  maxLength={160}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Concise plain-text summary"
                  className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Action type</span>
                <select
                  value={form.action_type}
                  onChange={(e) => setForm((f) => ({ ...f, action_type: e.target.value as EdgeNotificationActionType }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  <option value="none">None (informational)</option>
                  <option value="link">Internal link</option>
                  <option value="copy_coupon">Copy coupon code</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Target audience</span>
                <select
                  value={form.audience}
                  onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as EdgeNotificationAudience }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  {Object.entries(AUDIENCE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              {form.action_type === "link" && (
                <>
                  <label className="space-y-1">
                    <span className="text-[12px] text-[var(--mw-ink-muted)]">Action label (max 24 rec.)</span>
                    <input
                      maxLength={32}
                      value={form.action_label}
                      onChange={(e) => setForm((f) => ({ ...f, action_label: e.target.value }))}
                      placeholder="Explore courses"
                      className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[12px] text-[var(--mw-ink-muted)]">Internal path (starts with /)</span>
                    <input
                      value={form.action_url}
                      onChange={(e) => setForm((f) => ({ ...f, action_url: e.target.value }))}
                      placeholder="/courses"
                      className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] font-mono text-[12.5px]"
                    />
                  </label>
                </>
              )}

              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Linked course (optional)</span>
                <select
                  value={form.course_id}
                  onChange={(e) => setForm((f) => ({ ...f, course_id: e.target.value }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  <option value="">None</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.status})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Linked coupon (required for offers)</span>
                <select
                  value={form.coupon_id}
                  onChange={(e) => setForm((f) => ({ ...f, coupon_id: e.target.value }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  <option value="">None</option>
                  {coupons.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} ({c.active ? "Active" : "Inactive"})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Start (IST, optional)</span>
                <input
                  type="datetime-local"
                  value={form.starts_at_ist}
                  onChange={(e) => setForm((f) => ({ ...f, starts_at_ist: e.target.value }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Expiry (IST, optional)</span>
                <input
                  type="datetime-local"
                  value={form.expires_at_ist}
                  onChange={(e) => setForm((f) => ({ ...f, expires_at_ist: e.target.value }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Priority (1 = highest)</span>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={form.priority}
                  onChange={(e) => setForm((f) => ({ ...f, priority: Number(e.target.value) || 10 }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] text-[var(--mw-ink-muted)]">Status</span>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as EdgeNotificationStatus }))}
                  className="w-full h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)]"
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                  <option value="paused">Paused</option>
                  <option value="archived">Archived</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2 border-t border-[var(--mw-border)]">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSave("draft")}
                className="min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium disabled:opacity-50"
              >
                Save draft
              </button>
              {form.starts_at_ist && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSave("scheduled")}
                  className="min-h-[40px] px-4 rounded-full border border-[var(--mw-gold)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] text-[13.5px] font-medium disabled:opacity-50"
                >
                  Schedule
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSave("published")}
                className="min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-4 h-4" /> Publish live
              </button>
            </div>
          </div>

          {/* Live Right-Edge Preview */}
          <div className="xl:col-span-5 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[var(--mw-ink)]">Live preview</span>
              <div className="flex items-center gap-1 rounded-full border border-[var(--mw-border)] p-0.5">
                <button
                  type="button"
                  aria-label="Desktop preview"
                  onClick={() => setPreviewDevice("desktop")}
                  className={cn(
                    "w-8 h-7 rounded-full inline-flex items-center justify-center",
                    previewDevice === "desktop" && "bg-[var(--mw-ink)] text-[var(--mw-bg)]"
                  )}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Mobile preview"
                  onClick={() => setPreviewDevice("mobile")}
                  className={cn(
                    "w-8 h-7 rounded-full inline-flex items-center justify-center",
                    previewDevice === "mobile" && "bg-[var(--mw-ink)] text-[var(--mw-bg)]"
                  )}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div
              className={cn(
                "relative rounded-[16px] bg-[#FBFAF7] border border-[#e3e2dc] overflow-hidden flex items-center justify-end py-10 pl-4",
                previewDevice === "mobile" ? "max-w-[330px] mx-auto" : "w-full"
              )}
            >
              <div className="flex items-center">
                <div className="bg-[#141412] text-[#fafaf9] rounded-l-[22px] p-5 w-[235px] sm:w-[258px] space-y-2 shadow-lg">
                  <span className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#e6c987]">
                    {CATEGORY_LABELS[form.category]}
                  </span>
                  <p className="text-[16px] font-medium leading-[1.24] tracking-[-0.02em]">
                    {form.title || "Your notification title"}
                  </p>
                  <p className="text-[12.5px] leading-[1.45] text-[#c2c1bc]">
                    {form.description || "Concise supporting copy will appear right beside the icon rail."}
                  </p>
                  {selectedCoupon && (
                    <div className="mt-1 flex items-center justify-between px-2.5 py-1.5 rounded-[8px] bg-white/8 border border-[#e6c987]/35">
                      <span className="font-mono text-[11.5px] font-semibold text-[#e6c987]">
                        {selectedCoupon.code}
                      </span>
                      <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-[#e6c987] text-[#141412]">
                        Copy code
                      </span>
                    </div>
                  )}
                  {form.action_type === "link" && form.action_label && (
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#e6c987] pt-1">
                      {form.action_label} →
                    </span>
                  )}
                </div>
                <div className="bg-[#141412] w-[54px] rounded-l-[20px] py-3 flex flex-col items-center gap-3 -ml-[2px]">
                  <span className="w-[38px] h-[38px] rounded-full bg-[#e6c987] text-[#141412] grid place-items-center">
                    <PreviewIcon category={form.category} />
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[12px] text-[var(--mw-ink-subtle)]">
              Preview only. Appears discreetly collapsed on the right edge until a visitor interacts with it.
            </p>
          </div>

          {/* List of Existing Notifications */}
          <div className="xl:col-span-12 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[var(--mw-border)] flex items-center justify-between">
              <h3 className="text-[15px] font-medium text-[var(--mw-ink)]">
                All notifications ({rows.length})
              </h3>
            </div>
            {loading ? (
              <p className="p-6 text-[13.5px] text-[var(--mw-ink-muted)]">Loading notifications…</p>
            ) : rows.length === 0 ? (
              <p className="p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
                No edge notifications created yet. The right-edge widget stays completely hidden on the public website until you publish one.
              </p>
            ) : (
              <div className="divide-y divide-[var(--mw-border)]">
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full capitalize", STATUS_BADGE[r.status])}>
                          {r.status}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                          {r.category}
                        </span>
                        <span className="text-[11.5px] text-[var(--mw-ink-subtle)]">
                          v{r.version} · P{r.priority} · {AUDIENCE_LABELS[r.audience]}
                        </span>
                        {r.coupon_code && (
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                            {r.coupon_code}
                          </span>
                        )}
                      </div>
                      <p className="text-[15px] font-medium text-[var(--mw-ink)] truncate">{r.title}</p>
                      <p className="text-[13px] text-[var(--mw-ink-muted)] truncate">{r.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(r)}
                        className="h-[34px] px-3 rounded-full border border-[var(--mw-border-strong)] text-[12.5px] font-medium"
                      >
                        Edit
                      </button>
                      {r.status !== "published" ? (
                        <button
                          type="button"
                          onClick={() => void runAction(r.id, "publish")}
                          className="h-[34px] px-3 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[12.5px] inline-flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" /> Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void runAction(r.id, "pause")}
                          className="h-[34px] px-3 rounded-full border border-[var(--mw-border-strong)] text-[12.5px] inline-flex items-center gap-1"
                        >
                          <Pause className="w-3 h-3" /> Pause
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void runAction(r.id, "duplicate")}
                        aria-label="Duplicate"
                        className="w-[34px] h-[34px] rounded-full border border-[var(--mw-border-strong)] inline-flex items-center justify-center"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void runAction(r.id, "archive")}
                        aria-label="Archive"
                        className="w-[34px] h-[34px] rounded-full border border-[var(--mw-border-strong)] inline-flex items-center justify-center"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(r.id)}
                        aria-label="Delete"
                        className="w-[34px] h-[34px] rounded-full border border-[var(--mw-danger)]/30 text-[var(--mw-danger)] inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Analytics Sub-Tab */
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
            {[
              { label: "Active", value: analytics?.activeCount ?? 0 },
              { label: "Scheduled", value: analytics?.scheduledCount ?? 0 },
              { label: "Impressions", value: analytics?.totalImpressions ?? 0 },
              { label: "Opens", value: analytics?.totalOpens ?? 0 },
              { label: "Clicks", value: analytics?.totalClicks ?? 0 },
              { label: "Coupon copies", value: analytics?.totalCouponCopies ?? 0 },
            ].map((m) => (
              <div
                key={m.label}
                className="rounded-[14px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-4"
              >
                <p className="text-[12px] text-[var(--mw-ink-muted)]">{m.label}</p>
                <p className="text-[24px] font-medium tabular text-[var(--mw-ink)] mt-1">{m.value}</p>
              </div>
            ))}
          </div>

          <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-5">
            <h3 className="text-[15px] font-medium text-[var(--mw-ink)] mb-3">
              Engagement over time {analytics ? `· ${analytics.ctrPercent}% CTR` : ""}
            </h3>
            {analytics && analytics.dailyEngagement.length > 0 ? (
              <div ref={chartRef} className="w-full h-[260px]" />
            ) : (
              <p className="py-12 text-center text-[13.5px] text-[var(--mw-ink-muted)]">
                No engagement events recorded yet. Metrics appear here once visitors interact with a published notification.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
