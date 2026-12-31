"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignatureLogo } from "@/components/brand/SignatureLogo";
import { useTheme, type ThemePreference } from "./ThemeProvider";
import { cn } from "@/lib/utils";

const FOOTER_GROUPS = [
  {
    title: "Explore",
    links: [
      { href: "/courses", label: "Courses" },
      { href: "/schools", label: "Academic schools" },
      { href: "/instructors", label: "Instructors" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/certification", label: "Certification" },
      { href: "/verify", label: "Verify a credential" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/for-employers", label: "For employers" },
      { href: "/updates", label: "Updates & changelog" },
      { href: "/trust", label: "Trust centre" },
      { href: "/security", label: "Security" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { href: "/help", label: "Help centre" },
      { href: "/faq", label: "FAQs" },
      { href: "/resources", label: "Resources" },
      { href: "/roadmaps", label: "Learning roadmaps" },
      { href: "/blog", label: "Blog & notes" },
      { href: "/report-fraud", label: "Report fraud" },
      { href: "/grievance", label: "Grievance redressal" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of use" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/refund-policy", label: "Refund policy" },
      { href: "/assessment-policy", label: "Assessment policy" },
      { href: "/copyright", label: "Copyright" },
      { href: "/accessibility", label: "Accessibility" },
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

  if (
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/concepts/")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-[var(--mw-border)] bg-[var(--mw-bg-alt)] no-print overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-16 sm:pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center">
              <SignatureLogo size="md" showWordmark />
            </Link>
            <p className="text-[15px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[300px]">
              Curated self-paced courses and verifiable certifications for learners across India.
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--mw-ink-subtle)]">
              A Product of{" "}
              <a
                href="https://axiomis.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--mw-ink)] hover:underline underline-offset-4 transition-colors"
              >
                Axiomis Technologies
              </a>
            </p>
            <div
              className="inline-flex items-center gap-0.5 p-1 rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface)]"
              role="group"
              aria-label="Theme preference"
            >
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPreference(opt.value)}
                  className={cn(
                    "px-3.5 py-1.5 min-h-[32px] rounded-full text-[12.5px] font-medium transition-all",
                    preference === opt.value
                      ? "bg-[var(--mw-ink)] text-[var(--mw-bg)] shadow-sm"
                      : "text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-10">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className="text-[13px] font-semibold text-[var(--mw-ink)] mb-4">
                  {group.title}
                </h2>
                <ul className="space-y-3">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-[14px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[var(--mw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[var(--mw-ink-subtle)]">
          <p>
            © {new Date().getFullYear()} MERITWISE · A Product of{" "}
            <a
              href="https://axiomis.in"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--mw-ink)] transition-colors"
            >
              AXIOMIS TECHNOLOGIES
            </a>{" "}
            · meritwise.in · India (INR)
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/cookie-policy" className="hover:text-[var(--mw-ink)] transition-colors">
              Cookies
            </Link>
            <Link href="/account-deletion" className="hover:text-[var(--mw-ink)] transition-colors">
              Account deletion
            </Link>
            <Link href="/legal" className="hover:text-[var(--mw-ink)] transition-colors">
              Legal centre
            </Link>
            <Link href="/sitemap.xml" className="hover:text-[var(--mw-ink)] transition-colors">
              Sitemap
            </Link>
          </div>
        </div>

        {/* Subtle oversized editorial brand signature */}
        <div
          className="mt-10 -mb-6 sm:-mb-10 select-none pointer-events-none text-center"
          aria-hidden="true"
        >
          <span className="block font-semibold uppercase tracking-[-0.04em] leading-[0.82] text-[clamp(3.6rem,15.5vw,14rem)] text-[var(--mw-ink)]/[0.045] dark:text-white/[0.04]">
            MERITWISE
          </span>
        </div>
      </div>
    </footer>
  );
}
