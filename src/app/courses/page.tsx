import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getCategories, getPublishedCourses, getSchools } from "@/lib/data/catalogue-source";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { CourseCatalogClient } from "@/components/courses/CourseCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Explore Courses",
  description:
    "Browse curated certification programs across MERITWISE academic schools. All courses and details are dynamically managed.",
  alternates: { canonical: "/courses" },
};

export default async function CoursesPage() {
  const [{ courses, isLiveDatabase }, categories, schools, user] = await Promise.all([
    getPublishedCourses(),
    getCategories(),
    getSchools(),
    getCurrentUser(),
  ]);

  let initialSavedIds: string[] = [];
  if (user) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("wishlists")
        .select("course_id")
        .eq("user_id", user.id);
      initialSavedIds = (data ?? []).map((row) => String(row.course_id));
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="max-w-[680px] mb-12 sm:mb-14 space-y-4">
        <h1
          className="font-medium tracking-[-0.045em] leading-[1.02] text-[var(--mw-ink)]"
          style={{ fontSize: "clamp(38px, 5vw, 66px)" }}
        >
          Courses.
        </h1>
        <p className="text-[16.5px] sm:text-[18px] leading-[1.58] text-[var(--mw-ink-muted)]">
          Explore structured programs across our schools of Technology, Electronics &amp;
          Semiconductors, and Business &amp; Management.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-bg-alt)] animate-pulse" />
        }
      >
        <CourseCatalogClient
          courses={courses}
          categories={categories}
          schools={schools}
          isLiveDatabase={isLiveDatabase}
          initialSavedIds={initialSavedIds}
          isSignedIn={Boolean(user)}
        />
      </Suspense>
    </div>
  );
}
