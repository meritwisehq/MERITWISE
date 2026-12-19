import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { calculatePrice } from "@/lib/domain/pricing";
import { getCurrentUser } from "@/lib/supabase/server";

const orderSchema = z.object({
  courseSlug: z.string().min(2).max(160),
  certificateName: z.string().trim().min(2).max(120),
  couponCode: z.string().trim().max(40).optional(),
  acceptedTerms: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Please sign in with Google before starting checkout.", 401);
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Please confirm your certificate name and accept the terms.", 400);
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) {
      throw new AppError("NOT_FOUND", "Course not found.", 404);
    }

    const pricing = calculatePrice({
      baseAmountPaise: course.certificationFeePaise,
      courseId: course.id,
    });
    if (!pricing.ok) {
      throw new AppError("VALIDATION_ERROR", pricing.error, 400);
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Razorpay test credentials are not configured. No charge has been created and no access has been granted.",
        503
      );
    }

    // Create real Razorpay order server-side via official Orders API
    const receipt = `mw_${Date.now()}`;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: pricing.data.payableAmountPaise,
        currency: "INR",
        receipt,
        notes: { course_slug: course.slug, user_id: user.id },
      }),
    });

    if (!rzpRes.ok) {
      throw new AppError("INTERNAL_ERROR", "Unable to create Razorpay order. Please retry shortly.", 502);
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    return apiSuccess({
      razorpayKeyId: keyId,
      razorpayOrderId: rzpOrder.id,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency,
      breakdown: pricing.data,
    });
  } catch (err) {
    return apiError(err);
  }
}
