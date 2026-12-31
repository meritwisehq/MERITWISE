import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { calculatePrice, MIN_PAID_PAYABLE_PAISE, type CouponRule } from "@/lib/domain/pricing";
import { evaluateCourseReadiness } from "@/lib/domain/course-readiness";
import { createRazorpayClient } from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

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
      throw new AppError("UNAUTHORIZED", "Please sign in with Google before enrolling.", 401);
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Please confirm your certificate name and accept the enrollment terms.",
        400
      );
    }

    const course = await getCourseBySlug(parsed.data.courseSlug);
    if (!course) {
      throw new AppError("NOT_FOUND", "Course not found.", 404);
    }

    // Enforce persisted admin circuit breaker (pause_new_sales)
    const adminDbCheck = createAdminSupabaseClient();
    if (adminDbCheck) {
      const { data: salesFlag } = await adminDbCheck
        .from("site_settings")
        .select("value")
        .eq("key", "pause_new_sales")
        .maybeSingle();
      if (salesFlag?.value === true) {
        throw new AppError(
          "INTEGRATION_UNCONFIGURED",
          "New course enrollments are temporarily paused. Existing enrollments, webhooks, and earned certificates continue normally.",
          503
        );
      }
    }

    if (course.status !== "published" || !course.enrollmentEnabled) {
      throw new AppError("VALIDATION_ERROR", "Enrollment is not open for this course.", 400);
    }

    if (course.sellingPricePaise === null || course.sellingPricePaise < MIN_PAID_PAYABLE_PAISE) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Pricing for this course has not been configured for paid enrollment.",
        400
      );
    }

    const readiness = evaluateCourseReadiness(course);
    if (!readiness.readyForEnrolment) {
      throw new AppError(
        "VALIDATION_ERROR",
        "This course is still being finalized and is not ready for new enrolments yet.",
        400
      );
    }

    // Prevent duplicate purchases when student already holds active course access
    const existingAccess = await verifyCourseAccess(course.id);
    if (existingAccess.allowed && !existingAccess.isStaff) {
      throw new AppError(
        "CONFLICT",
        "You are already enrolled in this course. Continue learning from your dashboard.",
        409
      );
    }

    // Server-side coupon validation (never allows payable total to drop to zero)
    let couponRule: CouponRule | null = null;
    const adminDb = createAdminSupabaseClient();
    const cleanCode = parsed.data.couponCode?.trim().toUpperCase();
    if (cleanCode && adminDb) {
      const { data: couponRow } = await adminDb
        .from("coupons")
        .select("*")
        .eq("code", cleanCode)
        .maybeSingle();

      if (!couponRow) {
        throw new AppError("VALIDATION_ERROR", "Coupon code was not recognized.", 400);
      }

      const { count: userUses } = await adminDb
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("coupon_code", cleanCode)
        .eq("status", "captured");

      couponRule = {
        code: String(couponRow.code),
        discountType: couponRow.discount_type as "fixed" | "percent",
        value: Number(couponRow.value),
        maxDiscountPaise: couponRow.max_discount_paise !== null ? Number(couponRow.max_discount_paise) : null,
        minOrderPaise: Number(couponRow.min_order_paise ?? 0),
        courseIds: null,
        startsAt: couponRow.starts_at ? String(couponRow.starts_at) : null,
        expiresAt: couponRow.expires_at ? String(couponRow.expires_at) : null,
        globalLimit: couponRow.global_limit !== null ? Number(couponRow.global_limit) : null,
        globalUsed: Number(couponRow.global_used ?? 0),
        perUserLimit: couponRow.per_user_limit !== null ? Number(couponRow.per_user_limit) : null,
        userUsed: userUses ?? 0,
        active: Boolean(couponRow.active),
      };
    }

    const pricing = calculatePrice({
      baseAmountPaise: course.sellingPricePaise,
      courseId: course.id,
      coupon: couponRule,
      allowZeroTotal: false,
    });
    if (!pricing.ok) {
      throw new AppError("VALIDATION_ERROR", pricing.error, 400);
    }

    const rzp = createRazorpayClient();
    if (!rzp) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Online checkout is temporarily unavailable. No charge has been created.",
        503
      );
    }

    const orderNumber = `MWO-${Date.now()}`;
    let order: { id: string; amount: string | number; currency: string };
    try {
      order = await rzp.client.orders.create({
        amount: pricing.data.payableAmountPaise,
        currency: "INR",
        receipt: orderNumber,
        notes: {
          course_id: course.id,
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
        throw new AppError("UNAUTHORIZED", "Payment gateway authentication failed.", 401);
      }
      throw new AppError(
        "INTERNAL_ERROR",
        "Unable to create payment order right now. Please try again shortly.",
        500
      );
    }

    // Persist authoritative internal order record when server-role key is available
    if (adminDb) {
      let versionId = course.publishedVersionId;
      if (!versionId) {
        const { data: cv } = await adminDb
          .from("course_versions")
          .insert({
            course_id: course.id,
            version_number: 1,
            status: "published",
            learning_fee_paise: course.sellingPricePaise,
            certification_fee_paise: 0,
            currency: "INR",
            assessment_pass_percent: course.minPassPercent ?? 70,
            outcomes: course.outcomes,
            prerequisites: course.prerequisites,
            skills: course.skills,
            published_at: new Date().toISOString(),
          })
          .select("id")
          .single();
        if (cv?.id) {
          versionId = String(cv.id);
          await adminDb
            .from("courses")
            .update({ published_version_id: versionId })
            .eq("id", course.id);
        }
      }

      if (versionId) {
        await adminDb.from("orders").insert({
          order_number: orderNumber,
          idempotency_key: `order:${user.id}:${course.id}:${order.id}`,
          user_id: user.id,
          course_version_id: versionId,
          status: "created",
          base_amount_paise: pricing.data.baseAmountPaise,
          discount_paise: pricing.data.discountPaise,
          tax_paise: pricing.data.taxPaise,
          payable_amount_paise: pricing.data.payableAmountPaise,
          currency: "INR",
          coupon_code: pricing.data.appliedCouponCode,
          razorpay_order_id: order.id,
          certificate_name_snapshot: parsed.data.certificateName,
        });
      }
    }

    return apiSuccess({
      key_id: rzp.keyId,
      order_id: order.id,
      order_number: orderNumber,
      amount: Number(order.amount),
      currency: order.currency,
      breakdown: pricing.data,
    });
  } catch (err) {
    return apiError(err);
  }
}
