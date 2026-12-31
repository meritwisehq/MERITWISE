"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ExternalLink,
  FileCheck2,
  Globe,
  LifeBuoy,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import type { CourseDTO } from "@/lib/data/catalogue-source";
import type { ProviderStatus } from "@/lib/env";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

type OperationsSection =
  | "assessments"
  | "credentials"
  | "finance"
  | "people"
  | "cms"
  | "support"
  | "automations"
  | "settings";

const SCHEDULED_JOBS = [
  {
    name: "Pending payment reconciliation",
    endpoint: "/api/jobs/reconcile",
    cadence: "Every 15 min",
    status: "Ready (needs CRON_SECRET)",
  },
  {
    name: "Mail outbox dispatcher (strict 2-event)",
    endpoint: "/api/jobs/reconcile",
    cadence: "Every 5 min",
    status: "Local safe transport",
  },
  {
    name: "Expired assessment finalizer",
    endpoint: "/api/jobs/reconcile",
    cadence: "Every 10 min",
    status: "Awaiting live exam bank",
  },
  {
    name: "Analytics daily IST rollups",
    endpoint: "/admin/analytics",
    cadence: "Daily 00:30 IST",
    status: "Awaiting live Supabase traffic",
  },
] as const;

export function AdminOperationsPanels({
  section,
  courses,
  diagnostics,
  legalCount,
}: {
  section: OperationsSection;
  courses: CourseDTO[];
  diagnostics: readonly ProviderStatus[];
  legalCount: number;
}) {
  const [search, setSearch] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id ?? "");
  const [ticketFilter, setTicketFilter] = useState<"all" | "open" | "resolved">("all");
  const [flagMaintenance, setFlagMaintenance] = useState(false);
  const [flagPauseSales, setFlagPauseSales] = useState(false);
  const [flagsStatus, setFlagsStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");
  const [flagsError, setFlagsError] = useState<string | null>(null);

  // Live Support Inbox state
  const [tickets, setTickets] = useState<
    Array<{
      id: string;
      reference_code: string;
      category: string;
      subject: string;
      description: string;
      status: string;
      priority: string;
      requester_name: string | null;
      reply_contact: string | null;
      created_at: string;
    }>
  >([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  // Live People directory state
  const [learners, setLearners] = useState<
    Array<{
      id: string;
      displayName: string | null;
      certificateName: string | null;
      handle: string | null;
      college: string | null;
      city: string | null;
      state: string | null;
      passportPublic: boolean;
      createdAt: string;
      enrollmentsCount: number;
      credentialsCount: number;
      ordersCount: number;
    }>
  >([]);
  const [learnersLoading, setLearnersLoading] = useState(false);
  const [learnersError, setLearnersError] = useState<string | null>(null);

  // Live Certificate Registry state
  const [credSearch, setCredSearch] = useState("");
  const [credFilter, setCredFilter] = useState<"all" | "issued" | "revoked" | "superseded">("all");
  const [credentials, setCredentials] = useState<
    Array<{
      id: string;
      public_code: string;
      recipient_name: string;
      course_title: string;
      classification: string | null;
      status: string;
      issued_at: string | null;
      revoked_reason: string | null;
      created_at: string;
    }>
  >([]);
  const [credsLoading, setCredsLoading] = useState(false);
  const [credsError, setCredsError] = useState<string | null>(null);

  // Live Assessment Question Bank state
  const [questions, setQuestions] = useState<
    Array<{
      id: string;
      topic: string;
      difficulty: string;
      prompt: string;
      choices: Array<{ id: string; text: string }>;
      approved: boolean;
    }>
  >([]);
  const [qLoading, setQLoading] = useState(false);
  const [qError, setQError] = useState<string | null>(null);
  const [qSaving, setQSaving] = useState(false);
  const [qPrompt, setQPrompt] = useState("");
  const [qTopic, setQTopic] = useState("");
  const [qDifficulty, setQDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [qChoices, setQChoices] = useState(["", "", "", ""]);
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qExplanation, setQExplanation] = useState("");

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) ?? courses[0] ?? null;

  useEffect(() => {
    if (section !== "assessments") return;
    const versionId = selectedCourse?.publishedVersionId;
    if (!versionId) {
      setQuestions([]);
      setQLoading(false);
      return;
    }
    let active = true;
    setQLoading(true);
    setQError(null);
    fetch(`/api/admin/questions?courseVersionId=${encodeURIComponent(versionId)}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.ok && Array.isArray(json.data)) {
          setQuestions(json.data);
        } else {
          setQError(json?.error?.message ?? "Could not load questions.");
        }
        setQLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setQError("Network error while loading questions.");
        setQLoading(false);
      });
    return () => {
      active = false;
    };
  }, [section, selectedCourse?.publishedVersionId]);

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const versionId = selectedCourse?.publishedVersionId;
    if (!versionId) {
      setQError("Publish a course version first before adding exam questions.");
      return;
    }
    const ids = ["A", "B", "C", "D"];
    setQSaving(true);
    setQError(null);
    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseVersionId: versionId,
          topic: qTopic.trim() || "General",
          difficulty: qDifficulty,
          prompt: qPrompt.trim(),
          choices: qChoices.map((text, idx) => ({ id: ids[idx]!, text: text.trim() })),
          correctId: ids[qCorrectIdx]!,
          explanation: qExplanation.trim(),
          approved: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setQError(json?.error?.message ?? "Failed to save question.");
        setQSaving(false);
        return;
      }
      setQuestions((prev) => [json.data, ...prev]);
      setQPrompt("");
      setQChoices(["", "", "", ""]);
      setQCorrectIdx(0);
      setQExplanation("");
      setQSaving(false);
    } catch {
      setQError("Network error while saving question.");
      setQSaving(false);
    }
  };

  const deleteQuestion = async (id: string) => {
    try {
      const res = await fetch("/api/admin/questions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setQError(json?.error?.message ?? "Failed to delete question.");
        return;
      }
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch {
      setQError("Network error while deleting question.");
    }
  };

  useEffect(() => {
    if (section !== "credentials") return;
    let active = true;
    setCredsLoading(true);
    setCredsError(null);
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (credFilter !== "all") params.set("status", credFilter);
      if (credSearch.trim()) params.set("q", credSearch.trim());
      const qs = params.toString() ? `?${params.toString()}` : "";
      fetch(`/api/admin/credentials${qs}`)
        .then((res) => res.json())
        .then((json) => {
          if (!active) return;
          if (json?.ok && Array.isArray(json.data?.credentials)) {
            setCredentials(json.data.credentials);
          } else {
            setCredsError(json?.error?.message ?? "Failed to load credentials.");
          }
          setCredsLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setCredsError("Network error while loading credentials.");
          setCredsLoading(false);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [section, credFilter, credSearch]);

  const updateCredentialStatus = async (id: string, status: "issued" | "revoked") => {
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          revokedReason: status === "revoked" ? "Revoked via Admin Certificate Registry" : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setCredsError(json?.error?.message ?? "Could not update credential status.");
        return;
      }
      setCredentials((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, status: json.data.credential.status, revoked_reason: json.data.credential.revoked_reason }
            : c
        )
      );
    } catch {
      setCredsError("Network error while updating credential.");
    }
  };

  useEffect(() => {
    if (section !== "support") return;
    let active = true;
    setTicketsLoading(true);
    setTicketsError(null);
    const qs = ticketFilter === "all" ? "" : `?status=${ticketFilter}`;
    fetch(`/api/admin/support${qs}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.ok && Array.isArray(json.data?.tickets)) {
          setTickets(json.data.tickets);
        } else {
          setTicketsError(json?.error?.message ?? "Failed to load tickets.");
        }
        setTicketsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setTicketsError("Network error while loading tickets.");
        setTicketsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [section, ticketFilter]);

  const updateTicketStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setTicketsError(json?.error?.message ?? "Failed to update ticket status.");
        return;
      }
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    } catch {
      setTicketsError("Network error while updating ticket.");
    }
  };

  useEffect(() => {
    if (section !== "people") return;
    let active = true;
    setLearnersLoading(true);
    setLearnersError(null);
    const timer = setTimeout(() => {
      const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
      fetch(`/api/admin/people${qs}`)
        .then((res) => res.json())
        .then((json) => {
          if (!active) return;
          if (json?.ok && Array.isArray(json.data?.learners)) {
            setLearners(json.data.learners);
          } else {
            setLearnersError(json?.error?.message ?? "Failed to load learner directory.");
          }
          setLearnersLoading(false);
        })
        .catch(() => {
          if (!active) return;
          setLearnersError("Network error while loading learners.");
          setLearnersLoading(false);
        });
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [section, search]);

  useEffect(() => {
    if (section !== "settings") return;
    let active = true;
    setFlagsStatus("loading");
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json?.ok && json.data) {
          setFlagPauseSales(Boolean(json.data.pauseNewSales));
          setFlagMaintenance(Boolean(json.data.maintenanceMode));
          setFlagsStatus("idle");
        } else {
          setFlagsStatus("error");
          setFlagsError(json?.error?.message ?? "Unable to load saved settings.");
        }
      })
      .catch(() => {
        if (!active) return;
        setFlagsStatus("error");
        setFlagsError("Unable to load saved settings.");
      });
    return () => {
      active = false;
    };
  }, [section]);

  const updateFlag = async (patch: { pauseNewSales?: boolean; maintenanceMode?: boolean }) => {
    setFlagsStatus("saving");
    setFlagsError(null);
    if (typeof patch.pauseNewSales === "boolean") setFlagPauseSales(patch.pauseNewSales);
    if (typeof patch.maintenanceMode === "boolean") setFlagMaintenance(patch.maintenanceMode);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setFlagsStatus("error");
        setFlagsError(json?.error?.message ?? "Could not save setting.");
        return;
      }
      setFlagPauseSales(Boolean(json.data.pauseNewSales));
      setFlagMaintenance(Boolean(json.data.maintenanceMode));
      setFlagsStatus("saved");
    } catch {
      setFlagsStatus("error");
      setFlagsError("Network error while saving setting.");
    }
  };

  if (section === "assessments") {
    return (
      <section className="space-y-5">
        <div className="mw-surface rounded-[22px] p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[var(--mw-gold)]" />
                Assessment Studio
              </h2>
              <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
                Review question banks, pass thresholds, timers, and reassessment cooldowns per
                course. Answer keys remain strictly isolated in <code>mw_private.question_keys</code>.
              </p>
            </div>
            <span className="text-[12px] px-3 py-1 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]">
              25 Q · 30 min · 70% pass default
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {courses.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCourseId(c.id)}
                className={cn(
                  "text-left p-4 rounded-[16px] border transition-colors",
                  selectedCourse?.id === c.id
                    ? "border-[var(--mw-gold)] bg-[var(--mw-surface-muted)]"
                    : "border-[var(--mw-border)] bg-[var(--mw-surface)] hover:border-[var(--mw-border-strong)]"
                )}
              >
                <p className="text-[14.5px] font-medium text-[var(--mw-ink)] line-clamp-1">
                  {c.title}
                </p>
                <p className="text-[12.5px] text-[var(--mw-ink-muted)] mt-1 tabular">
                  Pass {c.minPassPercent ?? c.assessment?.passPercent ?? 70}% ·{" "}
                  {c.assessment?.questions ?? 25} Q · {c.assessment?.durationMinutes ?? 30} min
                </p>
              </button>
            ))}
          </div>

          {selectedCourse && (
            <div className="border-t border-[var(--mw-border)] pt-5 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[15px] font-semibold text-[var(--mw-ink)]">
                    {selectedCourse.title}
                  </p>
                  <p className="text-[13px] text-[var(--mw-ink-muted)]">
                    {questions.length} / 25 questions loaded · Cooldown:{" "}
                    {selectedCourse.assessment?.cooldownMinutes ?? 30} min · Unlimited attempts ·
                    70% pass default
                  </p>
                </div>
                <Link
                  href={`/assessments/${selectedCourse.slug}/instructions`}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
                >
                  Preview instructions <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {qError && (
                <div className="rounded-[14px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] p-4 text-[13.5px] text-[var(--mw-danger)]">
                  {qError}
                </div>
              )}

              {!selectedCourse.publishedVersionId ? (
                <div className="rounded-[16px] border border-[var(--mw-border)] p-5 text-[14px] text-[var(--mw-ink-muted)]">
                  This course does not have a published version snapshot yet. Publish a version
                  from Catalogue to start adding MCQ exam questions.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={addQuestion}
                    className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg)] p-5 space-y-4"
                  >
                    <p className="text-[14.5px] font-semibold text-[var(--mw-ink)]">
                      Add MCQ Question (4 options, 1 correct)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={qTopic}
                        onChange={(e) => setQTopic(e.target.value)}
                        placeholder="Topic (e.g. Unit economics)"
                        required
                        className="h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
                      />
                      <select
                        value={qDifficulty}
                        onChange={(e) =>
                          setQDifficulty(e.target.value as "beginner" | "intermediate" | "advanced")
                        }
                        className="h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                    <textarea
                      value={qPrompt}
                      onChange={(e) => setQPrompt(e.target.value)}
                      placeholder="Enter the question prompt (min 8 characters)…"
                      required
                      minLength={8}
                      rows={2}
                      className="w-full p-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {["A", "B", "C", "D"].map((letter, idx) => (
                        <label
                          key={letter}
                          className={cn(
                            "flex items-center gap-2 p-2.5 rounded-[10px] border bg-[var(--mw-surface)]",
                            qCorrectIdx === idx
                              ? "border-[var(--mw-gold)]"
                              : "border-[var(--mw-border-strong)]"
                          )}
                        >
                          <input
                            type="radio"
                            name="correct-choice"
                            checked={qCorrectIdx === idx}
                            onChange={() => setQCorrectIdx(idx)}
                            aria-label={`Mark option ${letter} as correct`}
                            className="accent-[var(--mw-gold)] shrink-0"
                          />
                          <span className="font-mono text-[12px] text-[var(--mw-ink-subtle)]">
                            {letter}
                          </span>
                          <input
                            value={qChoices[idx] ?? ""}
                            onChange={(e) =>
                              setQChoices((prev) =>
                                prev.map((v, i) => (i === idx ? e.target.value : v))
                              )
                            }
                            placeholder={`Option ${letter}`}
                            required
                            className="w-full bg-transparent text-[13.5px] focus:outline-none"
                          />
                        </label>
                      ))}
                    </div>
                    <input
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      placeholder="Optional private explanation (stored in mw_private.question_keys)"
                      className="w-full h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[13.5px]"
                    />
                    <button
                      type="submit"
                      disabled={qSaving}
                      className="min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium disabled:opacity-50"
                    >
                      {qSaving ? "Saving…" : "Save question"}
                    </button>
                  </form>

                  {qLoading ? (
                    <p className="text-[13.5px] text-[var(--mw-ink-muted)]">Loading questions…</p>
                  ) : questions.length === 0 ? (
                    <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                      No MCQ questions added yet for this course version.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
                      {questions.map((q, idx) => (
                        <div key={q.id} className="py-3.5 flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="text-[12px] text-[var(--mw-ink-subtle)]">
                              Q{idx + 1} · {q.topic} · <span className="capitalize">{q.difficulty}</span>
                              {q.approved && (
                                <span className="ml-2 text-[var(--mw-success)]">Approved</span>
                              )}
                            </p>
                            <p className="text-[14px] font-medium text-[var(--mw-ink)]">{q.prompt}</p>
                            <p className="text-[12.5px] text-[var(--mw-ink-muted)]">
                              {Array.isArray(q.choices)
                                ? q.choices.map((c) => `${c.id}: ${c.text}`).join(" · ")
                                : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteQuestion(q.id)}
                            className="text-[12.5px] text-[var(--mw-danger)] hover:underline shrink-0"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section === "credentials") {
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[var(--mw-gold)]" />
              Certificate Studio &amp; Registry
            </h2>
            <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
              Manage A4 landscape (297 × 210 mm) ivory editorial templates, watermark opacity,
              authorized signatures, issuance lineage, and revocation audit logs.
            </p>
          </div>
          <div className="flex gap-2">
            <a
              href="/sample-certificate"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
            >
              Preview sample PDF <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              href="/verify"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
            >
              Verification portal
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-[16px] border border-[var(--mw-border)] space-y-1">
            <p className="text-[12px] uppercase tracking-wider text-[var(--mw-ink-subtle)]">Format</p>
            <p className="text-[15px] font-medium text-[var(--mw-ink)]">A4 Landscape Vector PDF</p>
            <p className="text-[12.5px] text-[var(--mw-ink-muted)]">Selectable text + scannable QR</p>
          </div>
          <div className="p-4 rounded-[16px] border border-[var(--mw-border)] space-y-1">
            <p className="text-[12px] uppercase tracking-wider text-[var(--mw-ink-subtle)]">Sample safety</p>
            <p className="text-[15px] font-medium text-[var(--mw-ink)]">SAMPLE — NOT ISSUED</p>
            <p className="text-[12.5px] text-[var(--mw-ink-muted)]">No valid QR on preview artifacts</p>
          </div>
          <div className="p-4 rounded-[16px] border border-[var(--mw-border)] space-y-1">
            <p className="text-[12px] uppercase tracking-wider text-[var(--mw-ink-subtle)]">Reissue rule</p>
            <p className="text-[15px] font-medium text-[var(--mw-ink)]">Zero repeat unlock email</p>
            <p className="text-[12.5px] text-[var(--mw-ink-muted)]">Old code marked Superseded</p>
          </div>
        </div>

        <div className="border-t border-[var(--mw-border)] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={credSearch}
                onChange={(e) => setCredSearch(e.target.value)}
                placeholder="Search credential ID, learner, or course…"
                className="w-full min-h-[40px] pl-10 pr-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "issued", "revoked", "superseded"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCredFilter(s)}
                  className={cn(
                    "min-h-[34px] px-3 rounded-full text-[12px] font-medium capitalize border",
                    credFilter === s
                      ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                      : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {credsError && (
            <div className="rounded-[14px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] p-4 text-[13.5px] text-[var(--mw-danger)]">
              {credsError}
            </div>
          )}

          {credsLoading ? (
            <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
              Loading credential registry…
            </div>
          ) : credentials.length === 0 ? (
            <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
              No {credFilter === "all" ? "" : `${credFilter} `}credentials found in{" "}
              <code>public.credentials</code> yet. Issued certificates appear here automatically
              after learners pass their final MCQ assessment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13.5px] border-collapse">
                <thead>
                  <tr className="border-b border-[var(--mw-border)] text-[var(--mw-ink-subtle)]">
                    <th className="py-2.5 pr-4">Code</th>
                    <th className="py-2.5 pr-4">Recipient</th>
                    <th className="py-2.5 pr-4">Course</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--mw-border)]">
                  {credentials.map((c) => (
                    <tr key={c.id}>
                      <td className="py-3 pr-4 font-mono text-[12px] text-[var(--mw-ink)]">
                        {c.public_code}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[var(--mw-ink)]">
                        {c.recipient_name}
                      </td>
                      <td className="py-3 pr-4 text-[var(--mw-ink-muted)]">{c.course_title}</td>
                      <td className="py-3 pr-4 capitalize">
                        <span
                          className={cn(
                            "text-[11.5px] font-medium px-2.5 py-0.5 rounded-full",
                            c.status === "issued"
                              ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                              : c.status === "revoked"
                              ? "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]"
                              : "bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]"
                          )}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-2 whitespace-nowrap">
                        <Link
                          href={`/verify/${encodeURIComponent(c.public_code)}`}
                          className="text-[12.5px] underline text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                        >
                          Verify
                        </Link>
                        {c.status === "issued" && (
                          <button
                            type="button"
                            onClick={() => updateCredentialStatus(c.id, "revoked")}
                            className="text-[12.5px] font-medium text-[var(--mw-danger)] hover:underline"
                          >
                            Revoke
                          </button>
                        )}
                        {c.status === "revoked" && (
                          <button
                            type="button"
                            onClick={() => updateCredentialStatus(c.id, "issued")}
                            className="text-[12.5px] font-medium text-[var(--mw-success)] hover:underline"
                          >
                            Restore
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section === "finance") {
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
              <Wallet className="w-5 h-5 text-[var(--mw-gold)]" />
              Finance &amp; Ledger
            </h2>
            <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
              Authoritative INR/paise ledger for paid course orders, Razorpay webhooks, refunds,
              settlements, and coupons. Financial records are append-only.
            </p>
          </div>
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
          >
            Finance analytics
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--mw-border)] text-[var(--mw-ink-subtle)]">
                <th className="py-2.5 pr-4">Course</th>
                <th className="py-2.5 pr-4">Selling price</th>
                <th className="py-2.5 pr-4">Original price</th>
                <th className="py-2.5">Coupon eligible</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--mw-border)]">
              {courses.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-medium text-[var(--mw-ink)]">{c.title}</td>
                  <td className="py-3 pr-4 tabular">
                    {c.sellingPricePaise !== null ? formatINR(c.sellingPricePaise) : "Unconfigured"}
                  </td>
                  <td className="py-3 pr-4 tabular text-[var(--mw-ink-muted)]">
                    {c.originalPricePaise !== null ? formatINR(c.originalPricePaise) : "—"}
                  </td>
                  <td className="py-3 text-[var(--mw-ink-muted)]">
                    {c.couponEligible ? "Yes" : "No"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }

  if (section === "people") {
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--mw-gold)]" />
            People &amp; Learner Records
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
            Live directory from <code>public.profiles</code> with enrollment, order, and credential
            counts. Search by ID, name, or handle.
          </p>
        </div>
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--mw-ink-subtle)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search learner ID, name, or handle…"
            className="w-full min-h-[42px] pl-10 pr-4 rounded-[12px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[14px]"
          />
        </div>

        {learnersError && (
          <div className="rounded-[14px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] p-4 text-[13.5px] text-[var(--mw-danger)]">
            {learnersError}
          </div>
        )}

        {learnersLoading ? (
          <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
            Loading learner records…
          </div>
        ) : learners.length === 0 ? (
          <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
            {search.trim()
              ? `No learners matched "${search.trim()}".`
              : "No learner profiles recorded yet."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px] border-collapse">
              <thead>
                <tr className="border-b border-[var(--mw-border)] text-[var(--mw-ink-subtle)]">
                  <th className="py-2.5 pr-4">Learner</th>
                  <th className="py-2.5 pr-4">Handle</th>
                  <th className="py-2.5 pr-4">Location / College</th>
                  <th className="py-2.5 pr-4">Enrollments</th>
                  <th className="py-2.5 pr-4">Paid Orders</th>
                  <th className="py-2.5">Certificates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--mw-border)]">
                {learners.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[var(--mw-ink)]">
                        {l.displayName ?? l.certificateName ?? "Unnamed learner"}
                      </p>
                      <p className="font-mono text-[11.5px] text-[var(--mw-ink-subtle)]">{l.id}</p>
                    </td>
                    <td className="py-3 pr-4 text-[var(--mw-ink-muted)]">
                      {l.handle ? `@${l.handle}` : "—"}
                    </td>
                    <td className="py-3 pr-4 text-[var(--mw-ink-muted)]">
                      {[l.college, l.city, l.state].filter(Boolean).join(" · ") || "—"}
                    </td>
                    <td className="py-3 pr-4 tabular">{l.enrollmentsCount}</td>
                    <td className="py-3 pr-4 tabular">{l.ordersCount}</td>
                    <td className="py-3 tabular">{l.credentialsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  if (section === "cms") {
    const pages = [
      { label: "Home", href: "/" },
      { label: "Schools", href: "/schools" },
      { label: "Courses", href: "/courses" },
      { label: "Blog & Notes", href: "/blog" },
      { label: "Roadmaps", href: "/roadmaps" },
      { label: "Resources", href: "/resources" },
      { label: "Help Centre (38 Q&As)", href: "/help" },
      { label: `Legal Centre (${legalCount} drafts)`, href: "/legal" },
      { label: "Sitemap XML", href: "/sitemap.xml" },
      { label: "Robots TXT", href: "/robots.txt" },
    ];
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
            <Globe className="w-5 h-5 text-[var(--mw-gold)]" />
            CMS &amp; SEO Surface
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
            Inspect canonical public routes, help articles, discovery hubs, and legal policy drafts.
            Only reviewed content is exposed to search engines.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {pages.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="p-4 rounded-[14px] border border-[var(--mw-border)] hover:border-[var(--mw-border-strong)] flex items-center justify-between gap-2 text-[14px] font-medium text-[var(--mw-ink)]"
            >
              <span>{p.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--mw-ink-subtle)]" />
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (section === "support") {
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-[var(--mw-gold)]" />
              Support &amp; Grievance Inbox
            </h2>
            <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
              Live queue from <code>public.support_tickets</code> (48-hour acknowledgement / 1-month
              redress targets).
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["all", "open", "resolved"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTicketFilter(t)}
                className={cn(
                  "min-h-[36px] px-3.5 rounded-full text-[12.5px] font-medium capitalize border",
                  ticketFilter === t
                    ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] border-transparent"
                    : "border-[var(--mw-border-strong)] text-[var(--mw-ink-muted)]"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {ticketsError && (
          <div className="rounded-[14px] border border-[var(--mw-danger)]/30 bg-[var(--mw-danger-bg)] p-4 text-[13.5px] text-[var(--mw-danger)]">
            {ticketsError}
          </div>
        )}

        {ticketsLoading ? (
          <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
            Loading support tickets…
          </div>
        ) : tickets.length === 0 ? (
          <div className="rounded-[16px] border border-[var(--mw-border)] p-6 text-[14px] text-[var(--mw-ink-muted)]">
            No {ticketFilter === "all" ? "" : `${ticketFilter} `}tickets in queue. Incoming
            requests submitted via <code>/support</code> and <code>/help</code> appear here
            automatically.
          </div>
        ) : (
          <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {tickets.map((t) => (
              <article key={t.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2 text-[12px]">
                    <span className="font-mono text-[var(--mw-ink-subtle)]">{t.reference_code}</span>
                    <span className="capitalize px-2 py-0.5 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]">
                      {t.category}
                    </span>
                    <span className="text-[var(--mw-ink-subtle)]">
                      {new Intl.DateTimeFormat("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(t.created_at))}
                    </span>
                  </div>
                  <p className="text-[15px] font-medium text-[var(--mw-ink)]">{t.subject}</p>
                  <p className="text-[13.5px] text-[var(--mw-ink-muted)] whitespace-pre-line">
                    {t.description}
                  </p>
                  {(t.requester_name || t.reply_contact) && (
                    <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                      {[t.requester_name, t.reply_contact].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
                <select
                  aria-label={`Status for ${t.reference_code}`}
                  value={t.status}
                  onChange={(e) => updateTicketStatus(t.id, e.target.value)}
                  className="h-[38px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13px] capitalize shrink-0"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In progress</option>
                  <option value="waiting">Waiting</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </article>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (section === "automations") {
    return (
      <section className="mw-surface rounded-[22px] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[var(--mw-gold)]" />
            Scheduled Jobs &amp; Automations
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
            Protected background workers with atomic claims and idempotency. Strictly zero
            additional email triggers beyond <code>payment_captured</code> and{" "}
            <code>certificate_issued</code>.
          </p>
        </div>
        <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {SCHEDULED_JOBS.map((job) => (
            <div
              key={job.name}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13.5px]"
            >
              <div>
                <p className="font-medium text-[var(--mw-ink)]">{job.name}</p>
                <p className="font-mono text-[12px] text-[var(--mw-ink-subtle)]">
                  {job.endpoint} · {job.cadence}
                </p>
              </div>
              <span className="text-[12px] px-3 py-1 rounded-full bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)] self-start sm:self-center">
                {job.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // settings
  return (
    <section className="mw-surface rounded-[22px] p-6 space-y-6">
      <div className="space-y-1 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[var(--mw-ink)] flex items-center gap-2">
            <Settings className="w-5 h-5 text-[var(--mw-gold)]" />
            Platform Settings &amp; Safeguards
          </h2>
          <p className="text-[13.5px] text-[var(--mw-ink-muted)] max-w-2xl">
            Persisted in Supabase (<code>public.site_settings</code>). Changes take effect
            immediately across checkout and the global header. Secrets are never displayed in the
            browser.
          </p>
        </div>
        {flagsStatus !== "idle" && (
          <span
            role="status"
            className={cn(
              "text-[12px] font-medium px-3 py-1 rounded-full shrink-0",
              flagsStatus === "saved"
                ? "bg-[var(--mw-success-bg)] text-[var(--mw-success)]"
                : flagsStatus === "error"
                ? "bg-[var(--mw-danger-bg)] text-[var(--mw-danger)]"
                : "bg-[var(--mw-surface-muted)] text-[var(--mw-ink-muted)]"
            )}
          >
            {flagsStatus === "loading" && "Loading…"}
            {flagsStatus === "saving" && "Saving…"}
            {flagsStatus === "saved" && "Saved to Supabase"}
            {flagsStatus === "error" && (flagsError ?? "Error")}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="p-4 rounded-[16px] border border-[var(--mw-border)] flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">Pause new course sales</p>
            <p className="text-[12.5px] text-[var(--mw-ink-muted)] mt-0.5">
              Blocks new checkout orders server-side. Captured orders, webhooks, reconciliation, and
              earned credentials continue running.
            </p>
          </div>
          <input
            type="checkbox"
            checked={flagPauseSales}
            disabled={flagsStatus === "loading" || flagsStatus === "saving"}
            onChange={(e) => updateFlag({ pauseNewSales: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--mw-gold)]"
          />
        </label>

        <label className="p-4 rounded-[16px] border border-[var(--mw-border)] flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">Maintenance banner</p>
            <p className="text-[12.5px] text-[var(--mw-ink-muted)] mt-0.5">
              Displays a live notice bar across the top of the website for all visitors.
            </p>
          </div>
          <input
            type="checkbox"
            checked={flagMaintenance}
            disabled={flagsStatus === "loading" || flagsStatus === "saving"}
            onChange={(e) => updateFlag({ maintenanceMode: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[var(--mw-gold)]"
          />
        </label>
      </div>

      <div className="border-t border-[var(--mw-border)] pt-5 space-y-2">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-[var(--mw-ink-subtle)] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)]" /> Integration Health Summary
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
          {diagnostics.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-2 py-1.5">
              <span className="text-[var(--mw-ink)]">{d.label}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11.5px] font-medium",
                  d.configured ? "text-[var(--mw-success)]" : "text-[var(--mw-warning)]"
                )}
              >
                {d.configured && <CheckCircle2 className="w-3.5 h-3.5" />}
                {d.mode}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
