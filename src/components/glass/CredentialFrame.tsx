"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";

interface CredentialFrameProps {
  recipientName?: string;
  courseTitle?: string;
  credentialCode?: string;
  issueDate?: string;
  classification?: string;
  signerName?: string;
  signerTitle?: string;
  isSample?: boolean;
  tilt?: boolean;
  sweep?: boolean;
  className?: string;
}

function GuillocheCorner({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className={cn("w-12 h-12 sm:w-16 sm:h-16 text-[#BD9953] pointer-events-none", className)}
      fill="none"
    >
      <path d="M4 76V20C4 11.163 11.163 4 20 4H76" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
      <path d="M12 76V24C12 17.373 17.373 12 24 12H76" stroke="currentColor" strokeOpacity="0.32" strokeWidth="0.7" />
      <circle cx="20" cy="20" r="10" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.65" />
      <circle cx="20" cy="20" r="5" stroke="currentColor" strokeOpacity="0.34" strokeWidth="0.65" />
      <path d="M20 4V36M4 20H36" stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.55" />
    </svg>
  );
}

/**
 * Unified editorial MERITWISE Certificate of Completion (A4 Landscape proportion).
 * Shared visual language across homepage preview, sample certificate, wallet & PDF.
 * Never displays technical dimensions, file specs, or functioning QRs on samples.
 */
export function CredentialFrame({
  recipientName = "Ananya Deshmukh",
  courseTitle = "Accessible Web Interfaces",
  credentialCode = "SAMPLE",
  issueDate = "14 December 2026",
  classification,
  signerName = "Academic Board",
  signerTitle = "MERITWISE Issuing Authority",
  isSample = true,
  tilt = false,
  sweep = false,
  className,
}: CredentialFrameProps) {
  return (
    <article
      aria-label={
        isSample
          ? `Sample certificate preview for ${courseTitle}`
          : `Certificate of completion for ${recipientName} in ${courseTitle}`
      }
      className={cn(
        "relative w-full sm:aspect-[297/210] rounded-[20px] overflow-hidden select-none",
        "bg-[#F9F6F0] text-[#101011]",
        "border border-[#BD9953]/60",
        "shadow-[0_32px_80px_-22px_rgba(16,16,17,0.28),0_6px_18px_-4px_rgba(146,113,57,0.14),inset_0_1px_0_rgba(255,255,255,0.9)]",
        tilt && "transition-transform duration-500 ease-out hover:rotate-0 hover:scale-[1.012] md:-rotate-[1.5deg]",
        sweep && "mw-cert-sweep",
        className
      )}
    >
      {/* Fine subtle archival paper texture gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(85% 65% at 50% 18%, rgba(255,255,255,0.72) 0%, rgba(248,245,239,0) 68%), radial-gradient(70% 50% at 50% 100%, rgba(232,213,163,0.18) 0%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* Double archival hairline frame */}
      <div className="absolute inset-2.5 sm:inset-4 border border-[#BD9953]/55 rounded-[12px] pointer-events-none" />
      <div className="absolute inset-3.5 sm:inset-5 border border-[#927139]/22 rounded-[9px] pointer-events-none" />

      {/* Guilloché corner flourishes */}
      <GuillocheCorner className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4" />
      <GuillocheCorner className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 -scale-x-100" />
      <GuillocheCorner className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 -scale-y-100" />
      <GuillocheCorner className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 -scale-x-100 -scale-y-100" />

      {/* Centered low-opacity original all-gold mark watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.045]"
        aria-hidden="true"
      >
        <img src="/brand/logo-gold.webp" alt="" className="w-[44%] max-w-[250px] object-contain" />
      </div>

      {/* Permanent SAMPLE watermark (never removable on sample previews) */}
      {isSample && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          aria-hidden="true"
        >
          <span className="-rotate-[16deg] px-6 py-1.5 rounded-full border border-[#927139]/22 text-[22px] sm:text-[30px] md:text-[36px] font-bold tracking-[0.34em] text-[#927139]/18 uppercase">
            SAMPLE
          </span>
        </div>
      )}

      {/* Balanced editorial layout */}
      <div className="relative z-10 h-full flex flex-col justify-between px-6 py-6 sm:px-11 sm:py-9 md:px-12 md:py-10 text-center">
        {/* Top brand identity */}
        <header className="flex flex-col items-center gap-1.5">
          <BrandMark variant="gold" showWordmark size="md" />
          <p className="text-[8.5px] sm:text-[10px] tracking-[0.3em] uppercase text-[#927139] font-semibold">
            Certificate of Completion
          </p>
        </header>

        {/* Center recipient & achievement */}
        <div className="py-4 sm:py-3 space-y-1.5 sm:space-y-2">
          <p className="font-editorial italic text-[12px] sm:text-[14px] text-[#55514B]">
            This certifies that
          </p>
          <h3 className="font-editorial font-semibold text-[22px] sm:text-[32px] md:text-[38px] leading-[1.1] text-[#101011] tracking-[-0.015em]">
            {recipientName}
          </h3>
          <div className="flex items-center justify-center gap-2 py-1" aria-hidden="true">
            <span className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-[#BD9953]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#BD9953]" />
            <span className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-[#BD9953]" />
          </div>
          <p className="text-[11px] sm:text-[13px] text-[#55514B] max-w-[40ch] mx-auto leading-relaxed">
            has successfully completed all coursework and met the assessment standard for
          </p>
          <p className="font-editorial font-semibold text-[16px] sm:text-[22px] md:text-[24px] leading-snug text-[#101011]">
            {courseTitle}
          </p>
          {classification && (
            <p className="inline-block text-[9px] sm:text-[10.5px] font-semibold tracking-[0.18em] uppercase text-[#927139] pt-0.5">
              Awarded with {classification}
            </p>
          )}
        </div>

        {/* Footer row: Issue Date / Signature / Embossed Seal / Verification */}
        <footer className="grid grid-cols-12 items-end gap-3 pt-3 sm:pt-4 border-t border-[#BD9953]/28 text-left">
          <div className="col-span-5 sm:col-span-4 space-y-2 min-w-0">
            <div>
              <p className="text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.18em] text-[#927139] font-semibold">
                Issued
              </p>
              <p className="text-[10px] sm:text-[12px] font-medium text-[#101011] tabular">
                {issueDate}
              </p>
            </div>
            <div>
              <p className="text-[7.5px] sm:text-[8.5px] uppercase tracking-[0.18em] text-[#927139] font-semibold">
                Credential ID
              </p>
              <p className="text-[9px] sm:text-[10.5px] font-mono font-semibold text-[#101011] truncate">
                {isSample ? "NOT ISSUED" : credentialCode}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex col-span-4 flex-col items-center text-center pb-0.5">
            <div className="w-32 border-b border-[#101011]/35 mb-1.5" />
            <p className="font-editorial text-[12px] font-semibold text-[#101011] leading-none">
              {signerName}
            </p>
            <p className="text-[8px] uppercase tracking-[0.14em] text-[#66656D] mt-1">
              {signerTitle}
            </p>
          </div>

          <div className="col-span-7 sm:col-span-4 flex items-center justify-end gap-2.5 sm:gap-3">
            {/* Embossed antique gold rosette seal */}
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex flex-col items-center justify-center shrink-0"
              style={{
                background:
                  "radial-gradient(circle at 32% 28%, #F4E6BE 0%, #D1AF68 48%, #987432 100%)",
                boxShadow:
                  "0 4px 12px rgba(146,113,57,0.28), inset 0 1px 2px rgba(255,255,255,0.65), inset 0 -1px 2px rgba(100,72,24,0.45)",
              }}
              aria-hidden="true"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#F9F6F0]/70 flex items-center justify-center">
                <span className="text-[5.5px] sm:text-[6px] font-bold tracking-[0.12em] uppercase text-[#101011]">
                  {isSample ? "SAMPLE" : "MERIT"}
                </span>
              </div>
            </div>

            {/* Verification placeholder (no valid QR on samples) */}
            <div className="flex flex-col items-center shrink-0">
              <div
                className={cn(
                  "w-11 h-11 sm:w-12 sm:h-12 rounded-[7px] border flex items-center justify-center text-center leading-tight px-1",
                  isSample
                    ? "border-[#BD9953]/55 bg-[#EFE8DA] text-[#927139]"
                    : "border-[#101011]/20 bg-white text-[#101011]"
                )}
              >
                <span className="text-[6px] sm:text-[6.5px] font-semibold tracking-wider uppercase">
                  {isSample ? "SAMPLE ONLY" : "QR VERIFY"}
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </article>
  );
}
