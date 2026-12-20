"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Minus } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "Is learning on MERITWISE really free?",
    a: "Yes. Every published course, video, audio briefing, reading note, and slide deck is free to access at your own pace with no subscription.",
  },
  {
    q: "When do I pay for certification?",
    a: "Payment is strictly optional and only occurs if you choose to sit a timed assessment and earn a personalized, verifiable Certificate of Completion.",
  },
  {
    q: "How does certificate verification work?",
    a: "Every issued certificate carries a unique credential ID and scannable QR code linked to its public verification page, where employers and institutions can confirm authenticity anytime.",
  },
  {
    q: "Do I need an account to browse courses?",
    a: "No. You can explore the catalogue and read course outlines freely. Signing in with Google unlocks synced cross-device progress, personal notes, assessments, and your certificate wallet.",
  },
  {
    q: "What happens if I do not pass an assessment on the first attempt?",
    a: "You may retake the assessment after a brief review cooldown period. Your course progress remains saved so you can revisit any lesson before trying again.",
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
            Clear details on free learning, optional assessments, and credential verification.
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
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--mw-ink-muted)] group-hover:text-[var(--mw-ink)] shrink-0 transition-colors"
                    aria-hidden="true"
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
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
