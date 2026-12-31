import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/glass/BrandMark";
import { GoldAccent } from "@/components/brand/GoldAccent";

export const metadata = {
  title: "How MERITWISE works",
  description:
    "Discover courses, enrol through Razorpay, complete lessons, track progress, take the included assessment, and earn a verifiable certificate.",
  alternates: { canonical: "/how-it-works" },
};

const CHAPTERS = [
  {
    num: "01",
    label: "Choose",
    heading: "Find the right course.",
    body: "Explore the curriculum, learning outcomes, experience level and assessment details before enrolling. Every course page clearly shows what is included in the one-time fee.",
    icon: Compass,
    previewTitle: "Course discovery",
    previewItems: [
      "Full curriculum outline and lesson counts",
      "Transparent all-inclusive pricing in INR",
      "Prerequisites and assessment requirements upfront",
    ],
  },
  {
    num: "02",
    label: "Learn",
    heading: "Learn on your schedule.",
    body: "Access your purchased lessons and study materials, and continue from where you left off across desktop and mobile devices.",
    icon: BookOpen,
    previewTitle: "Connected workspace",
    previewItems: [
      "Video lessons, audio briefings, PDF notes and slides",
      "Structured modules with clear completion tracking",
      "Server-verified progress tracking and learning streaks",
    ],
  },
  {
    num: "03",
    label: "Assess",
    heading: "Put your understanding to the test.",
    body: "Complete the required lessons and take the included final assessment according to your course's published passing criteria and reassessment rules.",
    icon: CheckCircle2,
    previewTitle: "Included assessment",
    previewItems: [
      "Unlocks automatically once required lessons are complete",
      "Clear passing criteria shown before you begin",
      "Reassessment included under published course rules",
    ],
  },
  {
    num: "04",
    label: "Achieve",
    heading: "Make your achievement verifiable.",
    body: "Pass the assessment to unlock a personalised Certificate of Completion with a unique credential ID and online verification link.",
    icon: ShieldCheck,
    previewTitle: "Online verification",
    previewItems: [
      "Unique credential identifier",
      "QR-enabled public status verification",
      "Private certificate download for enrolled learners",
    ],
    showMonogram: true,
  },
] as const;

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-12 sm:py-20 space-y-20 sm:space-y-28">
      {/* Introduction */}
      <header className="max-w-[720px] space-y-5">
        <p className="text-[13px] font-medium text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
          How it works
        </p>
        <h1
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.03] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(42px, 5vw, 72px)" }}
        >
          From your first lesson to your <em className="italic">certificate</em>.
        </h1>
        <p className="text-[17.5px] sm:text-[19px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[540px]">
          One enrolment. A complete learning experience.
        </p>
        <div className="pt-2">
          <Link
            href="/courses"
            className="group inline-flex items-center justify-center gap-2 h-[52px] px-7 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium hover:opacity-92 transition-opacity"
          >
            <span>Explore courses</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </header>

      {/* Four editorial chapters */}
      <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
        {CHAPTERS.map((chapter, idx) => {
          const Icon = chapter.icon;
          const reverse = idx % 2 === 1;
          return (
            <section
              key={chapter.num}
              className="py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center"
            >
              <div className={reverse ? "lg:col-span-6 lg:order-2 space-y-5" : "lg:col-span-6 space-y-5"}>
                <p className="text-[13px] font-medium tabular text-[var(--mw-gold)]">
                  Chapter {chapter.num} — {chapter.label}
                </p>
                <h2
                  className="font-editorial font-normal tracking-[-0.02em] leading-[1.06] text-[var(--mw-ink)]"
                  style={{ fontSize: "clamp(32px, 3.6vw, 50px)" }}
                >
                  {chapter.heading}
                </h2>
                <p className="text-[16px] sm:text-[17px] leading-[1.68] text-[var(--mw-ink-muted)] max-w-[520px]">
                  {chapter.body}
                </p>
              </div>

              <div className={reverse ? "lg:col-span-6 lg:order-1" : "lg:col-span-6"}>
                <div className="rounded-[24px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-7 sm:p-9 space-y-6">
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[var(--mw-ink)]">
                      <Icon className="w-4 h-4 text-[var(--mw-gold)]" strokeWidth={1.75} />
                      <span>{chapter.previewTitle}</span>
                    </div>
                    {"showMonogram" in chapter && chapter.showMonogram && (
                      <BrandMark size="sm" variant="gold" showWordmark={false} />
                    )}
                  </div>
                  <ul className="divide-y divide-[var(--mw-border)] border-t border-[var(--mw-border)]">
                    {chapter.previewItems.map((item) => (
                      <li
                        key={item}
                        className="py-3.5 text-[14.5px] leading-[1.55] text-[var(--mw-ink-muted)] flex items-start gap-3"
                      >
                        <GoldAccent
                          variant="bullet"
                          className="text-[var(--mw-gold)] mt-[7px]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Compact support area */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/help#payments"
          className="group p-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] hover:border-[var(--mw-border-strong)] transition-colors space-y-2"
        >
          <p className="text-[15.5px] font-medium text-[var(--mw-ink)] group-hover:opacity-80">
            Paid but cannot access your course?
          </p>
          <p className="text-[13.5px] text-[var(--mw-ink-subtle)] inline-flex items-center gap-1">
            Payments help <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </Link>
        <Link
          href="/help#learning"
          className="group p-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] hover:border-[var(--mw-border-strong)] transition-colors space-y-2"
        >
          <p className="text-[15.5px] font-medium text-[var(--mw-ink)] group-hover:opacity-80">
            Unable to continue a lesson?
          </p>
          <p className="text-[13.5px] text-[var(--mw-ink-subtle)] inline-flex items-center gap-1">
            Playback &amp; progress help <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </Link>
        <Link
          href="/help#certification"
          className="group p-6 rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] hover:border-[var(--mw-border-strong)] transition-colors space-y-2"
        >
          <p className="text-[15.5px] font-medium text-[var(--mw-ink)] group-hover:opacity-80">
            Need assistance with an assessment?
          </p>
          <p className="text-[13.5px] text-[var(--mw-ink-subtle)] inline-flex items-center gap-1">
            Assessment help <ArrowRight className="w-3.5 h-3.5" />
          </p>
        </Link>
      </section>

      {/* Closing CTA */}
      <div className="pt-8 text-center space-y-6">
        <h2
          className="font-editorial font-normal tracking-[-0.025em] leading-[1.06] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(36px, 4.4vw, 58px)" }}
        >
          Ready to begin<span className="text-[var(--mw-gold)]">?</span>
        </h2>
        <Link
          href="/courses"
          className="group inline-flex items-center justify-center gap-2 h-[52px] px-8 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[15px] font-medium hover:opacity-92 transition-opacity"
        >
          <span>Explore courses</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
