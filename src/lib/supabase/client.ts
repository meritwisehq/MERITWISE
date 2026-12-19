import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/env";

export function createClient() {
  const { url, publishableKey, isPublicConfigured } = getSupabaseConfig();
  if (!isPublicConfigured) return null;
  return createBrowserClient(url, publishableKey);
}
