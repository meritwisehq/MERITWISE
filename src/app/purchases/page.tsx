import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Purchases & Receipts" };

export default async function PurchasesPage() {
  const user = await getCurrentUser();
  let orders: Array<{
    id: string;
    order_number: string;
    status: string;
    payable_amount_paise: number;
    currency: string;
    razorpay_order_id: string | null;
    certificate_name_snapshot: string;
    created_at: string;
    courseTitle: string;
    courseSlug: string | null;
    paymentId: string | null;
    method: string | null;
    capturedAt: string | null;
  }> = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data: orderRows } = await supabase
        .from("orders")
        .select(
          "id, order_number, status, payable_amount_paise, currency, razorpay_order_id, certificate_name_snapshot, created_at, course_version_id"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const orderIds = (orderRows ?? []).map((o) => String(o.id));
      const cvIds = Array.from(new Set((orderRows ?? []).map((o) => String(o.course_version_id))));

      const [paymentsRes, cvRes] = await Promise.all([
        orderIds.length
          ? supabase
              .from("payments")
              .select("order_id, provider_payment_id, method, captured_at")
              .in("order_id", orderIds)
          : Promise.resolve({ data: [] }),
        cvIds.length
          ? supabase.from("course_versions").select("id, course_id").in("id", cvIds)
          : Promise.resolve({ data: [] }),
      ]);

      const courseIds = Array.from(new Set((cvRes.data ?? []).map((v) => String(v.course_id))));
      const coursesRes = courseIds.length
        ? await supabase.from("courses").select("id, title, slug").in("id", courseIds)
        : { data: [] };

      const paymentByOrder = new Map(
        (paymentsRes.data ?? []).map((p) => [String(p.order_id), p])
      );
      const courseIdByCv = new Map(
        (cvRes.data ?? []).map((v) => [String(v.id), String(v.course_id)])
      );
      const courseById = new Map(
        (coursesRes.data ?? []).map((c) => [String(c.id), c])
      );

      orders = (orderRows ?? []).map((o) => {
        const pay = paymentByOrder.get(String(o.id));
        const courseId = courseIdByCv.get(String(o.course_version_id));
        const course = courseId ? courseById.get(courseId) : undefined;
        return {
          id: String(o.id),
          order_number: String(o.order_number),
          status: String(o.status),
          payable_amount_paise: Number(o.payable_amount_paise),
          currency: String(o.currency),
          razorpay_order_id: o.razorpay_order_id ? String(o.razorpay_order_id) : null,
          certificate_name_snapshot: String(o.certificate_name_snapshot),
          created_at: String(o.created_at),
          courseTitle: course?.title ? String(course.title) : "MERITWISE Course",
          courseSlug: course?.slug ? String(course.slug) : null,
          paymentId: pay?.provider_payment_id ? String(pay.provider_payment_id) : null,
          method: pay?.method ? String(pay.method) : null,
          capturedAt: pay?.captured_at ? String(pay.captured_at) : null,
        };
      });
    }
  }

  return (
    <StudentShell
      title="Purchases & receipts"
      subtitle="Verified INR course enrollment orders, payment references, and receipt records."
    >
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to view your purchase history and receipts.
          </p>
          <Link
            href="/login?next=/purchases"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : orders.length === 0 ? (
        <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
          No orders recorded for this account yet. Completed course enrollment receipts appear here
          automatically once payment is verified.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
                  <span className="font-mono text-[var(--mw-ink-subtle)]">
                    {order.order_number}
                  </span>
                  <span className="inline-flex items-center gap-1 capitalize font-medium text-[var(--mw-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {order.status.replace("_", " ")}
                  </span>
                  {order.method && (
                    <span className="text-[var(--mw-ink-subtle)] uppercase">{order.method}</span>
                  )}
                </div>
                <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">
                  {order.courseTitle}
                </h2>
                <p className="text-[13px] text-[var(--mw-ink-muted)]">
                  Certificate name: <span className="text-[var(--mw-ink)]">{order.certificate_name_snapshot}</span>
                  {" · "}
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }).format(new Date(order.capturedAt ?? order.created_at))}
                </p>
                {order.paymentId && (
                  <p className="font-mono text-[12px] text-[var(--mw-ink-subtle)]">
                    Payment ID: {order.paymentId}
                  </p>
                )}
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                <p className="text-[22px] font-medium tabular tracking-[-0.02em] text-[var(--mw-ink)]">
                  {formatINR(order.payable_amount_paise)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {order.courseSlug && (
                    <Link
                      href={`/course/${order.courseSlug}`}
                      className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
                    >
                      Open course
                    </Link>
                  )}
                  <a
                    href={`/api/orders/${encodeURIComponent(order.order_number)}/receipt`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium hover:bg-[var(--mw-bg-alt)] transition-colors"
                  >
                    Print / Save PDF
                  </a>
                  <Link
                    href={`/purchases/${encodeURIComponent(order.order_number)}`}
                    className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[13px] font-medium"
                  >
                    Receipt
                  </Link>
                  <Link
                    href="/help#contact"
                    className="inline-flex items-center justify-center min-h-[40px] px-3 text-[12.5px] underline text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)]"
                  >
                    Order help
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </StudentShell>
  );
}
