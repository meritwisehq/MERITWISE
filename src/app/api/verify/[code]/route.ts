import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const normalized = code.trim().toUpperCase();

  const headers = {
    "Cache-Control": "no-store, max-age=0",
    "X-Robots-Tag": "noindex, nofollow",
  };

  if (!/^MW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized)) {
    return NextResponse.json(
      { ok: true, data: { status: "invalid", code: normalized, message: "Credential ID format is invalid." } },
      { status: 404, headers }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: true,
        data: {
          status: "unavailable",
          code: normalized,
          message: "Certificate verification is temporarily unavailable. Please try again shortly.",
        },
      },
      { status: 503, headers }
    );
  }

  const { data, error } = await supabase.rpc("mw_verify_credential", { code_input: normalized });
  if (error) {
    return NextResponse.json(
      { ok: false, data: { status: "unavailable", code: normalized } },
      { status: 503, headers }
    );
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return NextResponse.json(
      { ok: true, data: { status: "invalid", code: normalized, message: "No issued credential matches this ID." } },
      { status: 404, headers }
    );
  }

  return NextResponse.json({ ok: true, data: row }, { status: 200, headers });
}
