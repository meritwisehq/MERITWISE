import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { verifyCourseAccess } from "@/lib/auth/course-access";
import { getCourseBySlug } from "@/lib/data/catalogue-source";
import {
  mergeRanges,
  sumCoveredSeconds,
  validatePlaybackSample,
  type TimeRange,
} from "@/lib/domain/progress";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";

const batchSchema = z.object({
  sessionId: z.string().min(4).max(100),
  seq: z.number().int().min(0),
  courseSlug: z.string().min(1).max(160).optional(),
  lessonId: z.string().min(1).max(120),
  durationSeconds: z.number().positive().max(86400),
  resumePositionSeconds: z.number().min(0).optional(),
  existingRanges: z
    .array(z.object({ start: z.number().min(0), end: z.number().min(0) }))
    .default([]),
  samples: z
    .array(
      z.object({
        prevPosition: z.number().min(0),
        nextPosition: z.number().min(0),
        elapsedWallSeconds: z.number().positive(),
        playbackRate: z.number().positive().max(4),
      })
    )
    .max(60),
});

function parseStoredRanges(raw: unknown): TimeRange[] {
  if (!Array.isArray(raw)) return [];
  const out: TimeRange[] = [];
  for (const item of raw) {
    if (
      item &&
      typeof item === "object" &&
      "start" in item &&
      "end" in item &&
      typeof item.start === "number" &&
      typeof item.end === "number" &&
      Number.isFinite(item.start) &&
      Number.isFinite(item.end) &&
      item.end > item.start
    ) {
      out.push({ start: item.start, end: item.end });
    }
  }
  return out;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new AppError(
        "UNAUTHORIZED",
        "Sign in to synchronize lesson progress to your account.",
        401
      );
    }

    const body = await request.json();
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid progress batch payload.", 400, {
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      });
    }

    const acceptedRanges: TimeRange[] = [...parsed.data.existingRanges];
    let acceptedActiveSeconds = 0;
    let rejectedCount = 0;

    for (const s of parsed.data.samples) {
      const check = validatePlaybackSample({
        prevPosition: s.prevPosition,
        nextPosition: s.nextPosition,
        elapsedWallSeconds: s.elapsedWallSeconds,
        playbackRate: s.playbackRate,
        durationSeconds: parsed.data.durationSeconds,
      });
      if (check.valid && check.range) {
        acceptedRanges.push(check.range);
        acceptedActiveSeconds += check.activeSeconds ?? 0;
      } else {
        rejectedCount++;
      }
    }

    let persisted = false;
    let merged = mergeRanges(acceptedRanges);
    let coveredSeconds = sumCoveredSeconds(merged, parsed.data.durationSeconds);
    let coverageFraction = Math.min(1, coveredSeconds / parsed.data.durationSeconds);

    // Authoritative DB union & persistence when courseSlug and enrollment are available
    if (parsed.data.courseSlug) {
      const course = await getCourseBySlug(parsed.data.courseSlug);
      const adminDb = createAdminSupabaseClient();

      if (course && adminDb) {
        const access = await verifyCourseAccess(course.id);
        const lesson = course.modules
          .flatMap((m) => m.lessons)
          .find((l) => l.id === parsed.data.lessonId || l.externalId === parsed.data.lessonId);

        if (access.allowed && access.userId && lesson) {
          const { data: enrollment } = await adminDb
            .from("enrollments")
            .select("id")
            .eq("user_id", access.userId)
            .eq("course_id", course.id)
            .eq("access_status", "active")
            .order("last_activity_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (enrollment) {
            const { data: existing } = await adminDb
              .from("lesson_progress")
              .select("covered_ranges, active_study_seconds, completed_at")
              .eq("enrollment_id", enrollment.id)
              .eq("lesson_id", lesson.id)
              .maybeSingle();

            const dbRanges = parseStoredRanges(existing?.covered_ranges);
            merged = mergeRanges([...dbRanges, ...acceptedRanges]);
            coveredSeconds = sumCoveredSeconds(merged, parsed.data.durationSeconds);
            const rawCoverage = Math.min(1, coveredSeconds / parsed.data.durationSeconds);
            coverageFraction = existing?.completed_at ? 1 : Math.min(0.999, rawCoverage);

            const nowIso = new Date().toISOString();
            const resumePos = Math.max(
              0,
              Math.min(
                parsed.data.durationSeconds,
                parsed.data.resumePositionSeconds ??
                  merged[merged.length - 1]?.end ??
                  0
              )
            );

            const { error: upsertErr } = await adminDb.from("lesson_progress").upsert(
              {
                enrollment_id: enrollment.id,
                user_id: access.userId,
                lesson_id: lesson.id,
                resume_position_seconds: Number(resumePos.toFixed(3)),
                covered_seconds: Number(coveredSeconds.toFixed(3)),
                covered_ranges: merged,
                active_study_seconds: Number(
                  (Number(existing?.active_study_seconds ?? 0) + acceptedActiveSeconds).toFixed(3)
                ),
                coverage_fraction: Number(coverageFraction.toFixed(4)),
                completed_at: existing?.completed_at ?? null,
                last_session_at: nowIso,
              },
              { onConflict: "enrollment_id,lesson_id" }
            );

            if (!upsertErr) {
              persisted = true;
              await adminDb
                .from("enrollments")
                .update({ last_lesson_id: lesson.id, last_activity_at: nowIso })
                .eq("id", enrollment.id);
            }
          }
        }
      }
    }

    return apiSuccess({
      sessionId: parsed.data.sessionId,
      seq: parsed.data.seq,
      lessonId: parsed.data.lessonId,
      coveredSeconds: Number(coveredSeconds.toFixed(3)),
      coverageFraction: Number(coverageFraction.toFixed(4)),
      activeStudySeconds: Number(acceptedActiveSeconds.toFixed(3)),
      rejectedSamples: rejectedCount,
      ranges: merged,
      persisted,
    });
  } catch (err) {
    return apiError(err);
  }
}
