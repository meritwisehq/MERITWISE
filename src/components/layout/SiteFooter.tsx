"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/glass/BrandMark";

const FOOTER_GROUPS = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "Explore courses" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/pricing", label: "Certification fees" },
      { href: "/certification", label: "About credentials" },
      { href: "/sample-certificate", label: "Sample certificate" },
      { href: "/verify", label: "Verify a certificate" },
    ],
  },
  {
    title: "Resources",
    links: [
      { href: "/resources", label: "Resource library" },
      { href: "/roadmaps", label: "Learning roadmaps" },
      { href: "/glossary", label: "Glossary" },
      { href: "/help", label: "Help centre" },
      { href: "/faq", label: "FAQs" },
      { href: "/status", label: "Platform status" },
    ],
  },
  {
    title: "Trust & Safety",
    links: [
      { href: "/about", label: "About MERITWISE" },
      { href: "/trust", label: "Trust centre" },
      { href: "/security", label: "Security" },
      { href: "/report-fraud", label: "Report fraud" },
      { href: "/contact", label: "Contact & support" },
      { href: "/grievance", label: "Grievance redressal" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal", label: "Legal centre" },
      { href: "/terms", label: "Terms of use" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/refund-policy", label: "Refund policy" },
      { href: "/assessment-policy", label: "Assessment policy" },
      { href: "/accessibility", label: "Accessibility" },
    ],
  },
] as const;

export function SiteFooter() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/attempt/") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <footer className="mt-20 border-t border-[var(--mw-border)] bg-[var(--mw-bg-alt)]/70 pb-24 md:pb-12 no-print">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <BrandMark variant="auto" size="md" showWordmark />
            </Link>
            <p className="text-[14px] leading-relaxed text-[var(--mw-ink-muted)] max-w-xs">
              Learn freely. Earn your merit. Self-paced courses for learners in India with an
              optional verified assessment and permanent certificate ledger.
            </p>
            <p className="text-[12px] text-[var(--mw-ink-subtle)]">
              Locale: en-IN · Currency: INR · Time zone: Asia/Kolkata (IST)
            </p>
          </div>

          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--mw-ink)] mb-3.5">
                  {group.title}
                </h2>
                <ul className="space-y-2.5">
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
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

        <div className="mt-12 pt-6 border-t border-[var(--mw-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-[var(--mw-ink-subtle)]">
          <p>© {new Date().getFullYear()} MERITWISE (meritwise.in). All legal drafts awaiting final operator approval before commercial launch.</p>
          <div className="flex items-center gap-4">
            <Link href="/cookie-policy" className="hover:text-[var(--mw-ink)]">
              Cookies
            </Link>
            <Link href="/account-deletion" className="hover:text-[var(--mw-ink)]">
              Account deletion
            </Link>
            <Link href="/sitemap.xml" className="hover:text-[var(--mw-ink)]">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
