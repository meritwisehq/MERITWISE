import React from "react";
import Link from "next/link";
import { ArrowUpRight, AlertTriangle, HelpCircle, Mail, Scale } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";

export const metadata = {
  title: "Help Centre",
  description:
    "Browse FAQs, contact MERITWISE support, report fraud, or submit a formal grievance.",
  alternates: { canonical: "/help" },
};

const HELP_DESTINATIONS = [
  {
    href: "/faq",
    title: "FAQs",
    description:
      "Search quick answers on courses, payments, assessments, certificates, and verification.",
    icon: HelpCircle,
    cta: "Browse FAQs",
  },
  {
    href: "/contact",
    title: "Contact us",
    description:
      "Reach our support team for enrollment questions, account access, receipts, or general help.",
    icon: Mail,
    cta: "Send a message",
  },
  {
    href: "/report-fraud",
    title: "Report fraud",
    description:
      "Report suspicious payment requests, impersonation, or counterfeit certificates.",
    icon: AlertTriangle,
    cta: "Report an issue",
  },
  {
    href: "/grievance",
    title: "Grievance redressal",
    description:
      "File a formal grievance or copyright notice with reference-tracked acknowledgment.",
    icon: Scale,
    cta: "Submit grievance",
  },
] as const;

export default function HelpPage() {
  const help = getPublicPage("/help")!;

  return (
    <PublicPageLayout
      page={{ ...help, actions: [] }}
      eyebrow="Help Centre"
      hideSections
      afterLeadSlot={
        <div className="space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HELP_DESTINATIONS.map(({ href, title, description, icon: Icon, cta }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-[22px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-8 flex flex-col justify-between gap-6 transition-all duration-200 hover:border-[var(--mw-gold)]/55 hover:shadow-[0_18px_44px_-28px_rgba(17,16,14,0.16)]"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-full border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] flex items-center justify-center text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--mw-ink-subtle)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--mw-ink)]" />
                  </div>
                  <h2 className="font-editorial text-[28px] leading-[1.1] text-[var(--mw-ink)]">
                    {title}
                  </h2>
                  <p className="text-[14.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
                    {description}
                  </p>
                </div>
                <span className="text-[13.5px] font-medium text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] dark:group-hover:text-[var(--mw-champagne)] transition-colors">
                  {cta} →
                </span>
              </Link>
            ))}
          </div>

          <div className="border-t border-[var(--mw-border)] pt-6 text-[14px] text-[var(--mw-ink-muted)] flex flex-wrap items-center justify-between gap-4">
            <p>
              Direct email:{" "}
              <a
                href="mailto:support@meritwise.in"
                className="font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
              >
                support@meritwise.in
              </a>
            </p>
            <Link
              href="/verify"
              className="text-[var(--mw-ink)] font-medium underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
            >
              Verify a certificate
            </Link>
          </div>
        </div>
      }
    />
  );
}
