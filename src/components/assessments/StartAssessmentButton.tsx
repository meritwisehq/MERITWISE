"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight } from "lucide-react";

export function StartAssessmentButton({ courseSlug }: { courseSlug: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onStart = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseSlug }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: { attemptId?: string };
        error?: { message?: string };
      };
      if (!res.ok || !json.ok || !json.data?.attemptId) {
        setError(json.error?.message || "Unable to start assessment right now.");
      } else {
        router.push(`/attempt/${encodeURIComponent(json.data.attemptId)}`);
      }
    } catch {
      setError("Network error while starting assessment. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      {error && (
        <div
          role="alert"
          className="rounded-[14px] border border-[var(--mw-gold)]/45 bg-[var(--mw-gold-soft)] p-4 text-[13.5px] text-[var(--mw-ink)] flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-[var(--mw-deep-gold)] shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      <button
        type="button"
        onClick={onStart}
        disabled={loading}
        className="min-h-[46px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14.5px] inline-flex items-center gap-2 disabled:opacity-60"
      >
        {loading ? "Preparing assessment…" : "Start final assessment"}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
