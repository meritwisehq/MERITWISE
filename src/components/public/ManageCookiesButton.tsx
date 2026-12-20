"use client";

import React from "react";
import { useCookieConsent } from "./CookieConsentProvider";

export function ManageCookiesButton({
  label = "Manage preferences",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const { openDialog } = useCookieConsent();
  return (
    <button
      type="button"
      onClick={openDialog}
      className={
        className ??
        "min-h-[44px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[14px] font-medium inline-flex items-center justify-center hover:opacity-90 transition-opacity"
      }
    >
      {label}
    </button>
  );
}
