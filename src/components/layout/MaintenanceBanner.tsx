import React from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";

/**
 * Global site-wide maintenance banner backed by public.site_settings ('maintenance_mode').
 * Renders nothing when disabled or unconfigured.
 */
export async function MaintenanceBanner() {
  let enabled = false;
  let message =
    "Scheduled maintenance is underway. Existing enrollments and earned certificates remain available.";

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "maintenance_mode")
      .maybeSingle();

    if (data?.value && typeof data.value === "object") {
      const v = data.value as { enabled?: unknown; message?: unknown };
      enabled = v.enabled === true;
      if (typeof v.message === "string" && v.message.trim()) {
        message = v.message.trim();
      }
    }
  } catch {
    return null;
  }

  if (!enabled) return null;

  return (
    <div
      role="status"
      className="relative z-50 w-full bg-[#111111] text-[#F7F5EF] border-b border-[var(--mw-gold)]/40 px-4 py-2.5 text-center text-[13px] font-medium"
    >
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--mw-gold)] mr-2 align-middle" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
