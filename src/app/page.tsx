import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { GlassSurface } from "@/components/glass/GlassSurface";
import { CredentialFrame } from "@/components/glass/CredentialFrame";
import { CATEGORIES, getPublishedCourses } from "@/lib/data/catalogue-source";
import { HELP_ARTICLES } from "@/lib/data/help-content";
import { formatDuration, formatINR } from "@/lib/format";
import { PRODUCTION_ORIGIN } from "@/lib/constants";

export default async function HomePage() {
  const { courses } = await getPublishedCourses();
  const featuredFaqs = HELP_ARTICLES.filter((a) =>
    [
      "is-learning-really-free",
      "can-i-skip-certification",
      "how-does-90-percent-rule-work",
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

      {/* HERO — Atmospheric lighting, calm editorial typography & unified sample certificate */}
      <section className="pt-8 pb-16 md:pt-16 md:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mw-glass mw-glass-thin text-[12.5px] font-medium text-[var(--mw-ink-muted)]">
            <span className="w-2 h-2 rounded-full bg-[#BD9953]" aria-hidden="true" />
            <span>Self-paced learning · Optional verified credentials</span>
          </div>

          <h1 className="font-editorial text-[44px] sm:text-[60px] lg:text-[72px] leading-[1.02] font-medium text-[var(--mw-ink)]">
            Learn freely.
            <br />
            <span className="italic font-normal text-[var(--mw-deep-gold)]">
              Earn your merit.
            </span>
          </h1>

          <p className="text-[17px] sm:text-[19px] leading-[1.62] text-[var(--mw-ink-muted)] max-w-[50ch]">
            Discover thoughtfully curated courses, develop valuable skills and earn verifiable
            credentials at your own pace.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-8 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-semibold hover:opacity-90 transition-opacity mw-press shadow-[0_14px_34px_-10px_rgba(16,16,17,0.34)]"
            >
              Explore courses
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/sample-certificate"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-7 rounded-full mw-glass text-[15px] font-medium text-[var(--mw-ink)] mw-press"
            >
              View sample certificate
            </Link>
          </div>

          {/* Meaningful student benefits instead of technical specs */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 pt-7 border-t border-[var(--mw-border)] max-w-xl">
            <div className="space-y-0.5">
              <dt className="text-[14px] font-semibold text-[var(--mw-ink)]">Open learning</dt>
              <dd className="text-[13px] text-[var(--mw-ink-muted)]">Every lesson free to explore</dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-[14px] font-semibold text-[var(--mw-ink)]">Your own pace</dt>
              <dd className="text-[13px] text-[var(--mw-ink-muted)]">No rigid deadlines or pressure</dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-[14px] font-semibold text-[var(--mw-ink)]">Verifiable merit</dt>
              <dd className="text-[13px] text-[var(--mw-ink-muted)]">Shareable proof you earned it</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 lg:pl-4">
          <div className="relative p-1">
            <div
              className="absolute inset-2 sm:-inset-6 rounded-[40px] bg-gradient-to-br from-[#E8D5A3]/40 via-transparent to-[#BD9953]/20 blur-3xl pointer-events-none"
              aria-hidden="true"
            />
            <CredentialFrame
              tilt
              sweep
              isSample
              recipientName="Ananya Deshmukh"
              courseTitle="Accessible Web Interfaces"
              issueDate="14 December 2026"
            />
          </div>
          <p className="text-center text-[12px] text-[var(--mw-ink-subtle)] mt-4">
            Illustrative sample. Certificates are awarded solely upon completing coursework and
            passing the formal assessment.
          </p>
        </div>
      </section>

      {/* FEATURED COURSES — Immediate course discovery */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
              Curated Catalogue
            </p>
            <h2 className="font-editorial text-[32px] sm:text-[40px] leading-tight text-[var(--mw-ink)] mt-1">
              Start learning today
            </h2>
          </div>
          <Link
            href="/courses"
            className="text-[14px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
          >
            Browse all courses <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link
              key={course.id}
              href={`/course/${course.slug}`}
              className="group mw-surface rounded-[26px] overflow-hidden flex flex-col hover:-translate-y-1 hover:border-[var(--mw-gold)]/60 transition-all duration-300"
            >
              <div className="h-40 px-6 py-5 flex flex-col justify-between bg-gradient-to-br from-[#F4EFE4] via-[#EFE7D5] to-[#E7D8BA] dark:from-[#262523] dark:via-[#1E1D1B] dark:to-[#181715] border-b border-[var(--mw-border)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#927139] dark:text-[#E8D5A3]">
                    {course.categoryName}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/12 text-[#101011] dark:text-[#F8F5EF] capitalize">
                    {course.level}
                  </span>
                </div>
                <p className="font-editorial text-[23px] leading-snug text-[var(--mw-ink)]">
                  {course.title}
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <p className="text-[14.5px] text-[var(--mw-ink-muted)] leading-relaxed flex-1">
                  {course.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-[12.5px] text-[var(--mw-ink-subtle)] mt-5 pt-4 border-t border-[var(--mw-border)] tabular">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDuration(course.totalDurationSeconds)}
                  </span>
                  <span>
                    {course.lessonCount} lesson{course.lessonCount === 1 ? "" : "s"}
                  </span>
                  <span className="ml-auto font-semibold text-[var(--mw-ink)]">
                    Free · Cert {formatINR(course.certificationFeePaise)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* THREE-STEP LEARNER JOURNEY */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="max-w-2xl mb-10">
          <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
            How It Works
          </p>
          <h2 className="font-editorial text-[32px] sm:text-[40px] leading-tight text-[var(--mw-ink)] mt-2">
            A calm path from curiosity to credential
          </h2>
          <p className="text-[16px] text-[var(--mw-ink-muted)] mt-2">
            Learn without pressure, track steady progress across devices, and certify only when you
            feel ready.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              icon: BookOpen,
              title: "Learn freely",
              body: "Watch lessons, listen to audio briefings, and read accompanying notes and slide decks at zero cost.",
            },
            {
              step: "02",
              icon: CheckCircle2,
              title: "Build steady mastery",
              body: "Sign in anytime to save bookmarks, private study notes, and watch your golden learning streak grow.",
            },
            {
              step: "03",
              icon: Award,
              title: "Earn your credential",
              body: "Take the optional formal assessment when ready and receive a permanent, verifiable Certificate of Completion.",
            },
          ].map(({ step, icon: Icon, title, body }) => (
            <GlassSurface key={step} refract className="p-7 flex flex-col gap-4">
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

      {/* DISCIPLINES */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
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
            View all subjects <ArrowRight className="w-4 h-4" />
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

      {/* VERIFY CREDENTIAL CALLOUT */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <GlassSurface refract className="p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)]">
              <ShieldCheck className="w-4 h-4" />
              <span>Instant Verification</span>
            </div>
            <h2 className="font-editorial text-[30px] sm:text-[38px] leading-tight text-[var(--mw-ink)]">
              Verify any MERITWISE certificate in seconds
            </h2>
            <p className="text-[15.5px] text-[var(--mw-ink-muted)] max-w-[56ch]">
              Employers and institutions can scan the QR code or enter a Credential ID to confirm
              authenticity while respecting every learner&apos;s privacy.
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
              About credentials
            </Link>
          </div>
        </GlassSurface>
      </section>

      {/* ESSENTIAL FAQS */}
      <section className="py-14 border-t border-[var(--mw-border)]">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] uppercase tracking-[0.2em] font-semibold text-[var(--mw-deep-gold)]">
              Questions
            </p>
            <h2 className="font-editorial text-[32px] sm:text-[38px] text-[var(--mw-ink)] mt-1">
              Good to know
            </h2>
          </div>
          <Link
            href="/help"
            className="text-[14px] font-medium text-[var(--mw-deep-gold)] hover:underline inline-flex items-center gap-1"
          >
            Visit help centre <ArrowRight className="w-4 h-4" />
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
