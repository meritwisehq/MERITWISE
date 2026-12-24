"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "What is included when I enroll in a MERITWISE course?",
    a: "One all-inclusive payment unlocks complete access to the course: every module, video lesson, audio briefing, PDF note, presentation deck, resource, progress tracking, final assessment, reassessment under course policy, and your verified Certificate of Completion upon passing.",
  },
  {
    q: "Are there any extra certification or assessment fees later?",
    a: "No. There is no separate assessment charge or hidden certification fee. Once you complete the mandatory lessons, you sit the final assessment and earn your certificate upon passing at no additional cost.",
  },
  {
    q: "What happens if I do not pass the assessment on my first attempt?",
    a: "Reassessment is included with your enrollment after the published cooldown period (30 minutes by default). You never need to repurchase the course to retake the assessment.",
  },
  {
    q: "Can I preview or access lessons before purchasing?",
    a: "Public visitors can explore full course descriptions, learning outcomes, skills, prerequisites, pricing, and the curriculum outline. Actual video lessons, audio recordings, PDF notes, slides, and resources unlock exclusively after enrollment.",
  },
  {
    q: "How do employers and institutions verify issued certificates?",
    a: "Every issued certificate includes a unique credential ID and scannable QR code linked to its public verification page, where validity can be confirmed anytime without exposing private account or score details.",
  },
];

export function EditorialFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28 lg:py-32 border-t border-[var(--mw-border)]"
      aria-labelledby="faq-heading"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
        <div className="lg:col-span-4 space-y-5">
          <h2
            id="faq-heading"
            className="font-medium tracking-[-0.04em] leading-[1.04] text-[var(--mw-ink)]"
            style={{ fontSize: "clamp(34px, 4.2vw, 56px)" }}
          >
            Questions, answered.
          </h2>
          <p className="text-[15.5px] leading-[1.6] text-[var(--mw-ink-muted)] max-w-[320px]">
            Clear details on all-inclusive course enrollment, assessments, and credential
            verification.
          </p>
          <div className="pt-1">
            <Link
              href="/help"
              className="mw-link-underline text-[14.5px] font-medium text-[var(--mw-ink)] min-h-[44px]"
            >
              Visit Help Centre
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8 divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-6 sm:py-7 flex items-center justify-between gap-6 text-left group"
                >
                  <span className="text-[18px] sm:text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                    {item.q}
                  </span>
                  <span
                    className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? "border-[var(--mw-gold)] bg-[var(--mw-gold-soft)] text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)] rotate-45"
                        : "border-[var(--mw-border)] text-[var(--mw-ink-muted)] group-hover:text-[var(--mw-ink)] group-hover:border-[var(--mw-border-strong)]"
                    }`}
                    aria-hidden="true"
                  >
                    <Plus className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-7 pr-10 max-w-[660px] text-[15.5px] leading-[1.68] text-[var(--mw-ink-muted)]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
