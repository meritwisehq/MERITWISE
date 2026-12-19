import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/env";

/**
 * Server-only privileged Supabase client.
 * NEVER import this module into any Client Component.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("SECURITY: createAdminSupabaseClient cannot run in the browser.");
  }
  const { url, secretKey, isServerConfigured } = getSupabaseConfig();
  if (!isServerConfigured) return null;
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
