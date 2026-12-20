import crypto from "node:crypto";
import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";

const ticketSchema = z.object({
  category: z.enum([
    "account",
    "media",
    "assessment",
    "payment",
    "correction",
    "privacy",
    "grievance",
    "fraud",
    "copyright",
  ]),
  subject: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(4000),
});

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in to view your tickets.", 401);
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new AppError("INTEGRATION_UNCONFIGURED", "Database unavailable.", 503);

    const { data, error } = await supabase
      .from("support_tickets")
      .select("id, reference_code, category, subject, status, priority, created_at, updated_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ticketSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Please fill out subject and details (min 10 chars).", 400);
    }

    const referenceCode = `MW-TKT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const user = await getCurrentUser();
    const supabase = await createServerSupabaseClient();

    if (supabase) {
      await supabase.from("support_tickets").insert({
        reference_code: referenceCode,
        user_id: user?.id ?? null,
        category: parsed.data.category,
        subject: parsed.data.subject,
        description: parsed.data.description,
      });
    }

    return apiSuccess(
      {
        referenceCode,
        category: parsed.data.category,
        status: "open",
        persistedToDatabase: Boolean(supabase),
      },
      201
    );
  } catch (err) {
    return apiError(err);
  }
}
