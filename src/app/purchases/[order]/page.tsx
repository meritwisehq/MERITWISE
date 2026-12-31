import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Receipt, ShieldCheck } from "lucide-react";
import { StudentShell } from "@/components/layout/StudentShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { formatDateIST, formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Order Receipt",
  robots: { index: false, follow: false },
};

export default async function PurchaseOrderDetailPage({
  params,
}: {
  params: Promise<{ order: string }>;
}) {
  const { order: orderRef } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/purchases/${orderRef}`)}`);
  }

  const supabase = await createServerSupabaseClient();
  let order: {
    id: string;
    order_number: string;
    razorpay_order_id: string | null;
    course_version_id: string | null;
    status: string;
    base_amount_paise: number;
    discount_paise: number;
    tax_paise: number;
    payable_amount_paise: number;
    currency: string;
    coupon_code: string | null;
    certificate_name_snapshot: string;
    created_at: string;
  } | null = null;
  let courseTitle = "MERITWISE Course Enrollment";
  let courseSlug: string | null = null;
  let paymentId: string | null = null;

  if (supabase) {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderRef);
    const q = supabase
      .from("orders")
      .select(
        "id, order_number, razorpay_order_id, course_version_id, status, base_amount_paise, discount_paise, tax_paise, payable_amount_paise, currency, coupon_code, certificate_name_snapshot, created_at"
      )
      .eq("user_id", user.id);

    const { data } = isUuid
      ? await q.eq("id", orderRef).maybeSingle()
      : await q.eq("order_number", orderRef).maybeSingle();
    order = data;

    if (order) {
      const [{ data: pay }, cvRes] = await Promise.all([
        supabase
          .from("payments")
          .select("provider_payment_id")
          .eq("order_id", order.id)
          .order("captured_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        order.course_version_id
          ? supabase.from("course_versions").select("course_id").eq("id", order.course_version_id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);
      if (pay?.provider_payment_id) paymentId = String(pay.provider_payment_id);
      if (cvRes.data?.course_id) {
        const { data: c } = await supabase
          .from("courses")
          .select("slug, title")
          .eq("id", cvRes.data.course_id)
          .maybeSingle();
        if (c) {
          courseTitle = String(c.title);
          courseSlug = String(c.slug);
        }
      }
    }
  }

  if (!order) {
    return (
      <StudentShell title="Order Receipt" subtitle="Verified INR payment summary and references.">
        <EmptyState
          title="Order not found"
          description="We could not locate an order with that reference under your signed-in account."
          actionLabel="Back to purchases"
          actionHref="/purchases"
        />
      </StudentShell>
    );
  }

  return (
    <StudentShell title="Order Receipt" subtitle={`Reference ${order.order_number}`}>
      <div className="space-y-6 max-w-[760px]">
        <Link
          href="/purchases"
          className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--mw-ink-muted)] hover:text-[var(--mw-ink)] print:hidden"
        >
          <ArrowLeft className="w-4 h-4" /> All purchases
        </Link>

        <section className="mw-surface rounded-[26px] p-7 sm:p-9 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--mw-border)] pb-5">
            <div className="space-y-1">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-[var(--mw-deep-gold)] dark:text-[var(--mw-champagne)]">
                <Receipt className="w-3.5 h-3.5" /> MERITWISE Receipt
              </p>
              <h2 className="text-[22px] sm:text-[26px] font-medium tracking-[-0.02em] text-[var(--mw-ink)]">
                {courseTitle}
              </h2>
              <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
                {formatDateIST(order.created_at)} · Status:{" "}
                <span className="capitalize font-medium text-[var(--mw-ink)]">{order.status}</span>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[12px] uppercase tracking-wider text-[var(--mw-ink-subtle)]">
                Total ({order.currency})
              </p>
              <p className="text-[26px] font-semibold text-[var(--mw-ink)] tabular">
                {formatINR(order.payable_amount_paise)}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
            <div>
              <dt className="text-[var(--mw-ink-subtle)]">Order Number</dt>
              <dd className="font-mono text-[var(--mw-ink)] mt-0.5">{order.order_number}</dd>
            </div>
            <div>
              <dt className="text-[var(--mw-ink-subtle)]">Certificate Name</dt>
              <dd className="font-medium text-[var(--mw-ink)] mt-0.5">
                {order.certificate_name_snapshot}
              </dd>
            </div>
            {order.razorpay_order_id && (
              <div>
                <dt className="text-[var(--mw-ink-subtle)]">Razorpay Order ID</dt>
                <dd className="font-mono text-[var(--mw-ink)] mt-0.5">{order.razorpay_order_id}</dd>
              </div>
            )}
            {paymentId && (
              <div>
                <dt className="text-[var(--mw-ink-subtle)]">Payment ID</dt>
                <dd className="font-mono text-[var(--mw-ink)] mt-0.5">{paymentId}</dd>
              </div>
            )}
          </dl>

          <div className="border-t border-[var(--mw-border)] pt-5 space-y-2 text-[14px] tabular">
            <div className="flex justify-between">
              <span className="text-[var(--mw-ink-muted)]">Course price</span>
              <span className="text-[var(--mw-ink)]">{formatINR(order.base_amount_paise)}</span>
            </div>
            {order.discount_paise > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--mw-ink-muted)]">
                  Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                </span>
                <span className="text-[var(--mw-success)]">
                  −{formatINR(order.discount_paise)}
                </span>
              </div>
            )}
            {order.tax_paise > 0 && (
              <div className="flex justify-between">
                <span className="text-[var(--mw-ink-muted)]">Taxes</span>
                <span className="text-[var(--mw-ink)]">{formatINR(order.tax_paise)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[var(--mw-border)] font-semibold">
              <span>Payable total</span>
              <span>{formatINR(order.payable_amount_paise)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 print:hidden">
            <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--mw-ink-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--mw-gold)]" /> Verified references only. No GST invoice implied until operator tax details are published.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`/api/orders/${encodeURIComponent(order.order_number)}/receipt`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium hover:bg-[var(--mw-bg-alt)] transition-colors"
              >
                Download A4 PDF
              </a>
              {courseSlug && order.status === "captured" && (
                <Link
                  href={`/course/${courseSlug}`}
                  className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium"
                >
                  Open course
                </Link>
              )}
              <Link
                href={`/payments/${encodeURIComponent(order.order_number)}/status`}
                className="inline-flex items-center justify-center min-h-[40px] px-5 rounded-full border border-[var(--mw-border-strong)] text-[13.5px] font-medium"
              >
                Check status
              </Link>
            </div>
          </div>
        </section>
      </div>
    </StudentShell>
  );
}
