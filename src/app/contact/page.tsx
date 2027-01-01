import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, Globe, Mail } from "lucide-react";
import { CaseFormClient } from "@/components/public/CaseFormClient";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { getCurrentUser } from "@/lib/supabase/server";
import { BRAND, OPERATOR_ORIGIN, PRODUCTION_ORIGIN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Meritwise – Learner Support & Inquiries",
  description:
    "Contact Meritwise for course enquiries, enrolment assistance, payments, technical support, certification and institutional partnerships.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${PRODUCTION_ORIGIN}/contact`,
    siteName: BRAND.name,
    title: "Contact Meritwise – Learner Support & Inquiries",
    description:
      "Contact Meritwise for course enquiries, enrolment assistance, payments, technical support, certification and institutional partnerships.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Meritwise – Learner Support & Inquiries",
    description:
      "Contact Meritwise for course enquiries, enrolment assistance, payments, technical support, certification and institutional partnerships.",
  },
};

const ASSIST_TOPICS = [
  {
    title: "Courses & Enrolment",
    body: "For questions regarding course availability, curriculum, eligibility, learning resources, course access and enrolment procedures.",
  },
  {
    title: "Payments & Billing",
    body: "For assistance with payment confirmation, payment receipts, unsuccessful transactions, billing inquiries and refund requests under the applicable refund policy.",
  },
  {
    title: "Learning & Technical Support",
    body: "For assistance with account access, learning materials, platform functionality, progress tracking and technical difficulties.",
  },
  {
    title: "Assessments & Certification",
    body: "For questions regarding assessment requirements, reassessment, course completion, certificate issuance and credential verification.",
  },
  {
    title: "Institutional & Business Inquiries",
    body: "For educational institutions, organisations and businesses interested in learning initiatives, institutional engagement and potential collaborations.",
  },
  {
    title: "General Inquiries",
    body: "For other questions, suggestions or feedback regarding Meritwise.",
  },
] as const;

const QUICK_RESOURCES = [
  { label: "Help Centre", href: "/help" },
  { label: "Frequently Asked Questions", href: "/faq" },
  { label: "Certificate Verification", href: "/verify" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Terms & Legal Centre", href: "/terms" },
  { label: "Grievance redressal", href: "/grievance" },
  { label: "Report fraud", href: "/report-fraud" },
] as const;

export default async function ContactPage() {
  const user = await getCurrentUser();
  const fullName =
    typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    "@id": `${PRODUCTION_ORIGIN}/contact#webpage`,
    url: `${PRODUCTION_ORIGIN}/contact`,
    name: "Contact Meritwise – Learner Support & Inquiries",
    description:
      "Contact Meritwise for course enquiries, enrolment assistance, payments, technical support, certification and institutional partnerships.",
    inLanguage: "en-IN",
    isPartOf: { "@id": `${PRODUCTION_ORIGIN}/#website` },
    mainEntity: {
      "@type": "Organization",
      "@id": `${PRODUCTION_ORIGIN}/#organization`,
      name: BRAND.name,
      email: "support@meritwise.in",
      url: PRODUCTION_ORIGIN,
    },
  };

  return (
    <div className="bg-[var(--mw-bg)] text-[var(--mw-ink)] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactJsonLd) }}
      />

      {/* Editorial Split Layout */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-16 sm:pb-24 border-b border-[var(--mw-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Header + Official Channels + Quick Resources */}
          <div className="lg:col-span-5 space-y-10 lg:sticky lg:top-28">
            <div className="space-y-4">
              <p className="inline-flex items-center gap-2.5 text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                <MeritwiseAccent className="h-[6px] w-auto" />
                <span>MERITWISE / Support &amp; Inquiries</span>
              </p>
              <h1
                className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[var(--mw-ink)]"
                style={{ fontSize: "clamp(40px, 5vw, 62px)" }}
              >
                We&apos;re here to help.
              </h1>
              <p className="text-[16px] leading-[1.62] text-[var(--mw-ink-muted)] max-w-[46ch]">
                Whether you have a question about a course, need assistance with your enrolment,
                require technical support or wish to explore a partnership, connect with us through
                our official channels.
              </p>
            </div>

            {/* Official Channels */}
            <div className="space-y-5 pt-6 border-t border-[var(--mw-border)]">
              <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink-subtle)]">
                Get in touch
              </h2>

              <div className="space-y-4 text-[14.5px]">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 mt-1 text-[var(--mw-gold)] shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">
                      Email support
                    </p>
                    <a
                      href="mailto:support@meritwise.in"
                      className="font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
                    >
                      support@meritwise.in
                    </a>
                    <p className="text-[13px] text-[var(--mw-ink-muted)] mt-0.5">
                      For learner assistance, platform inquiries and general support.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 mt-1 text-[var(--mw-gold)] shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">
                      Corporate office
                    </p>
                    <p className="font-medium text-[var(--mw-ink)]">AXIOMIS TECHNOLOGIES</p>
                    <p className="text-[13px] text-[var(--mw-ink-muted)]">
                      Bengaluru, Karnataka, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 mt-1 text-[var(--mw-gold)] shrink-0" strokeWidth={1.75} />
                  <div className="space-y-0.5">
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mw-ink-subtle)]">
                      Official websites
                    </p>
                    <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                      Meritwise —{" "}
                      <Link href="/" className="font-medium text-[var(--mw-ink)] hover:underline underline-offset-4">
                        meritwise.in
                      </Link>
                    </p>
                    <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                      AXIOMIS TECHNOLOGIES —{" "}
                      <a
                        href={OPERATOR_ORIGIN}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--mw-ink)] inline-flex items-center gap-0.5 hover:underline underline-offset-4"
                      >
                        axiomis.in
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Resources */}
            <div className="space-y-3 pt-6 border-t border-[var(--mw-border)]">
              <h2 className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-ink-subtle)]">
                Quick resources
              </h2>
              <ul className="space-y-2 text-[14px]">
                {QUICK_RESOURCES.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Live Support Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-9 space-y-6 shadow-[0_24px_60px_-34px_rgba(17,16,14,0.12)]">
              <div className="space-y-1.5 pb-4 border-b border-[var(--mw-border)]">
                <h2 className="font-editorial text-[30px] leading-[1.1] text-[var(--mw-ink)]">
                  Send us a message
                </h2>
                <p className="text-[14px] text-[var(--mw-ink-muted)]">
                  Provide the relevant details below to help us direct your inquiry to the right
                  team. Every submission generates a tracked reference code.
                </p>
              </div>

              <CaseFormClient
                caseType="support"
                defaultName={fullName}
                defaultEmail={user?.email ?? ""}
              />

              <p className="text-[12px] leading-[1.55] text-[var(--mw-ink-subtle)] pt-3 border-t border-[var(--mw-border)]">
                Please do not include passwords, OTPs, UPI PINs, complete card details or other
                confidential financial information. By submitting this request, you acknowledge
                that your information will be processed in accordance with our{" "}
                <Link href="/privacy" className="underline underline-offset-4 text-[var(--mw-ink)]">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How Can We Assist You? */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-[var(--mw-border)]">
        <div className="mb-10">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] mb-2">
            Inquiry Guide
          </p>
          <h2 className="font-editorial text-[32px] sm:text-[42px] leading-[1.06] text-[var(--mw-ink)]">
            How can we assist you?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {ASSIST_TOPICS.map((t) => (
            <div key={t.title} className="border-t border-[var(--mw-border-strong)] pt-5 space-y-2">
              <h3 className="text-[16.5px] font-medium text-[var(--mw-ink)]">{t.title}</h3>
              <p className="text-[14px] leading-[1.6] text-[var(--mw-ink-muted)]">{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Grievances & Corporate Information */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 divide-y md:divide-y-0 md:divide-x divide-[var(--mw-border)]">
          <div className="space-y-4">
            <h2 className="font-editorial text-[28px] leading-[1.1] text-[var(--mw-ink)]">
              Grievances &amp; security concerns
            </h2>
            <p className="text-[14.5px] leading-[1.62] text-[var(--mw-ink-muted)]">
              For formal complaints, unresolved concerns or matters requiring further review, use
              our designated grievance redressal channel. To report suspicious communications,
              forged certificates or unauthorised payment requests, use our fraud reporting channel.
            </p>
            <div className="flex flex-wrap gap-5 pt-1 text-[14px] font-medium">
              <Link href="/grievance" className="mw-link-underline text-[var(--mw-ink)]">
                Grievance redressal
              </Link>
              <Link href="/report-fraud" className="mw-link-underline text-[var(--mw-ink)]">
                Report fraud
              </Link>
            </div>
          </div>

          <div className="pt-10 md:pt-0 md:pl-12 space-y-4">
            <h2 className="font-editorial text-[28px] leading-[1.1] text-[var(--mw-ink)]">
              Corporate information
            </h2>
            <p className="text-[14.5px] leading-[1.62] text-[var(--mw-ink-muted)]">
              Meritwise is a digital learning and certification product developed, owned and
              operated by AXIOMIS TECHNOLOGIES. All official platform operations, payment
              collection and credential administration are managed under AXIOMIS TECHNOLOGIES and
              its applicable policies.
            </p>
            <a
              href={OPERATOR_ORIGIN}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)]"
            >
              Visit AXIOMIS TECHNOLOGIES — www.axiomis.in
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
