"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronDown, Lock, PlayCircle, FileText, Volume2 } from "lucide-react";
import type { ModuleDTO } from "@/lib/data/catalogue-source";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

interface CurriculumAccordionProps {
  modules: readonly ModuleDTO[];
  hasAccess: boolean;
}

/**
 * Accessible curriculum accordion with Expand all / Collapse all controls.
 * Displays public curriculum metadata only — never exposes protected lesson URLs.
 */
export function CurriculumAccordion({ modules, hasAccess }: CurriculumAccordionProps) {
  const [expandedIds, setExpandedIds] = useState<string[]>(() =>
    modules.length > 0 ? [modules[0]!.id] : []
  );

  const allExpanded = modules.length > 0 && expandedIds.length === modules.length;

  const toggleModule = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setExpandedIds(allExpanded ? [] : modules.map((m) => m.id));
  };

  const totalLessons = modules.reduce(
    (sum, m) => sum + Math.max(m.lessons.length, m.submodules.length),
    0
  );

  if (modules.length === 0) {
    return (
      <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/60 px-6 py-8 text-[15px] text-[var(--mw-ink-muted)]">
        Curriculum modules and learning materials are currently being prepared and will appear here
        prior to enrolment opening.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[var(--mw-ink-subtle)]">
        <span className="tabular">
          {modules.length} {modules.length === 1 ? "module" : "modules"} · {totalLessons}{" "}
          {totalLessons === 1 ? "lesson" : "lessons"}
        </span>
        {modules.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            className="text-[13.5px] font-medium text-[var(--mw-ink)] hover:opacity-75 transition-opacity"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
        {modules.map((mod) => {
          const isOpen = expandedIds.includes(mod.id);
          const rows =
            mod.submodules.length > 0
              ? mod.submodules.map((sm) => ({
                  id: sm.id,
                  title: sm.title,
                  durationSeconds: sm.durationSeconds,
                  kind: sm.videoUrl ? "video" : sm.pdfUrl ? "reading" : "lesson",
                }))
              : mod.lessons.map((l) => ({
                  id: l.id,
                  title: l.title,
                  durationSeconds: l.durationSeconds,
                  kind: l.kind,
                }));
          const modDuration = rows.reduce((sum, r) => sum + (r.durationSeconds || 0), 0);

          return (
            <div key={mod.id}>
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                aria-expanded={isOpen}
                className="w-full py-5 flex items-center justify-between gap-4 text-left group"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="text-[12.5px] font-medium tabular text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] shrink-0">
                    {String(mod.position).padStart(2, "0")}
                  </span>
                  <span className="text-[17px] sm:text-[18px] font-medium tracking-[-0.02em] text-[var(--mw-ink)] group-hover:opacity-80 transition-opacity">
                    {mod.title}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-[13px] text-[var(--mw-ink-subtle)] tabular">
                  <span className="hidden sm:inline">
                    {rows.length} {rows.length === 1 ? "lesson" : "lessons"}
                    {modDuration > 0 ? ` · ${formatDuration(modDuration)}` : ""}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <ul className="pb-5 pl-8 sm:pl-9 space-y-2.5">
                      {rows.map((row) => {
                        const TypeIcon =
                          row.kind === "audio"
                            ? Volume2
                            : row.kind === "reading"
                              ? FileText
                              : PlayCircle;
                        return (
                          <li
                            key={row.id}
                            className="flex items-center justify-between gap-4 py-1 text-[14.5px] text-[var(--mw-ink-muted)]"
                          >
                            <span className="inline-flex items-center gap-2.5 min-w-0">
                              <TypeIcon
                                className={cn(
                                  "w-4 h-4 shrink-0",
                                  hasAccess
                                    ? "text-[var(--mw-gold)]"
                                    : "text-[var(--mw-ink-subtle)]"
                                )}
                                strokeWidth={1.7}
                                aria-hidden="true"
                              />
                              <span className="truncate">{row.title}</span>
                            </span>
                            <span className="inline-flex items-center gap-2.5 shrink-0 text-[12.5px] tabular text-[var(--mw-ink-subtle)]">
                              {row.durationSeconds > 0 && (
                                <span>{formatDuration(row.durationSeconds)}</span>
                              )}
                              {!hasAccess && (
                                <Lock
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.75}
                                  aria-label="Included with enrolment"
                                />
                              )}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
