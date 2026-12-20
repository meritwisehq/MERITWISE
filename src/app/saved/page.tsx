import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { getPublishedCourses } from "@/lib/data/catalogue-source";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Saved Courses" };

export default async function SavedPage() {
  const user = await getCurrentUser();
  let savedCourses: Array<{
    id: string;
    slug: string;
    title: string;
    categoryName: string;
    coverImage: string | null;
    sellingPricePaise: number | null;
  }> = [];

  if (user) {
    const supabase = await createServerSupabaseClient();
    const { courses } = await getPublishedCourses();
    const byId = new Map(courses.map((c) => [c.id, c]));

    if (supabase) {
      const { data } = await supabase
        .from("wishlists")
        .select("course_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      savedCourses = (data ?? [])
        .map((row) => byId.get(String(row.course_id)))
        .filter((c): c is NonNullable<typeof c> => Boolean(c))
        .map((c) => ({
          id: c.id,
          slug: c.slug,
          title: c.title,
          categoryName: c.categoryName,
          coverImage: c.coverImage,
          sellingPricePaise: c.sellingPricePaise,
        }));
    }
  }

  return (
    <StudentShell title="Saved & wishlist" subtitle="Courses saved for later study.">
      {!user ? (
        <div className="mw-surface rounded-[22px] p-10 text-center space-y-3">
          <p className="text-[14px] text-[var(--mw-ink-muted)]">
            Sign in with Google to view your saved courses.
          </p>
          <Link
            href="/login?next=/saved"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Continue with Google
          </Link>
        </div>
      ) : savedCourses.length === 0 ? (
        <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)] space-y-4">
          <p>No saved courses yet. Use “Save for later” on any course page to keep it here.</p>
          <Link
            href="/courses"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] font-semibold text-[14px]"
          >
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedCourses.map((c) => (
            <Link
              key={c.id}
              href={`/course/${c.slug}`}
              className="group rounded-[20px] border border-[var(--mw-border)] bg-[var(--mw-surface)] overflow-hidden block"
            >
              <div className="aspect-[16/9] bg-[var(--mw-bg-alt)] overflow-hidden">
                {c.coverImage && (
                  <img
                    src={c.coverImage}
                    alt={c.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="p-5 space-y-1">
                <p className="text-[12.5px] text-[var(--mw-ink-subtle)]">{c.categoryName}</p>
                <h2 className="text-[18px] font-medium text-[var(--mw-ink)]">{c.title}</h2>
                <p className="text-[13.5px] text-[var(--mw-ink-muted)] tabular">
                  {c.sellingPricePaise !== null ? formatINR(c.sellingPricePaise) : "Pricing TBA"}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </StudentShell>
  );
}
