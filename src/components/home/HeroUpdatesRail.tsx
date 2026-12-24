"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Bell, BookOpen, Check, Copy, Megaphone, Tag, X } from "lucide-react";
import { MeritwiseAccent } from "@/components/brand/MeritwiseAccent";
import { cn } from "@/lib/utils";

type RailTab = "offers" | "updates" | "announcements";

const TABS: {
  id: RailTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: "offers", label: "Offers", icon: Tag },
  { id: "updates", label: "Course updates", icon: BookOpen },
  { id: "announcements", label: "Announcements", icon: Megaphone },
];

export function HeroUpdatesRail() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<RailTab>("offers");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("MERIT20");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="fixed right-0 top-1/2 -translate-y-1/2 z-30 hidden sm:flex items-center gap-2.5 no-print"
      aria-label="Updates and announcements"
    >
      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key="panel"
            initial={{ opacity: 0, x: 18, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-[304px] rounded-[20px] p-5 text-[#F7F7F5] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.45)] border border-white/[0.14]"
            style={{
              background:
                "linear-gradient(160deg, rgba(44, 41, 36, 0.88) 0%, rgba(28, 27, 25, 0.9) 100%)",
              backdropFilter: "blur(24px) saturate(150%)",
              WebkitBackdropFilter: "blur(24px) saturate(150%)",
            }}
          >
            <AnimatePresence mode="wait">
              {activeTab === "offers" && (
                <motion.div
                  key="offers"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D8BE7A]">
                    <MeritwiseAccent className="h-[6px] w-auto" />
                    <span>Offers</span>
                  </p>
                  <h3 className="text-[17px] font-medium tracking-[-0.02em] leading-[1.25] text-[#FAF9F6]">
                    A little more for your learning.
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-white/70">
                    Save 20% on eligible courses for a limited period.
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-[12px] bg-black/35 border border-white/[0.08] px-3 py-2">
                    <code className="font-mono text-[13px] font-medium tracking-[0.1em] text-[#E8D5A3]">
                      MERIT20
                    </code>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold text-[#18140C] transition-all active:scale-95"
                      style={{
                        background:
                          "linear-gradient(135deg, #F0DFAF 0%, #D4B263 58%, #B48E3F 100%)",
                      }}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3" strokeWidth={2.5} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" strokeWidth={2} />
                          Copy code
                        </>
                      )}
                    </button>
                  </div>
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#E8D5A3] hover:text-[#F4E6BF] transition-colors pt-0.5"
                  >
                    <span>Explore courses</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </motion.div>
              )}

              {activeTab === "updates" && (
                <motion.div
                  key="updates"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D8BE7A]">
                    <MeritwiseAccent className="h-[6px] w-auto" />
                    <span>Course updates</span>
                  </p>
                  <h3 className="text-[17px] font-medium tracking-[-0.02em] leading-[1.25] text-[#FAF9F6]">
                    Something new to explore.
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-white/70">
                    Discover our latest additions to the course catalogue.
                  </p>
                  <Link
                    href="/courses"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#E8D5A3] hover:text-[#F4E6BF] transition-colors pt-1"
                  >
                    <span>View courses</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </motion.div>
              )}

              {activeTab === "announcements" && (
                <motion.div
                  key="announcements"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <p className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#D8BE7A]">
                    <MeritwiseAccent className="h-[6px] w-auto" />
                    <span>Announcements</span>
                  </p>
                  <h3 className="text-[17px] font-medium tracking-[-0.02em] leading-[1.25] text-[#FAF9F6]">
                    Built for verifiable merit.
                  </h3>
                  <p className="text-[13px] leading-[1.55] text-white/70">
                    Every completed course unlocks a permanent QR-verifiable credential link for
                    employers and institutions.
                  </p>
                  <Link
                    href="/updates"
                    className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#E8D5A3] hover:text-[#F4E6BF] transition-colors pt-1"
                  >
                    <span>All updates</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-edge smoked glass vertical rail */}
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="rail-collapsed"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open offers and course updates"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.2 }}
            className="w-[34px] h-[54px] rounded-l-full flex items-center justify-center text-[#F5E8C5] border border-r-0 border-white/[0.18] shadow-[0_12px_30px_-10px_rgba(0,0,0,0.4)] hover:w-[38px] transition-all"
            style={{
              background:
                "linear-gradient(180deg, rgba(66, 62, 56, 0.72) 0%, rgba(40, 38, 35, 0.78) 100%)",
              backdropFilter: "blur(20px) saturate(150%)",
              WebkitBackdropFilter: "blur(20px) saturate(150%)",
            }}
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
          </motion.button>
        ) : (
          <motion.div
            key="rail-expanded"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.22 }}
            className="rounded-l-[22px] py-3 px-2 flex flex-col items-center gap-2.5 border border-r-0 border-white/[0.16] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(64, 60, 54, 0.82) 0%, rgba(36, 34, 31, 0.86) 100%)",
              backdropFilter: "blur(22px) saturate(150%)",
              WebkitBackdropFilter: "blur(22px) saturate(150%)",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close updates rail"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" strokeWidth={1.8} />
            </button>

            <div className="w-5 h-px bg-white/15" aria-hidden="true" />

            {TABS.map(({ id, label, icon: Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-label={label}
                  aria-pressed={isActive}
                  title={label}
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95",
                    isActive
                      ? "text-[#19140B] shadow-[0_4px_14px_rgba(212,178,99,0.4)]"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  )}
                  style={
                    isActive
                      ? {
                          background:
                            "linear-gradient(135deg, #F0DFAF 0%, #D4B263 58%, #B48E3F 100%)",
                        }
                      : undefined
                  }
                >
                  <Icon className="w-4 h-4" strokeWidth={1.8} />
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
