import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/env";
import { safeLocalPath } from "@/lib/utils";

/**
 * Official @supabase/ssr App Router OAuth callback handler.
 * Attaches session cookies directly onto the redirect NextResponse
 * so cookies are guaranteed to persist across the 307 redirect.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = safeLocalPath(searchParams.get("next"), "/dashboard");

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

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("[auth/callback] exchangeCodeForSession failed:", error.message);
    return NextResponse.redirect(
      `${origin}/login?error=auth_callback_failed`
    );
  }

  return response;
}
