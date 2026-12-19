"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandMark } from "./BrandMark";

interface CredentialFrameProps {
  recipientName?: string;
  courseTitle?: string;
  credentialCode?: string;
  issueDate?: string;
  classification?: string;
  isSample?: boolean;
  tilt?: boolean;
  className?: string;
}

/**
 * Interactive A4-proportioned Ivory Credential Preview Frame (§04, §05, §10).
 * Uses the authentic all-gold MERITWISE mark, fine hairline border, watermark,
 * and permanent SAMPLE — NOT ISSUED overprint when previewing samples.
 */
export function CredentialFrame({
  recipientName = "Aarav Kulkarni",
  courseTitle = "Accessible Web Interfaces",
  credentialCode = "SAMPLE — NOT ISSUED",
  issueDate = "Preview Format",
  classification,
  isSample = true,
  tilt = false,
  className,
}: CredentialFrameProps) {
  return (
    <div
      className={cn(
        "relative w-full min-h-[268px] sm:min-h-0 sm:aspect-[297/210] rounded-[18px] overflow-hidden select-none",
        "bg-[#F8F5EF] text-[#101011] border border-[#BD9953]/65",
        "shadow-[0_28px_70px_-18px_rgba(16,16,17,0.28),0_4px_14px_-2px_rgba(146,113,57,0.16)]",
        tilt && "transition-transform duration-500 ease-out hover:rotate-0 hover:scale-[1.015] md:-rotate-[2deg]",
        className
      )}
    >
      {/* Inner delicate frame */}
      <div className="absolute inset-2.5 sm:inset-3.5 border border-[#BD9953]/40 rounded-[12px] pointer-events-none" />
      <div className="absolute inset-3.5 sm:inset-5 border border-[#927139]/18 rounded-[9px] pointer-events-none" />

      {/* Centered low-opacity authentic gold watermark */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.055]"
        aria-hidden="true"
      >
        <img src="/brand/logo-gold.webp" alt="" className="w-[46%] max-w-[260px] object-contain" />
      </div>

      {/* Permanent sample overprint */}
      {isSample && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          <span className="-rotate-[16deg] text-[18px] sm:text-[26px] md:text-[32px] font-bold tracking-[0.26em] text-[#927139]/20 uppercase whitespace-nowrap">
            SAMPLE — NOT ISSUED
          </span>
        </div>
      )}

      {/* Content */}
      <div className="relative z-10 h-full min-h-[268px] sm:min-h-0 flex flex-col justify-between p-4 sm:p-7 md:p-8 text-center">
        <div className="flex flex-col items-center gap-0.5 sm:gap-1">
          <BrandMark variant="gold" showWordmark size="sm" />
          <p className="text-[8px] sm:text-[10px] tracking-[0.24em] uppercase text-[#927139] font-semibold mt-0.5">
            Certificate of Completion
          </p>
        </div>

        <div className="my-auto py-2 sm:py-3">
          <p className="font-editorial italic text-[11px] sm:text-[13px] text-[#4A4A4E]">
            This certifies that
          </p>
          <h3 className="font-editorial font-bold text-[19px] sm:text-[30px] md:text-[34px] leading-tight text-[#101011] mt-0.5">
            {recipientName}
          </h3>
          <div className="w-20 sm:w-24 h-px bg-[#BD9953] mx-auto my-2" />
          <p className="text-[10px] sm:text-[12px] text-[#4A4A4E] max-w-[34ch] mx-auto">
            has completed all required lessons and passed the formal assessment for
          </p>
          <p className="font-editorial font-semibold text-[14px] sm:text-[20px] text-[#101011] mt-1">
            {courseTitle}
          </p>
          {classification && (
            <p className="text-[9.5px] sm:text-[11px] font-semibold tracking-wider uppercase text-[#927139] mt-1">
              {classification}
            </p>
          )}
        </div>

        <div className="flex items-end justify-between text-left gap-2 pt-2 border-t border-[#BD9953]/25">
          <div className="min-w-0">
            <p className="text-[7px] sm:text-[8px] uppercase tracking-[0.16em] text-[#927139] font-semibold">
              Issue Date
            </p>
            <p className="text-[9.5px] sm:text-[11px] font-medium text-[#101011] tabular">
              {issueDate}
            </p>
            <p className="text-[7px] sm:text-[8px] uppercase tracking-[0.16em] text-[#927139] font-semibold mt-1">
              Credential ID
            </p>
            <p className="text-[8.5px] sm:text-[10px] font-mono font-semibold text-[#101011] truncate">
              {credentialCode}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex flex-col items-center">
              <div className="w-9 h-9 rounded-full border border-[#BD9953] bg-[#F8F5EF] flex items-center justify-center shadow-inner">
                <ShieldCheck className="w-4 h-4 text-[#927139]" />
              </div>
              <span className="text-[7px] uppercase tracking-[0.16em] text-[#927139] font-semibold mt-0.5">
                {isSample ? "Preview" : "Verified"}
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-[6px] border border-[#BD9953]/60 bg-[#EEE7D9] flex items-center justify-center text-[6.5px] sm:text-[7px] font-bold text-[#927139] text-center leading-tight px-0.5">
              {isSample ? "NO VALID QR" : "QR CODE"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
