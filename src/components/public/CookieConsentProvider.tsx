"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { X } from "lucide-react";

const STORAGE_KEY = "mw-cookie-consent-v1";

export interface CookieChoice {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  decidedAt: string;
}

interface CookieConsentContextValue {
  choice: CookieChoice | null;
  openDialog: () => void;
  closeDialog: () => void;
  acceptAll: () => void;
  rejectOptional: () => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    return {
      choice: null,
      openDialog: () => {},
      closeDialog: () => {},
      acceptAll: () => {},
      rejectOptional: () => {},
    };
  }
  return ctx;
}

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState<CookieChoice | null>(null);
  const [open, setOpen] = useState(false);
  const [prefToggle, setPrefToggle] = useState(false);
  const [analyticsToggle, setAnalyticsToggle] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CookieChoice;
        setChoice(parsed);
        setPrefToggle(Boolean(parsed.preferences));
        setAnalyticsToggle(Boolean(parsed.analytics));
      }
    } catch {
      // If storage is unavailable, optional tools stay strictly off.
    }
  }, []);

  const persistChoice = useCallback((next: Omit<CookieChoice, "essential" | "decidedAt">) => {
    const record: CookieChoice = {
      essential: true,
      preferences: next.preferences,
      analytics: next.analytics,
      decidedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      document.cookie = `mw_consent=${encodeURIComponent(
        JSON.stringify({ p: record.preferences ? 1 : 0, a: record.analytics ? 1 : 0 })
      )}; path=/; max-age=${60 * 60 * 24 * 180}; SameSite=Lax`;
      setChoice(record);
      setPrefToggle(record.preferences);
      setAnalyticsToggle(record.analytics);
      setStatusMessage("Your choices have been saved on this browser.");
    } catch {
      setStatusMessage("Your choices could not be saved. Optional tools remain off.");
    }
  }, []);

  const acceptAll = useCallback(() => {
    persistChoice({ preferences: true, analytics: true });
    setOpen(false);
  }, [persistChoice]);

  const rejectOptional = useCallback(() => {
    persistChoice({ preferences: false, analytics: false });
    setOpen(false);
  }, [persistChoice]);

  return (
    <CookieConsentContext.Provider
      value={{
        choice,
        openDialog: () => {
          setStatusMessage(null);
          setOpen(true);
        },
        closeDialog: () => setOpen(false),
        acceptAll,
        rejectOptional,
      }}
    >
      {children}

      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mw-cookie-dialog-title"
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        >
          <div className="w-full max-w-lg rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="mw-cookie-dialog-title"
                  className="text-[20px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]"
                >
                  Your privacy choices
                </h2>
                <p className="text-[13.5px] leading-[1.6] text-[var(--mw-ink-muted)]">
                  Essential storage keeps the service working. Choose whether to allow optional
                  preferences and analytics. You can change your choice in the footer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close privacy choices"
                className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center text-[var(--mw-ink-muted)] hover:bg-[var(--mw-ink)]/[0.06]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[var(--mw-border)] border-y border-[var(--mw-border)]">
              <div className="py-3.5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[14px] font-medium text-[var(--mw-ink)]">Essential storage</p>
                  <p className="text-[12.5px] text-[var(--mw-ink-muted)]">
                    Required for sign-in sessions, security, and saving your privacy choice. Always active.
                  </p>
                </div>
                <span className="text-[12px] font-medium text-[var(--mw-ink-subtle)] shrink-0">
                  Always on
                </span>
              </div>

              <label className="py-3.5 flex items-start justify-between gap-4 cursor-pointer">
                <span>
                  <span className="block text-[14px] font-medium text-[var(--mw-ink)]">
                    Optional preferences
                  </span>
                  <span className="block text-[12.5px] text-[var(--mw-ink-muted)]">
                    Remembers non-essential display conveniences across visits.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={prefToggle}
                  onChange={(e) => setPrefToggle(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[#78591F]"
                />
              </label>

              <label className="py-3.5 flex items-start justify-between gap-4 cursor-pointer">
                <span>
                  <span className="block text-[14px] font-medium text-[var(--mw-ink)]">
                    Optional analytics
                  </span>
                  <span className="block text-[12.5px] text-[var(--mw-ink-muted)]">
                    Remains off unless you explicitly opt in. Never runs during payments, assessments, or credential lookups.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={analyticsToggle}
                  onChange={(e) => setAnalyticsToggle(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[#78591F]"
                />
              </label>
            </div>

            {statusMessage && (
              <p role="status" className="text-[12.5px] text-[var(--mw-ink-muted)]">
                {statusMessage}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={rejectOptional}
                className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium text-[var(--mw-ink)] hover:bg-[var(--mw-ink)]/[0.04]"
              >
                Reject optional cookies
              </button>
              <button
                type="button"
                onClick={acceptAll}
                className="min-h-[44px] px-4 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium hover:opacity-90"
              >
                Accept optional cookies
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                persistChoice({ preferences: prefToggle, analytics: analyticsToggle });
                setOpen(false);
              }}
              className="w-full min-h-[44px] rounded-full text-[13.5px] font-medium text-[var(--mw-ink)] underline underline-offset-4"
            >
              Save my choices
            </button>
          </div>
        </div>
      )}
    </CookieConsentContext.Provider>
  );
}
