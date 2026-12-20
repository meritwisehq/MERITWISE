"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/glass/BrandMark";
import { useTheme, type ThemePreference } from "./ThemeProvider";
import { useCookieConsent } from "@/components/public/CookieConsentProvider";
import { cn } from "@/lib/utils";

const FOOTER_GROUPS = [
  {
    title: "Explore",
    links: [
      { label: "Courses", href: "/courses" },
      { label: "Learning roadmaps", href: "/roadmaps" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Course pricing", href: "/pricing" },
      { label: "Certification", href: "/certification" },
      { label: "Verify a certificate", href: "/verify" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About MERITWISE", href: "/about" },
      { label: "AXIOMIS TECHNOLOGIES", href: "https://axiomis.in", external: true },
      { label: "Trust Centre", href: "/trust" },
      { label: "Security", href: "/security" },
      { label: "Service status", href: "/status" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Centre", href: "/help" },
      { label: "Frequently asked questions", href: "/faq" },
      { label: "Report fraud", href: "/report-fraud" },
      { label: "Grievance redressal", href: "/grievance" },
      { label: "Accessibility", href: "/accessibility" },
      { label: "Account deletion", href: "/account-deletion" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Legal Centre", href: "/legal" },
      { label: "Terms of use", href: "/terms" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Refunds and cancellations", href: "/refund-policy" },
      { label: "Payments", href: "/payment-policy" },
      { label: "Digital delivery", href: "/shipping-delivery" },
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

  // Hide global footer in distraction-free lesson studio, active exams, admin, and concept prototypes
  if (
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/concepts/")
  ) {
    return null;
  }

  // Compact support & legal footer inside checkout
  if (pathname.startsWith("/checkout/")) {
    return (
      <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-bg)] no-print">
        <div className="mx-auto max-w-[1220px] px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-[12.5px] text-[var(--mw-ink-subtle)]">
          <span>© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/refund-policy" className="hover:text-[var(--mw-ink)]">
              Refunds
            </Link>
            <Link href="/terms" className="hover:text-[var(--mw-ink)]">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[var(--mw-ink)]">
              Contact us
            </Link>
            <Link href="/grievance" className="hover:text-[var(--mw-ink)]">
              Grievance redressal
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-bg)] no-print">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-16 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              aria-label="MERITWISE — A Product of AXIOMIS TECHNOLOGIES"
              className="inline-flex items-start gap-3 group"
            >
              <BrandMark size="md" variant="auto" className="mt-0.5 shrink-0" />
              <span className="flex flex-col leading-none">
                <span className="text-[18px] font-semibold tracking-[0.22em] text-[var(--mw-ink)]">
                  MERITWISE<span className="text-[var(--mw-gold)]">.</span>
                </span>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--mw-ink-subtle)]">
                  A PRODUCT OF AXIOMIS TECHNOLOGIES
                </span>
              </span>
            </Link>

            <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[320px]">
              MERITWISE is a product of AXIOMIS TECHNOLOGIES.
            </p>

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

          {/* Desktop & Tablet 4 balanced columns */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4 gap-8">
            {FOOTER_GROUPS.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="text-[13px] font-semibold text-[var(--mw-ink)] mb-4">
                  {group.title}
                </h2>
                <ul className="space-y-2.5">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      {"external" in l && l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                        >
                          {l.label}{" "}
                          <span aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens external site axiomis.in in a new tab)</span>
                        </a>
                      ) : (
                        <Link
                          href={l.href}
                          className="text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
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

          {/* Mobile native disclosures */}
          <div className="sm:hidden divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {FOOTER_GROUPS.map((group) => (
              <details key={group.title} className="py-3.5">
                <summary className="cursor-pointer text-[14px] font-semibold text-[var(--mw-ink)] flex items-center justify-between min-h-[36px]">
                  {group.title}
                </summary>
                <ul className="pt-2 pb-1 space-y-2">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      {"external" in l && l.external ? (
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block py-1.5 text-[14px] text-[var(--mw-ink-muted)]"
                        >
                          {l.label} <span aria-hidden="true">↗</span>
                          <span className="sr-only"> (opens external site)</span>
                        </a>
                      ) : (
                        <Link
                          href={l.href}
                          className="block py-1.5 text-[14px] text-[var(--mw-ink-muted)]"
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

        {/* Always-accessible customer-care & redressal strip (no fabricated phone/email/GST) */}
        <div className="mt-12 pt-5 border-t border-[var(--mw-border)] flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--mw-ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/contact" className="font-medium text-[var(--mw-ink)] hover:underline underline-offset-4">
              Contact us
            </Link>
            <Link href="/report-fraud" className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
              Report fraud
            </Link>
            <Link href="/grievance" className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
              Grievance redressal
            </Link>
            <Link href="/legal-information" className="hover:text-[var(--mw-ink)] hover:underline underline-offset-4">
              Legal Information
            </Link>
          </div>
          <a
            href="https://axiomis.in"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--mw-ink-subtle)] hover:text-[var(--mw-ink)]"
          >
            Operated by AXIOMIS TECHNOLOGIES <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Final utility row */}
        <div className="mt-6 pt-5 border-t border-[var(--mw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-[var(--mw-ink-subtle)]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <span>India · INR</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/cookie-policy" className="hover:text-[var(--mw-ink)] transition-colors">
              Cookie policy
            </Link>
            <button
              type="button"
              onClick={openDialog}
              className="hover:text-[var(--mw-ink)] transition-colors underline underline-offset-4"
            >
              Cookie preferences
            </button>
            <Link href="/assessment-policy" className="hover:text-[var(--mw-ink)] transition-colors">
              Assessment policy
            </Link>
            <Link href="/certification-policy" className="hover:text-[var(--mw-ink)] transition-colors">
              Certification policy
            </Link>
            <Link href="/sitemap" className="hover:text-[var(--mw-ink)] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
