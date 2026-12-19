import { z } from "zod";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { mergeRanges, sumCoveredSeconds, validatePlaybackSample } from "@/lib/domain/progress";
import { getCurrentUser } from "@/lib/supabase/server";

const batchSchema = z.object({
  sessionId: z.string().min(4).max(100),
  seq: z.number().int().min(0),
  lessonId: z.string().min(1).max(120),
  durationSeconds: z.number().positive().max(86400),
  existingRanges: z.array(z.object({ start: z.number().min(0), end: z.number().min(0) })).default([]),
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

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      throw new AppError("UNAUTHORIZED", "Sign in to synchronize lesson progress to your account.", 401);
    }

    const body = await request.json();
    const parsed = batchSchema.safeParse(body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", "Invalid progress batch payload.", 400, {
        issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
      });
    }

    const acceptedRanges = [...parsed.data.existingRanges];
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

    const merged = mergeRanges(acceptedRanges);
    const coveredSeconds = sumCoveredSeconds(merged, parsed.data.durationSeconds);
    const coverageFraction = Math.min(1, coveredSeconds / parsed.data.durationSeconds);

    return apiSuccess({
      sessionId: parsed.data.sessionId,
      seq: parsed.data.seq,
      lessonId: parsed.data.lessonId,
      coveredSeconds: Number(coveredSeconds.toFixed(3)),
      coverageFraction: Number(coverageFraction.toFixed(4)),
      activeStudySeconds: Number(acceptedActiveSeconds.toFixed(3)),
      rejectedSamples: rejectedCount,
      ranges: merged,
    });
  } catch (err) {
    return apiError(err);
  }
}
