import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
  FileCheck2,
} from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { CredentialFrame } from "@/components/glass/CredentialFrame";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { HELP_ARTICLES } from "@/lib/data/help-content";
import { formatDuration, formatINR } from "@/lib/format";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

export default async function HomePage() {
  const { courses, isLiveDatabase } = await getPublishedCourses();
  const featuredFaqs = HELP_ARTICLES.filter((a) =>
    [
      "is-learning-really-free",
      "can-i-skip-certification",
      "how-does-90-percent-rule-work",
      "how-many-emails-will-i-receive",
      "how-to-verify-certificate",
    ].includes(a.slug)
  );

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "MERITWISE",
    url: PRODUCTION_ORIGIN,
    logo: `${PRODUCTION_ORIGIN}/brand/icon-512.png`,
  };

  const siteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MERITWISE",
    url: PRODUCTION_ORIGIN,
    potentialAction: {
      "@type": "SearchAction",
      target: `${PRODUCTION_ORIGIN}/courses?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
      />

      {/* HERO — Editorial headline + Tilted Ivory Sample Certificate */}
      <section className="pt-10 pb-16 md:pt-16 md:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface)]/75 text-[12px] font-medium text-[var(--mw-ink-muted)]">
            <span className="w-2 h-2 rounded-full bg-[#BD9953]" aria-hidden="true" />
            <span>Free self-paced learning · Optional verified assessment</span>
          </div>

          <h1 className="font-editorial text-[44px] sm:text-[58px] lg:text-[68px] leading-[1.03] font-medium text-[var(--mw-ink)]">
            Learn freely.
            <br />
            <span className="italic font-normal text-[var(--mw-deep-gold)]">
              Earn your merit.
            </span>
          </h1>

          <p className="text-[17px] sm:text-[18px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[54ch]">
            Watch every lesson, listen to audio tracks, and read PDF notes and slides at zero cost
            — no account required. Pay in INR only if you choose to take the formal assessment for
            a QR-verifiable Certificate of Completion.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-semibold hover:opacity-90 transition-opacity mw-press shadow-[0_10px_28px_-8px_rgba(16,16,17,0.3)]"
            >
              Explore free courses
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/sample-certificate"
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 rounded-full mw-glass text-[15px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-surface)]/80 mw-press"
            >
              View sample certificate
            </Link>
          </div>

          <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-[var(--mw-border)] max-w-lg">
            <div>
              <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Learning fee</dt>
              <dd className="text-[18px] font-semibold tabular text-[var(--mw-ink)] mt-0.5">₹0 always</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Pass threshold</dt>
              <dd className="text-[18px] font-semibold tabular text-[var(--mw-ink)] mt-0.5">70% default</dd>
            </div>
            <div>
              <dt className="text-[12px] text-[var(--mw-ink-subtle)]">Email policy</dt>
              <dd className="text-[18px] font-semibold tabular text-[var(--mw-ink)] mt-0.5">2 triggers max</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 lg:pl-4">
          <div className="relative overflow-hidden sm:overflow-visible rounded-[24px] p-1">
            <div
              className="absolute inset-0 sm:-inset-6 rounded-[36px] bg-gradient-to-br from-[#E8D5A3]/30 via-transparent to-[#BD9953]/18 blur-2xl pointer-events-none"
              aria-hidden="true"
            />
            <CredentialFrame
              tilt
              isSample
              recipientName="Your Verified Name"
              courseTitle="Accessible Web Interfaces"
              credentialCode="SAMPLE — NOT ISSUED"
              issueDate="A4 Landscape · Vector PDF"
            />
          </div>
          <p className="text-center text-[12px] text-[var(--mw-ink-subtle)] mt-4">
            Illustrative preview only. Certificates are earned exclusively by completing required
            lessons and passing the formal assessment.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS — Clear separation of learning vs payment vs credential */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="max-w-2xl mb-10">
          <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
            Transparent Model
          </p>
          <h2 className="font-editorial text-[32px] sm:text-[40px] leading-tight text-[var(--mw-ink)] mt-2">
            Learn → Complete → Pass the assessment
          </h2>
          <p className="text-[16px] text-[var(--mw-ink-muted)] mt-2">
            Course completion, payment, assessment pass, and credential issuance are separate
            permanent events. Stop after free learning or return months later.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              icon: BookOpen,
              title: "Learn freely",
              body: "Open published videos, licensed audio, PDF notes, and exported slide decks with zero payment and no forced login.",
            },
            {
              step: "02",
              icon: CheckCircle2,
              title: "Complete & track",
              body: "Sign in with Google for synced cross-device progress, 90% verified coverage, timestamp bookmarks, and your IST golden streak.",
            },
            {
              step: "03",
              icon: FileCheck2,
              title: "Earn optional merit",
              body: "Pay the published INR assessment fee only when ready. Score ≥70% to generate a permanent vector PDF with a scannable QR code.",
            },
          ].map(({ step, icon: Icon, title, body }) => (
            <GlassSurface key={step} className="p-7 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-[14px] bg-[var(--mw-gold-soft)] flex items-center justify-center">
                  <Icon className="w-5 h-5 text-[var(--mw-deep-gold)]" />
                </div>
                <span className="tabular font-editorial text-[26px] text-[var(--mw-ink-subtle)]">
                  {step}
                </span>
              </div>
              <h3 className="text-[19px] font-semibold text-[var(--mw-ink)]">{title}</h3>
              <p className="text-[14.5px] leading-relaxed text-[var(--mw-ink-muted)]">{body}</p>
            </GlassSurface>
          ))}
        </div>
      </section>

      {/* SUBJECT CATEGORIES */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
              Subjects
            </p>
            <h2 className="font-editorial text-[32px] sm:text-[38px] text-[var(--mw-ink)] mt-1">
              Explore by discipline
            </h2>
          </div>
          <Link
            href="/courses"
            className="text-[14px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
          >
            Browse full catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/courses/${cat.slug}`}
              className="group mw-surface rounded-[22px] p-6 hover:-translate-y-0.5 hover:border-[var(--mw-gold)]/60 transition-all"
            >
              <div className="w-9 h-9 rounded-xl bg-[var(--mw-gold-soft)] flex items-center justify-center mb-4">
                <Layers className="w-4 h-4 text-[var(--mw-deep-gold)]" />
              </div>
              <h3 className="text-[17px] font-semibold text-[var(--mw-ink)] group-hover:text-[var(--mw-deep-gold)] transition-colors">
                {cat.name}
              </h3>
              <p className="text-[13.5px] text-[var(--mw-ink-muted)] mt-1.5 leading-relaxed">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* CURATED COURSES */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
              Catalogue
            </p>
            <h2 className="font-editorial text-[32px] sm:text-[38px] text-[var(--mw-ink)] mt-1">
              Start learning today
            </h2>
            {!isLiveDatabase && (
              <p className="text-[12px] text-[var(--mw-ink-subtle)] mt-1">
                Showing isolated development fixtures until live Supabase courses are connected.
              </p>
            )}
          </div>
          <Link
            href="/courses"
            className="text-[14px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
          >
            Filter & search <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/course/${course.slug}`}
              className="group mw-surface rounded-[24px] overflow-hidden flex flex-col hover:-translate-y-0.5 hover:border-[var(--mw-gold)]/60 transition-all"
            >
              <div className="h-40 px-6 py-5 flex flex-col justify-between bg-gradient-to-br from-[#F1EDE4] to-[#E8DEC8] dark:from-[#252527] dark:to-[#1B1B1E] border-b border-[var(--mw-border)]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#927139] dark:text-[#E8D5A3]">
                    {course.categoryName}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/15 text-[#101011] dark:text-[#F8F5EF] capitalize">
                    {course.level}
                  </span>
                </div>
                <p className="font-editorial text-[22px] leading-snug text-[var(--mw-ink)]">
                  {course.title}
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <p className="text-[14px] text-[var(--mw-ink-muted)] leading-relaxed flex-1">
                  {course.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-[var(--mw-ink-subtle)] mt-5 pt-4 border-t border-[var(--mw-border)] tabular">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDuration(course.totalDurationSeconds)}
                  </span>
                  <span>{course.lessonCount} lesson{course.lessonCount === 1 ? "" : "s"}</span>
                  <span className="ml-auto font-semibold text-[var(--mw-ink)]">
                    Free · Cert {formatINR(course.certificationFeePaise)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* VERIFY CREDENTIAL CALLOUT */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <GlassSurface className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-deep-gold)]">
              <ShieldCheck className="w-4 h-4" />
              <span>Public Verification Ledger</span>
            </div>
            <h2 className="font-editorial text-[30px] sm:text-[38px] leading-tight text-[var(--mw-ink)]">
              Verify any MERITWISE certificate in seconds
            </h2>
            <p className="text-[15.5px] text-[var(--mw-ink-muted)] max-w-[58ch]">
              Scan the printed QR code or enter a Credential ID to confirm Valid, Superseded, or
              Revoked status. Individual verification pages are private-by-design (noindex) and
              never expose emails, phone numbers, or exam scores.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] mw-press"
            >
              Verify a certificate <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/certification"
              className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] text-[var(--mw-ink)] font-medium text-[14.5px] mw-press"
            >
              <Sparkles className="w-4 h-4 text-[var(--mw-deep-gold)]" />
              How credentials work
            </Link>
          </div>
        </GlassSurface>
      </section>

      {/* ESSENTIAL FAQS */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.18em] font-semibold text-[var(--mw-deep-gold)]">
              Answers
            </p>
            <h2 className="font-editorial text-[32px] sm:text-[38px] text-[var(--mw-ink)] mt-1">
              Essential questions
            </h2>
          </div>
          <Link
            href="/help"
            className="text-[14px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
          >
            All 38 help articles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredFaqs.map((faq) => (
            <details
              key={faq.slug}
              className="group mw-surface rounded-[20px] p-5 open:border-[var(--mw-gold)]/55 transition-colors"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-semibold text-[15.5px] text-[var(--mw-ink)]">
                <span>{faq.question}</span>
                <span className="text-[var(--mw-deep-gold)] text-xl leading-none transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--mw-ink-muted)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
