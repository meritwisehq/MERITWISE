"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FileJson,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Settings,
  Shield,
  Users,
  Wallet,
  X,
  ArrowLeft,
  Bell,
  Globe,
  Clock,
} from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { CatalogueStudio } from "@/components/admin/CatalogueStudio";
import { PublicPagesStudio } from "@/components/admin/PublicPagesStudio";
import { AssessmentBankStudio } from "@/components/admin/AssessmentBankStudio";
import { CouponsStudio } from "@/components/admin/CouponsStudio";
import { SupportQueueStudio } from "@/components/admin/SupportQueueStudio";
import { NotificationManager } from "@/components/admin/notifications/NotificationManager";
import type { CategoryDTO, CourseDTO, SchoolDTO } from "@/lib/data/catalogue-source";
import { ROLE_CAPABILITIES, STAFF_ROLE_LABELS, type StaffRole } from "@/lib/constants";
import type { ProviderStatus } from "@/lib/env";
import { cn } from "@/lib/utils";

const ADMIN_SECTIONS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "catalogue", label: "Catalogue", icon: BookOpen },
  { id: "import", label: "Import centre", icon: FileJson },
  { id: "assessments", label: "Assessment studio", icon: ClipboardCheck },
  { id: "credentials", label: "Certificate studio", icon: FileCheck2 },
  { id: "finance", label: "Finance & ledger", icon: Wallet },
  { id: "people", label: "People", icon: Users },
  { id: "cms", label: "CMS & SEO", icon: Globe },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "support", label: "Support inbox", icon: LifeBuoy },
  { id: "staff", label: "Staff & RBAC", icon: Shield },
  { id: "automations", label: "Automations", icon: Clock },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

type SectionId = (typeof ADMIN_SECTIONS)[number]["id"];

export function AdminConsoleClient({
  diagnostics,
  courseCount,
  legalCount,
  initialSchools,
  initialCategories,
  initialCourses,
}: {
  diagnostics: readonly ProviderStatus[];
  courseCount: number;
  legalCount: number;
  initialSchools: SchoolDTO[];
  initialCategories: CategoryDTO[];
  initialCourses: CourseDTO[];
}) {
  const [section, setSection] = useState<SectionId>("catalogue");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Import Centre dry-run validator state
  const [importKind, setImportKind] = useState<"course_draft" | "course_publish" | "question_bank">("course_draft");
  const [importJson, setImportJson] = useState(
    JSON.stringify(
      {
        schemaVersion: 1,
        status: "draft",
        externalId: "course-code-placeholder",
        title: "Course Title",
        slug: "course-url-slug",
        language: "English",
        level: "beginner_to_advanced",
        category: "Category Name",
        learningFeePaise: 0,
        certificationFeePaise: 29900,
        currency: "INR",
        assessment: { questions: 25, passPercent: 70, durationMinutes: 30, cooldownMinutes: 30 },
        modules: [
          {
            title: "Keyboard navigation",
            position: 1,
            lessons: [
              {
                externalId: "web-01a",
                position: 1,
                title: "Focus order",
                kind: "video",
                required: true,
                youtubeUrl: null,
                audioKey: null,
                notesDrivePdf: null,
                slidesDrivePdf: null,
                topic: "focus",
              },
            ],
          },
        ],
      },
      null,
      2
    )
  );
  const [importResult, setImportResult] = useState<{
    ok: boolean;
    issues?: Array<{ path: string; message: string }>;
    duplicateIds?: string[];
  } | null>(null);

  const runDryValidation = async () => {
    setImportResult(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(importJson);
    } catch {
      setImportResult({
        ok: false,
        issues: [{ path: "(root)", message: "Invalid JSON syntax." }],
      });
      return;
    }
    const res = await fetch("/api/admin/import/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: importKind, payload: parsed }),
    });
    const json = (await res.json()) as { ok: boolean; data?: typeof importResult };
    if (json.ok && json.data) setImportResult(json.data);
  };

  return (
    <div className="min-h-screen flex bg-[var(--mw-bg)]">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-[var(--mw-border)] bg-[var(--mw-surface)] flex flex-col transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-16 px-5 border-b border-[var(--mw-border)] flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <BrandMark variant="auto" size="sm" showWordmark />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-2 rounded-lg text-[var(--mw-ink-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {ADMIN_SECTIONS.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSection(id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "w-full min-h-[40px] px-3 rounded-[10px] flex items-center gap-2.5 text-[13.5px] font-medium transition-colors text-left",
                  active
                    ? "bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]"
                    : "text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)] hover:text-[var(--mw-ink)]"
                )}
              >
                <Icon className={cn("w-4 h-4 shrink-0", active && "text-[var(--mw-deep-gold)]")} />
                <span className="truncate">{label}</span>
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[var(--mw-border)] space-y-0.5">
            <Link
              href="/admin/analytics"
              className="w-full min-h-[40px] px-3 rounded-[10px] flex items-center gap-2.5 text-[13.5px] font-medium text-[var(--mw-deep-gold)] hover:bg-[var(--mw-gold-soft)]"
            >
              <BarChart3 className="w-4 h-4" />
              Analytics suite (10 views)
            </Link>
            <Link
              href="/courses"
              className="w-full min-h-[40px] px-3 rounded-[10px] flex items-center gap-2.5 text-[13px] text-[var(--mw-ink-muted)] hover:bg-[var(--mw-surface-muted)]"
            >
              <ArrowLeft className="w-4 h-4" />
              Preview as learner
            </Link>
          </div>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 px-4 sm:px-8 border-b border-[var(--mw-border)] bg-[var(--mw-bg)]/90 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden min-w-[40px] min-h-[40px] rounded-lg border border-[var(--mw-border)] flex items-center justify-center"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-[17px] font-semibold text-[var(--mw-ink)] capitalize">
              Admin · {ADMIN_SECTIONS.find((s) => s.id === section)?.label}
            </h1>
          </div>
          <span className="text-[12px] px-3 py-1 rounded-full border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] text-[var(--mw-ink)]">
            Zero fabricated stats
          </span>
        </header>

        <div className="p-5 sm:p-8 space-y-6 max-w-[1280px]">
          {section === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Database courses", value: String(courseCount) },
                  { label: "Active schools", value: String(initialSchools.length) },
                  {
                    label: "Configured providers",
                    value: `${diagnostics.filter((d) => d.configured).length}/${diagnostics.length}`,
                  },
                  { label: "Legal draft docs", value: String(legalCount) },
                ].map((stat) => (
                  <div key={stat.label} className="mw-surface rounded-[18px] p-5">
                    <p className="text-[12px] text-[var(--mw-ink-subtle)]">{stat.label}</p>
                    <p className="text-[28px] font-semibold tabular text-[var(--mw-ink)] mt-1">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <section className="mw-surface rounded-[22px] p-6 space-y-4">
                <h2 className="text-[17px] font-semibold text-[var(--mw-ink)]">
                  Integration Health Diagnostics (values never exposed)
                </h2>
                <div className="divide-y divide-[var(--mw-border)]">
                  {diagnostics.map((d) => (
                    <div
                      key={d.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">{d.label}</p>
                        <p className="text-[12.5px] text-[var(--mw-ink-muted)]">{d.setupHint}</p>
                      </div>
                      <span
                        className={cn(
                          "text-[11.5px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full shrink-0 self-start sm:self-center",
                          d.configured
                            ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                            : "bg-[var(--mw-warning-bg)] text-[var(--mw-warning)]"
                        )}
                      >
                        {d.mode}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {section === "catalogue" && (
            <CatalogueStudio
              initialSchools={initialSchools}
              initialCategories={initialCategories}
              initialCourses={initialCourses}
            />
          )}

          {section === "import" && (
            <section className="mw-surface rounded-[22px] p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
                  JSON Import Dry-Run Validator
                </h2>
                <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                  Honours the exact schema of <code>course.draft.json</code> and{" "}
                  <code>questions.private.json</code>. Empty media fields pass{" "}
                  <strong>draft</strong> validation and fail <strong>publish</strong> validation
                  with exact field paths.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "course_draft", label: "Course (Draft)" },
                    { id: "course_publish", label: "Course (Publish Gate)" },
                    { id: "question_bank", label: "Question Bank" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setImportKind(mode.id)}
                    className={cn(
                      "min-h-[38px] px-4 rounded-full text-[13px] font-medium border",
                      importKind === mode.id
                        ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                        : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
                    )}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <textarea
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                rows={14}
                aria-label="JSON payload to validate"
                className="w-full p-4 rounded-[14px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] font-mono text-[12.5px]"
              />

              <button
                type="button"
                onClick={runDryValidation}
                className="min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
              >
                Run dry validation
              </button>

              {importResult && (
                <div
                  role="status"
                  className={cn(
                    "p-4 rounded-[14px] border text-[13.5px] space-y-2",
                    importResult.ok
                      ? "bg-[var(--mw-success-bg)] border-[var(--mw-success)]/30"
                      : "bg-[var(--mw-danger-bg)] border-[var(--mw-danger)]/30"
                  )}
                >
                  <p className="font-semibold flex items-center gap-2">
                    {importResult.ok ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[var(--mw-success)]" /> Validation
                        passed
                      </>
                    ) : (
                      <>Validation blocked ({importResult.issues?.length ?? 0} issue(s))</>
                    )}
                  </p>
                  {importResult.issues && importResult.issues.length > 0 && (
                    <ul className="list-disc pl-5 space-y-1 font-mono text-[12px]">
                      {importResult.issues.map((i, idx) => (
                        <li key={idx}>
                          <strong>{i.path}:</strong> {i.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          )}

          {section === "staff" && (
            <section className="mw-surface rounded-[22px] p-6 space-y-4 overflow-x-auto">
              <h2 className="text-[18px] font-semibold text-[var(--mw-ink)]">
                Staff Role Capability Matrix (10 roles)
              </h2>
              <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                Permissions are verified strictly server-side from <code>public.staff_roles</code>{" "}
                — never from editable user metadata.
              </p>
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[var(--mw-border)] text-[var(--mw-ink-subtle)]">
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2">Capabilities</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mw-border)]/60">
                  {(Object.keys(ROLE_CAPABILITIES) as StaffRole[]).map((role) => (
                    <tr key={role}>
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap align-top">
                        {STAFF_ROLE_LABELS[role]}
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ROLE_CAPABILITIES[role].map((cap) => (
                            <span
                              key={cap}
                              className="font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]"
                            >
                              {cap}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {section === "assessments" && <AssessmentBankStudio courses={initialCourses} />}
          {section === "finance" && <CouponsStudio />}
          {section === "support" && <SupportQueueStudio />}
          {section === "cms" && <PublicPagesStudio />}
          {section === "notifications" && <NotificationManager />}

          {!["overview", "catalogue", "import", "staff", "cms", "notifications", "assessments", "finance", "support"].includes(section) && (
            <section className="mw-surface rounded-[22px] p-8 space-y-3">
              <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] capitalize">
                {ADMIN_SECTIONS.find((s) => s.id === section)?.label}
              </h2>
              <p className="text-[14.5px] text-[var(--mw-ink-muted)] max-w-2xl leading-relaxed">
                This module connects directly to the authoritative Supabase tables created in{" "}
                <code>supabase/migrations/20261220000001_initial_schema.sql</code> with strict RLS
                and role-based server checks. Connect your isolated development Supabase credentials
                and nominate the first <code>super_admin</code> by verified account ID to enable
                live mutations.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/admin/analytics"
                  className="min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium inline-flex items-center"
                >
                  Open analytics
                </Link>
                <Link
                  href="/terms#legal-information"
                  className="min-h-[42px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium inline-flex items-center"
                >
                  Review legal drafts ({legalCount})
                </Link>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
