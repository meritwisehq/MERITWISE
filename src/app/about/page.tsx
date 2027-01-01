import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { BRAND, OPERATOR_ORIGIN, PRODUCTION_ORIGIN } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About Meritwise – A Product of AXIOMIS Technologies",
  description:
    "Discover Meritwise, a digital learning and certification platform by AXIOMIS Technologies offering structured courses, flexible learning and verifiable credentials.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${PRODUCTION_ORIGIN}/about`,
    siteName: BRAND.name,
    title: "About Meritwise – A Product of AXIOMIS Technologies",
    description:
      "Discover Meritwise, a digital learning and certification platform by AXIOMIS Technologies offering structured courses, flexible learning and verifiable credentials.",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Meritwise – A Product of AXIOMIS Technologies",
    description:
      "Discover Meritwise, a digital learning and certification platform by AXIOMIS Technologies offering structured courses, flexible learning and verifiable credentials.",
  },
};

const LEARNING_PILLARS = [
  {
    num: "01",
    title: "Structured by design",
    body: "Our courses are organised into purposeful modules and lessons, helping learners progress from foundational concepts to more advanced understanding through a clear learning pathway.",
  },
  {
    num: "02",
    title: "Learn in your own way",
    body: "Access video lessons, audio briefings, digital reading materials, presentations and supporting resources, where available, within a connected learning environment.",
  },
  {
    num: "03",
    title: "Progress at your own pace",
    body: "Learning should accommodate individual circumstances. Meritwise allows learners to study independently, manage their progress and complete assessments when prepared, within the applicable course access terms.",
  },
  {
    num: "04",
    title: "Achievement through assessment",
    body: "Certification is based on meeting the published assessment and completion requirements of each course, ensuring that credentials represent demonstrated learning rather than enrolment alone.",
  },
  {
    num: "05",
    title: "Credentials you can verify",
    body: "Certificates issued through Meritwise include unique credential identifiers and online verification, allowing employers, institutions and other authorised parties to independently confirm their validity.",
  },
  {
    num: "06",
    title: "Transparency by principle",
    body: "Course fees, learning inclusions and certification requirements are communicated before enrolment. Our approach is designed to eliminate unnecessary complexity and undisclosed assessment charges.",
  },
] as const;

const SCHOOLS = [
  {
    name: "School of Computer Science & Technology",
    body: "Exploring software engineering, artificial intelligence, data science, cloud technologies and modern computing systems.",
  },
  {
    name: "School of Electronics & Semiconductor Engineering",
    body: "Developing understanding across electronic systems, semiconductor technologies, embedded engineering and integrated circuit design.",
  },
  {
    name: "School of Business & Management",
    body: "Building knowledge in entrepreneurship, business strategy, financial understanding, management and professional development.",
  },
] as const;

const PRINCIPLES = [
  {
    title: "Accessibility",
    body: "Learning should be approachable, flexible and designed around diverse individual circumstances.",
  },
  {
    title: "Integrity",
    body: "Credentials should represent genuine achievement, supported by transparent assessment and certification practices.",
  },
  {
    title: "Clarity",
    body: "Learners deserve clear information about course content, fees, requirements and expected outcomes.",
  },
  {
    title: "Practical relevance",
    body: "Knowledge should extend beyond theory and contribute to meaningful understanding and real-world application.",
  },
  {
    title: "Continuous improvement",
    body: "We believe education and technology must evolve continuously to remain relevant, effective and valuable.",
  },
  {
    title: "Responsible technology",
    body: "We aim to build learning experiences that respect learner privacy, support accessibility and promote responsible digital practices.",
  },
] as const;

export default function AboutPage() {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${PRODUCTION_ORIGIN}/about#webpage`,
    url: `${PRODUCTION_ORIGIN}/about`,
    name: "About Meritwise – A Product of AXIOMIS Technologies",
    description:
      "Discover Meritwise, a digital learning and certification platform by AXIOMIS Technologies offering structured courses, flexible learning and verifiable credentials.",
    inLanguage: "en-IN",
    isPartOf: { "@id": `${PRODUCTION_ORIGIN}/#website` },
    about: { "@id": `${PRODUCTION_ORIGIN}/#organization` },
  };

  return (
    <div className="bg-[var(--mw-bg)] text-[var(--mw-ink)] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      {/* Hero */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-14 sm:pt-20 pb-16 sm:pb-24 border-b border-[var(--mw-border)]">
        <div className="max-w-[920px] space-y-6">
          <p className="inline-flex items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            <MeritwiseAccent className="h-[6.5px] w-auto" />
            <span>A product of AXIOMIS TECHNOLOGIES</span>
          </p>
          <h1
            className="font-editorial font-normal tracking-[-0.025em] leading-[1.02] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(42px, 6vw, 76px)" }}
          >
            Knowledge without boundaries.
            <br />
            <em className="italic">Achievement with meaning.</em>
          </h1>
          <div className="space-y-4 text-[16.5px] sm:text-[18px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[66ch] pt-2">
            <p>
              Meritwise is a digital learning and certification platform developed, owned and
              operated by AXIOMIS TECHNOLOGIES, designed to make structured, purposeful and
              accessible learning available to individuals at every stage of their personal and
              professional journey.
            </p>
            <p>
              We bring together thoughtfully designed courses, comprehensive learning resources,
              flexible study experiences and assessment-based certification within a unified
              digital environment.
            </p>
            <p className="font-medium text-[var(--mw-ink)]">
              Our philosophy is simple: learning should be accessible, knowledge should be
              meaningful, and achievement should be earned.
            </p>
          </div>
        </div>
      </section>

      {/* Why Meritwise Exists */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Purpose
            </p>
            <h2 className="font-editorial text-[34px] sm:text-[42px] leading-[1.06] text-[var(--mw-ink)]">
              Why Meritwise exists
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5 text-[16px] sm:text-[17px] leading-[1.7] text-[var(--mw-ink-muted)] max-w-[66ch]">
            <p>
              Education is no longer confined to classrooms, institutions or predefined career
              paths. The ability to continuously learn, adapt and develop new capabilities has
              become essential in an evolving world.
            </p>
            <p>
              Yet meaningful learning requires more than access to information. It requires
              structure, clarity, consistency and a reliable way to demonstrate understanding.
            </p>
            <p className="font-medium text-[var(--mw-ink)]">
              Meritwise was created to bring these elements together.
            </p>
            <p>
              By combining educational content with thoughtfully engineered technology, we aim to
              create an environment where individuals can pursue knowledge independently, develop
              their understanding and earn credentials that reflect their achievements.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[var(--mw-border)]">
          <div className="pb-10 md:pb-0 md:pr-12 space-y-4">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Our mission
            </p>
            <p className="font-editorial text-[26px] sm:text-[32px] leading-[1.18] text-[var(--mw-ink)]">
              To make structured, accessible and meaningful learning available to individuals
              through technology, transparent enrolment practices and assessment-based
              certification.
            </p>
            <p className="text-[15.5px] leading-[1.65] text-[var(--mw-ink-muted)]">
              We aim to empower learners to develop knowledge, strengthen their capabilities and
              pursue their aspirations without unnecessary barriers.
            </p>
          </div>

          <div className="pt-10 md:pt-0 md:pl-12 space-y-4">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Our vision
            </p>
            <p className="font-editorial text-[26px] sm:text-[32px] leading-[1.18] text-[var(--mw-ink)]">
              To build a trusted digital learning ecosystem where individuals can continuously
              develop their capabilities, demonstrate their knowledge and pursue new opportunities
              through accessible education and verifiable achievement.
            </p>
          </div>
        </div>
      </section>

      {/* Learning Designed Around You */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="mb-12 sm:mb-14 space-y-3 max-w-[680px]">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
            Structured learning. Meaningful achievement.
          </p>
          <h2 className="font-editorial text-[36px] sm:text-[48px] leading-[1.04] text-[var(--mw-ink)]">
            Learning designed around you
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-[var(--mw-border)]">
          {LEARNING_PILLARS.map((item) => (
            <div
              key={item.num}
              className="py-8 md:pr-8 border-b border-[var(--mw-border)] space-y-3"
            >
              <span className="text-[12px] font-semibold tabular text-[var(--mw-gold)]">
                {item.num}
              </span>
              <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                {item.title}
              </h3>
              <p className="text-[14.5px] leading-[1.64] text-[var(--mw-ink-muted)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Multidisciplinary Ecosystem */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Academic Schools
            </p>
            <h2 className="font-editorial text-[34px] sm:text-[42px] leading-[1.06] text-[var(--mw-ink)]">
              A multidisciplinary learning ecosystem
            </h2>
            <p className="text-[15px] leading-[1.62] text-[var(--mw-ink-muted)]">
              Meritwise brings together learning opportunities across academic and professional
              disciplines through a growing ecosystem of dedicated schools.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
            {SCHOOLS.map((school, idx) => (
              <div key={school.name} className="py-7 flex items-baseline gap-6">
                <span className="text-[12.5px] font-semibold tabular text-[var(--mw-gold)] shrink-0">
                  0{idx + 1}
                </span>
                <div className="space-y-2">
                  <h3 className="font-editorial text-[26px] sm:text-[30px] leading-[1.12] text-[var(--mw-ink)]">
                    {school.name}
                  </h3>
                  <p className="text-[15px] leading-[1.62] text-[var(--mw-ink-muted)]">
                    {school.body}
                  </p>
                </div>
              </div>
            ))}
            <p className="py-6 text-[14.5px] text-[var(--mw-ink-subtle)]">
              Our course catalogue will continue to evolve alongside emerging technologies,
              professional requirements and the changing needs of learners.
            </p>
          </div>
        </div>
      </section>

      {/* Our Principles */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="mb-10 sm:mb-12">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] mb-3">
            Values
          </p>
          <h2 className="font-editorial text-[34px] sm:text-[46px] leading-[1.05] text-[var(--mw-ink)]">
            Our principles
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="border-t border-[var(--mw-border-strong)] pt-5 space-y-2">
              <h3 className="text-[17px] font-medium text-[var(--mw-ink)]">{p.title}</h3>
              <p className="text-[14.5px] leading-[1.62] text-[var(--mw-ink-muted)]">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* One Enrolment */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-[34px] sm:text-[44px] leading-[1.06] text-[var(--mw-ink)]">
              One enrolment. A complete learning experience.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4 text-[16px] leading-[1.68] text-[var(--mw-ink-muted)]">
            <p>
              Our all-inclusive course enrolment model brings the essential components of learning
              together under a clearly communicated fee.
            </p>
            <p>
              Depending on the selected course, enrolment includes the published curriculum,
              learning materials, digital study resources, progress tracking, assessments,
              reassessment under applicable course policies and certification upon successful
              completion.
            </p>
            <p className="font-medium text-[var(--mw-ink)]">
              No unnecessary add-ons. No undisclosed examination charges. A clear and purposeful
              learning experience.
            </p>
          </div>
        </div>
      </section>

      {/* Obsidian Contrast Band: Earned, not simply issued. */}
      <section className="w-full bg-[#090909] text-[#F7F7F5] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          <div className="lg:col-span-7 space-y-5">
            <p className="inline-flex items-center gap-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#E8D5A3]">
              <MeritwiseAccent className="h-[6.5px] w-auto" />
              <span>Certification</span>
            </p>
            <h2 className="font-editorial text-[40px] sm:text-[58px] leading-[1.02] text-[#F7F7F5]">
              Earned, not simply issued.
            </h2>
            <div className="space-y-4 text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#B5B5B5] max-w-[60ch]">
              <p>A certificate should represent more than participation.</p>
              <p>
                Meritwise credentials are issued upon satisfying the applicable course completion
                and assessment requirements. Each issued credential includes a unique
                identification reference and an online verification mechanism, enabling independent
                confirmation of its authenticity and current validity.
              </p>
              <p className="text-[13.5px] text-[#8C8C89]">
                Meritwise certificates represent achievement within the corresponding learning
                programme. They do not constitute university degrees, statutory professional
                licences or government-recognised qualifications unless explicitly stated for a
                specific programme.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-wrap gap-4 lg:justify-end">
            <Link
              href="/certification"
              className="inline-flex items-center gap-2 h-[48px] px-6 rounded-full bg-[#F7F7F5] text-[#090909] text-[14.5px] font-medium hover:opacity-92 transition-opacity"
            >
              Explore certification
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 h-[48px] px-6 rounded-full border border-white/25 text-[#F7F7F5] text-[14.5px] font-medium hover:bg-white/10 transition-colors"
            >
              Verify a certificate
            </Link>
          </div>
        </div>
      </section>

      {/* Engineered by AXIOMIS TECHNOLOGIES */}
      <section className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-[var(--mw-border)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
              Parent Company
            </p>
            <h2 className="font-editorial text-[34px] sm:text-[44px] leading-[1.06] text-[var(--mw-ink)]">
              Engineered by AXIOMIS TECHNOLOGIES
            </h2>
            <p className="text-[14px] text-[var(--mw-ink-subtle)]">
              Bengaluru, Karnataka, India
            </p>
          </div>
          <div className="lg:col-span-7 space-y-4 text-[15.5px] sm:text-[16.5px] leading-[1.68] text-[var(--mw-ink-muted)]">
            <p>
              Meritwise is developed and operated by AXIOMIS TECHNOLOGIES, a technology and
              software solutions company headquartered in Bengaluru, Karnataka, India.
            </p>
            <p>
              AXIOMIS TECHNOLOGIES works across software engineering, artificial intelligence, cloud
              infrastructure, cybersecurity and digital product development, alongside initiatives
              focused on practical learning and talent development.
            </p>
            <p>
              Meritwise extends this commitment into an independent, learner-focused digital
              experience, bringing together technology, educational resources and verifiable
              credentials. The platform operates under the ownership, administration and applicable
              policies of AXIOMIS TECHNOLOGIES.
            </p>
            <p className="font-medium text-[var(--mw-ink)]">
              Engineering technology with purpose. Enabling learning with meaning.
            </p>
            <div className="pt-2">
              <a
                href={OPERATOR_ORIGIN}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[var(--mw-ink)] underline underline-offset-4 hover:text-[var(--mw-deep-gold)] dark:hover:text-[var(--mw-champagne)] transition-colors"
              >
                Visit AXIOMIS TECHNOLOGIES — www.axiomis.in
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-[920px] px-5 sm:px-8 py-20 sm:py-28 text-center space-y-6">
        <h2 className="font-editorial text-[38px] sm:text-[56px] leading-[1.04] text-[var(--mw-ink)]">
          Learn today. Build what comes next.
        </h2>
        <p className="text-[16.5px] leading-[1.62] text-[var(--mw-ink-muted)] max-w-[54ch] mx-auto">
          Whether you are exploring a new discipline, strengthening existing knowledge or pursuing
          personal and professional development, Meritwise provides a structured environment to take
          your next step.
        </p>
        <p className="text-[14.5px] font-medium text-[var(--mw-ink)]">
          Learn freely. Earn your merit.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-5">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2.5 h-[50px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14.5px] font-medium hover:opacity-90 transition-opacity"
          >
            Explore courses
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/how-it-works"
            className="mw-link-underline text-[15px] font-medium text-[var(--mw-ink)] min-h-[44px]"
          >
            Discover how it works
          </Link>
        </div>
      </section>
    </div>
  );
}
