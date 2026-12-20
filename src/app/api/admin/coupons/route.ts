import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(32).regex(/^[A-Z0-9_-]+$/i, "Use letters, numbers, - or _ only."),
  discountType: z.enum(["fixed", "percent"]),
  value: z.number().positive(),
  maxDiscountPaise: z.number().int().positive().nullable().optional(),
  minOrderPaise: z.number().int().min(100).default(100),
  globalLimit: z.number().int().positive().nullable().optional(),
  perUserLimit: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  active: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireStaffSession();
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);
    const { data, error } = await adminDb
      .from("coupons")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    return apiSuccess(data ?? []);
  } catch (err) {
    return apiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const parsed = couponSchema.safeParse(await request.json());
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid coupon.", 400);
    }
    const d = parsed.data;
    // Paid-only platform rule: percent coupons cannot be 100% (never produce ₹0 totals)
    if (d.discountType === "percent" && d.value >= 100) {
      throw new AppError("VALIDATION_ERROR", "Percentage discounts must be strictly below 100%.", 400);
    }

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    const { data, error } = await adminDb
      .from("coupons")
      .insert({
        code: d.code.toUpperCase(),
        discount_type: d.discountType,
        value: d.value,
        max_discount_paise: d.maxDiscountPaise ?? null,
        min_order_paise: d.minOrderPaise,
        global_limit: d.globalLimit ?? null,
        per_user_limit: d.perUserLimit ?? null,
        expires_at: d.expiresAt ?? null,
        active: d.active,
      })
      .select("*")
      .single();

    if (error) {
      throw new AppError(
        error.code === "23505" ? "CONFLICT" : "INTERNAL_ERROR",
        error.code === "23505" ? "A coupon with that code already exists." : error.message,
        error.code === "23505" ? 409 : 500
      );
    }

    await logStaffAudit(supabase, "coupon.created", "coupon", String(data.id), { code: data.code });
    return apiSuccess(data, 201);
  } catch (err) {
    return apiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const { supabase } = await requireStaffSession();
    const { id, active } = (await request.json()) as { id?: string; active?: boolean };
    if (!id || typeof active !== "boolean") {
      throw new AppError("VALIDATION_ERROR", "Coupon ID and active state required.", 400);
    }
    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Server database key unavailable.", 503);

    const { data, error } = await adminDb
      .from("coupons")
      .update({ active })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new AppError("INTERNAL_ERROR", error.message, 500);
    await logStaffAudit(supabase, "coupon.toggled", "coupon", id, { active });
    return apiSuccess(data);
  } catch (err) {
    return apiError(err);
  }
}
