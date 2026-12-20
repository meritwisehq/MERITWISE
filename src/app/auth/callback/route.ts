import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/env";
import { safeLocalPath } from "@/lib/utils";

/**
 * Official @supabase/ssr App Router OAuth callback handler.
 * Handles Google cancellation cleanly, validates redirect targets against open redirects,
 * exchanges PKCE code for session cookies, and ensures the learner profile exists without
 * ever overwriting a manually confirmed certificate name.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code");
  const nextPath = safeLocalPath(searchParams.get("next"), "/dashboard");

  if (oauthError) {
    const mapped = oauthError === "access_denied" ? "cancelled" : "auth_callback_failed";
    return NextResponse.redirect(`${origin}/login?error=${mapped}&next=${encodeURIComponent(nextPath)}`);
  }

  const { url, publishableKey, isPublicConfigured } = getSupabaseConfig();
  if (!code || !isPublicConfigured) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const redirectUrl = `${origin}${nextPath}`;
  const response = NextResponse.redirect(redirectUrl);

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    console.error("[auth/callback] exchangeCodeForSession failed:", error?.message);
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  // Idempotent learner profile initialization — never overwrites confirmed certificate_name.
  try {
    const user = data.user;
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("user_id, display_name, certificate_name")
      .eq("user_id", user.id)
      .maybeSingle();

    const metaName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name.trim()
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name.trim()
          : "";

    if (!existingProfile) {
      await supabase.from("profiles").insert({
        user_id: user.id,
        display_name: metaName || null,
        certificate_name: null,
      });
    } else if (!existingProfile.display_name && metaName) {
      await supabase
        .from("profiles")
        .update({ display_name: metaName })
        .eq("user_id", user.id);
    }
  } catch {
    // Non-fatal: profile creation may also be handled by DB trigger or later update
  }

  return response;
}
