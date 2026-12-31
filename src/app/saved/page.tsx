import React from "react";
import Link from "next/link";
import { StudentShell } from "@/components/layout/StudentShell";
import { EmptyState } from "@/components/ui/EmptyState";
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
        <EmptyState
          title="Sign in to view saved courses"
          description="Your bookmarked courses stay synchronized across devices when signed in with Google."
          actionLabel="Continue with Google"
          actionHref="/login?next=/saved"
        />
      ) : savedCourses.length === 0 ? (
        <EmptyState
          title="No saved courses yet"
          description="Tap the bookmark icon on any course card or detail page to keep it ready here."
          actionLabel="Browse courses"
          actionHref="/courses"
        />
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
