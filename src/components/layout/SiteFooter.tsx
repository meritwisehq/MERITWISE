"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { useTheme, type ThemePreference } from "./ThemeProvider";
import { useCookieConsent } from "@/components/public/CookieConsentProvider";
import { cn } from "@/lib/utils";

const FOOTER_GROUPS = [
  {
    title: "Explore",
    links: [
      { label: "Courses", href: "/courses" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Certification", href: "/certification" },
      { label: "Verify certificate", href: "/verify" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "AXIOMIS TECHNOLOGIES", href: "https://axiomis.in", external: true },
      { label: "Contact us", href: "/help#contact" },
      { label: "Legal Centre", href: "/terms#legal-information" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Centre", href: "/help" },
      { label: "FAQs", href: "/help#faq" },
      { label: "Report fraud", href: "/help#report-fraud" },
      { label: "Grievance redressal", href: "/help#grievance" },
    ],
  },
] as const;

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export function SiteFooter() {
  const pathname = usePathname();
  const { preference, setPreference } = useTheme();
  const { openDialog } = useCookieConsent();

  // Hide global footer inside distraction-free lesson studio, active exams, admin, and concept prototypes
  if (
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/concepts/")
  ) {
    return null;
  }

  // Compact footer inside checkout
  if (pathname.startsWith("/checkout/")) {
    return (
      <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-bg)] no-print">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--mw-ink-subtle)]">
          <span>© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/terms" className="hover:text-[var(--mw-ink)]">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[var(--mw-ink)]">
              Privacy
            </Link>
            <Link href="/refund-policy" className="hover:text-[var(--mw-ink)]">
              Refund Policy
            </Link>
            <Link href="/help#contact" className="hover:text-[var(--mw-ink)]">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-bg)] no-print">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
          {/* Brand Column — logo & MERITWISE wordmark displayed strictly once */}
          <div className="md:col-span-4 space-y-5">
            <Link
              href="/"
              aria-label="MERITWISE — A Product of AXIOMIS TECHNOLOGIES"
              className="inline-flex items-start gap-3"
            >
              <BrandMark size="md" variant="auto" showWordmark={false} className="mt-0.5 shrink-0" />
              <span className="flex flex-col leading-none">
                <span className="text-[17px] font-semibold tracking-[0.2em] text-[var(--mw-ink)]">
                  MERITWISE
                </span>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
                  A PRODUCT OF AXIOMIS TECHNOLOGIES
                </span>
              </span>
            </Link>

            <div
              className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--mw-border)] bg-[var(--mw-bg-alt)]"
              role="group"
              aria-label="Theme preference"
            >
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPreference(opt.value)}
                  aria-pressed={preference === opt.value}
                  className={cn(
                    "px-3 min-h-[34px] rounded-full text-[12.5px] font-medium transition-colors",
                    preference === opt.value
                      ? "bg-[var(--mw-ink)] text-[var(--mw-bg)]"
                      : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop & Tablet: 3 clean navigation columns */}
          <div className="hidden md:grid md:col-span-8 md:grid-cols-3 gap-8">
            {FOOTER_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-[15px] font-medium text-[var(--mw-ink)] mb-4">
                  {group.title}
                </h2>
                <ul className="space-y-3">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      {"external" in l && l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[14.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                        >
                          {l.label}{" "}
                          <span aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens external site axiomis.in in a new tab)</span>
                        </a>
                      ) : (
                        <Link
                          href={l.href}
                          className="text-[14.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                        >
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          {/* Mobile: accessible expandable groups with visible rotating chevrons */}
          <div className="md:hidden divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {FOOTER_GROUPS.map((group) => (
              <details key={group.title} className="group py-3.5">
                <summary className="cursor-pointer list-none text-[15px] font-medium text-[var(--mw-ink)] flex items-center justify-between min-h-[38px]">
                  <span>{group.title}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <ul className="pt-2 pb-1 space-y-2">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      {"external" in l && l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block py-1.5 text-[14.5px] text-[var(--mw-ink-muted)]"
                        >
                          {l.label} <span aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens external site)</span>
                        </a>
                      ) : (
                        <Link
                          href={l.href}
                          className="block py-1.5 text-[14.5px] text-[var(--mw-ink-muted)]"
                        >
                          {l.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </div>

        {/* Single clean bottom row */}
        <div className="mt-10 pt-6 border-t border-[var(--mw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-[var(--mw-ink-subtle)]">
          <p>© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/terms" className="hover:text-[var(--mw-ink)] transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-[var(--mw-ink)] transition-colors">
              Privacy
            </Link>
            <Link href="/refund-policy" className="hover:text-[var(--mw-ink)] transition-colors">
              Refund Policy
            </Link>
            <button
              type="button"
              onClick={openDialog}
              className="hover:text-[var(--mw-ink)] transition-colors"
            >
              Cookies
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
