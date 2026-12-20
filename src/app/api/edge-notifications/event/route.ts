import { z } from "zod";
import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const eventSchema = z.object({
  notification_id: z.string().uuid(),
  event_type: z.enum(["impression", "open", "click", "coupon_copy"]),
});

/**
 * Privacy-safe aggregate engagement tracking for Edge Notifications.
 * Stores ZERO personal information, email, IP, or user IDs.
 */
export async function POST(request: Request) {
  try {
    const parsed = eventSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) return NextResponse.json({ ok: true, recorded: false });

    let actorKind: "anonymous" | "authenticated" = "anonymous";
    const ssr = await createServerSupabaseClient();
    if (ssr) {
      const { data } = await ssr.auth.getUser();
      if (data.user) actorKind = "authenticated";
    }

    // Coarse hourly bucket for privacy-safe analytics aggregation
    const now = new Date();
    const bucket = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(now.getUTCDate()).padStart(2, "0")}`;

    await adminDb.from("edge_notification_events").insert({
      notification_id: parsed.data.notification_id,
      event_type: parsed.data.event_type,
      actor_kind: actorKind,
      session_bucket: bucket,
    });

    return NextResponse.json({ ok: true, recorded: true });
  } catch {
    return NextResponse.json({ ok: true, recorded: false });
  }
}
