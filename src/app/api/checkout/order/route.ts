import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { calculatePrice } from "@/lib/domain/pricing";
import { createRazorpayClient } from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/supabase/server";

const MIN_ORDER_PAISE = 100;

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
      throw new AppError("UNAUTHORIZED", "Please sign in before starting checkout.", 401);
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Please confirm your certificate name and accept the terms.",
        400
      );
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) {
      throw new AppError("NOT_FOUND", "Course not found.", 404);
    }

    if (course.status !== "published" || !course.enrollmentEnabled) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Enrollment is not currently open for this course.",
        400
      );
    }

    if (course.certificationFeePaise === null) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Pricing for this course has not been configured yet.",
        400
      );
    }

    const pricing = calculatePrice({
      baseAmountPaise: course.certificationFeePaise,
      courseId: course.id,
    });
    if (!pricing.ok) {
      throw new AppError("VALIDATION_ERROR", pricing.error, 400);
    }

    if (pricing.data.isComplimentary) {
      return apiSuccess({
        complimentary: true,
        order_id: null,
        amount: 0,
        currency: "INR",
        breakdown: pricing.data,
      });
    }

    if (pricing.data.payableAmountPaise < MIN_ORDER_PAISE) {
      throw new AppError(
        "VALIDATION_ERROR",
        `Minimum payable order amount is ${MIN_ORDER_PAISE} paise (₹1.00).`,
        400
      );
    }

    const rzp = createRazorpayClient();
    if (!rzp) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Online checkout is temporarily unavailable. No charge has been created.",
        503
      );
    }

    const receipt = `mw_${Date.now()}`;
    let order: { id: string; amount: string | number; currency: string };
    try {
      order = await rzp.client.orders.create({
        amount: pricing.data.payableAmountPaise,
        currency: "INR",
        receipt,
        notes: {
          course_slug: course.slug,
          user_id: user.id,
          certificate_name: parsed.data.certificateName,
        },
      });
    } catch (err: unknown) {
      const statusCode =
        err && typeof err === "object" && "statusCode" in err
          ? Number((err as { statusCode?: number }).statusCode)
          : 500;
      if (statusCode === 401) {
        throw new AppError(
          "UNAUTHORIZED",
          "Payment gateway authentication failed.",
          401
        );
      }
      throw new AppError(
        "INTERNAL_ERROR",
        "Unable to create payment order right now. Please try again shortly.",
        500
      );
    }

    return apiSuccess({
      key_id: rzp.keyId,
      order_id: order.id,
      amount: Number(order.amount),
      currency: order.currency,
      breakdown: pricing.data,
    });
  } catch (err) {
    return apiError(err);
  }
}
