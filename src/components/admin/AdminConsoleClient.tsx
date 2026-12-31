"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileCheck2,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Settings,
  Shield,
  Users,
  Wallet,
  X,
  ArrowLeft,
} from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { CatalogueStudio } from "@/components/admin/CatalogueStudio";
import { AdminOperationsPanels } from "@/components/admin/AdminOperationsPanels";
import type { CategoryDTO, CourseDTO, SchoolDTO } from "@/lib/data/catalogue-source";
import { ROLE_CAPABILITIES, STAFF_ROLE_LABELS, type StaffRole } from "@/lib/constants";
import type { ProviderStatus } from "@/lib/env";
import { cn } from "@/lib/utils";

const ADMIN_SECTIONS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "catalogue", label: "Catalogue", icon: BookOpen },
  { id: "assessments", label: "Assessment studio", icon: ClipboardCheck },
  { id: "credentials", label: "Certificate studio", icon: FileCheck2 },
  { id: "finance", label: "Finance & ledger", icon: Wallet },
  { id: "people", label: "People", icon: Users },
  { id: "support", label: "Support inbox", icon: LifeBuoy },
  { id: "staff", label: "Staff & RBAC", icon: Shield },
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

          {!["overview", "catalogue", "staff"].includes(section) && (
            <AdminOperationsPanels
              section={
                section as
                  | "assessments"
                  | "credentials"
                  | "finance"
                  | "people"
                  | "support"
                  | "settings"
              }
              courses={initialCourses}
              diagnostics={diagnostics}
              legalCount={legalCount}
            />
          )}
        </div>
      </div>
    </div>
  );
}
