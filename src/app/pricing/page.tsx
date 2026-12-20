import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicPage } from "@/lib/content/public-pages";
import { PublicPageLayout } from "@/components/public/PublicPageLayout";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Course pricing",
  description: "One-time INR pricing covering full course materials, included assessments, reattempts, and certificate upon passing.",
  alternates: { canonical: "/pricing" },
};

export default async function PricingPage() {
  const page = getPublicPage("/pricing")!;
  const [{ courses }, user] = await Promise.all([getPublishedCourses(), getCurrentUser()]);

  const enrolledIds = new Set<string>();
  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user.id)
        .eq("access_status", "active");
      for (const row of data ?? []) enrolledIds.add(String(row.course_id));
    }
  }

  return (
    <PublicPageLayout
      page={page}
      eyebrow="Pricing"
      afterLeadSlot={
        courses.length === 0 ? (
          <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] p-8 text-center text-[15px] text-[var(--mw-ink-muted)]">
            There are no courses open for enrolment at the moment.
          </div>
        ) : (
          <div className="rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 border-b border-[var(--mw-border)] text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--mw-ink-subtle)]">
              <div className="col-span-4">Course</div>
              <div className="col-span-2">Access period</div>
              <div className="col-span-3">Included</div>
              <div className="col-span-1 text-right">Price</div>
              <div className="col-span-2 text-right">Action</div>
            </div>
            <ul className="divide-y divide-[var(--mw-border)]">
              {courses.map((c) => {
                const isOwned = enrolledIds.has(c.id);
                const purchasable =
                  c.status === "published" && c.enrollmentEnabled && c.sellingPricePaise !== null;
                return (
                  <li
                    key={c.id}
                    className="p-5 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 md:items-center"
                  >
                    <div className="md:col-span-4 space-y-0.5">
                      <Link
                        href={`/course/${c.slug}`}
                        className="text-[16px] font-medium text-[var(--mw-ink)] hover:underline underline-offset-4"
                      >
                        {c.title}
                      </Link>
                      <p className="text-[13px] text-[var(--mw-ink-subtle)]">{c.categoryName}</p>
                    </div>
                    <div className="md:col-span-2 text-[13.5px] text-[var(--mw-ink-muted)]">
                      {c.accessValidity || "Shown at checkout"}
                    </div>
                    <div className="md:col-span-3 text-[13px] text-[var(--mw-ink-muted)]">
                      Lessons, resources, assessment &amp; certificate on passing
                    </div>
                    <div className="md:col-span-1 md:text-right text-[16px] font-medium tabular text-[var(--mw-ink)]">
                      {c.sellingPricePaise !== null ? formatINR(c.sellingPricePaise) : "—"}
                    </div>
                    <div className="md:col-span-2 md:text-right">
                      {isOwned ? (
                        <Link
                          href={`/course/${c.slug}`}
                          className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium gap-1.5"
                        >
                          Continue learning <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : purchasable ? (
                        <Link
                          href={`/checkout/${c.slug}`}
                          className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13px] font-medium"
                        >
                          Enrol now
                        </Link>
                      ) : (
                        <span className="text-[12.5px] text-[var(--mw-ink-subtle)]">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )
      }
    />
  );
}
