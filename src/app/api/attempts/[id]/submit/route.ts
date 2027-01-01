import crypto from "node:crypto";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { getCurrentUser } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { gradeAttempt, type PrivateQuestion, type PublicQuestionSnapshot } from "@/lib/domain/assessments";
import { generateCertificatePdf, generateCredentialCode } from "@/lib/domain/credentials";
import { buildMailBusinessKey, buildResendIdempotencyKey } from "@/lib/domain/mail";
import { dispatchQueuedMailByBusinessKey } from "@/lib/domain/mail-outbox";
import { toISTDayKey } from "@/lib/format";

/**
 * Authoritative single-pass server grading + automatic A4 PDF certificate issuance.
 * Strictly enqueues Email #2 (`certificate_issued`) into mw_private.mail_outbox on first pass.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) throw new AppError("UNAUTHORIZED", "Please sign in first.", 401);

    const adminDb = createAdminSupabaseClient();
    if (!adminDb) throw new AppError("INTEGRATION_UNCONFIGURED", "Assessment service unavailable.", 503);

    let clientAnswers: Record<string, string> | undefined;
    try {
      const body = (await request.json()) as { answers?: Record<string, string> };
      clientAnswers = body?.answers;
    } catch {
      // Optional body — defaults to server-saved answers
    }

    const { data: attempt } = await adminDb
      .from("assessment_attempts")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!attempt || String(attempt.user_id) !== user.id) {
      throw new AppError("NOT_FOUND", "Assessment attempt not found.", 404);
    }

    if (attempt.status !== "in_progress") {
      return apiSuccess({
        alreadySubmitted: true,
        scorePercent: attempt.score_percent,
        passed: attempt.passed,
        classification: attempt.classification,
      });
    }

    const snapshot = (attempt.question_snapshot ?? []) as PublicQuestionSnapshot[];
    const questionIds = snapshot.map((q) => q.questionId);
    const mergedAnswers = {
      ...((attempt.answers as Record<string, string> | null) ?? {}),
      ...(clientAnswers ?? {}),
    };

    const [{ data: qRows }, { data: keyRows }, { data: cv }] = await Promise.all([
      adminDb.from("questions").select("id, topic, difficulty, lesson_id, prompt, choices, approved").in("id", questionIds),
      adminDb.schema("mw_private").from("question_keys").select("question_id, correct_id, explanation").in("question_id", questionIds),
      adminDb.from("course_versions").select("course_id, assessment_pass_percent, skills").eq("id", attempt.course_version_id).maybeSingle(),
    ]);

    const keyById = new Map((keyRows ?? []).map((k) => [String(k.question_id), k]));
    const privateQuestions: PrivateQuestion[] = (qRows ?? []).map((q) => {
      const key = keyById.get(String(q.id));
      return {
        id: String(q.id),
        topic: String(q.topic),
        difficulty: (q.difficulty as PrivateQuestion["difficulty"]) ?? "intermediate",
        lessonId: q.lesson_id ? String(q.lesson_id) : null,
        prompt: String(q.prompt),
        choices: Array.isArray(q.choices) ? (q.choices as Array<{ id: string; text: string }>) : [],
        correctId: key ? String(key.correct_id) : "",
        explanation: key ? String(key.explanation ?? "") : "",
        approved: Boolean(q.approved),
      };
    });

    const passPercent = cv?.assessment_pass_percent ? Number(cv.assessment_pass_percent) : 70;
    const graded = gradeAttempt({
      questions: privateQuestions,
      answers: mergedAnswers,
      passPercent,
    });

    const nowIso = new Date().toISOString();
    await adminDb
      .from("assessment_attempts")
      .update({
        status: "submitted",
        answers: mergedAnswers,
        submitted_at: nowIso,
        score_percent: graded.scorePercent,
        correct_count: graded.correctCount,
        total_questions: graded.totalQuestions,
        passed: graded.passed,
        classification: graded.classification,
        topic_breakdown: graded.topicBreakdown,
      })
      .eq("id", attempt.id);

    let issuedCredential: { id: string; publicCode: string } | null = null;

    if (graded.passed && cv?.course_id) {
      // Check existing issued credential for this course version
      const { data: existingCred } = await adminDb
        .from("credentials")
        .select("id, public_code")
        .eq("user_id", user.id)
        .eq("course_version_id", attempt.course_version_id)
        .eq("status", "issued")
        .maybeSingle();

      if (existingCred) {
        issuedCredential = {
          id: String(existingCred.id),
          publicCode: String(existingCred.public_code),
        };
      } else {
        const [{ data: courseRow }, { data: profileRow }, { data: orderRow }] = await Promise.all([
          adminDb.from("courses").select("title, slug").eq("id", cv.course_id).maybeSingle(),
          adminDb.from("profiles").select("certificate_name, display_name").eq("id", user.id).maybeSingle(),
          adminDb
            .from("orders")
            .select("certificate_name_snapshot")
            .eq("user_id", user.id)
            .eq("course_version_id", attempt.course_version_id)
            .eq("status", "captured")
            .limit(1)
            .maybeSingle(),
        ]);

        const recipientName = String(
          orderRow?.certificate_name_snapshot ||
            profileRow?.certificate_name ||
            profileRow?.display_name ||
            user.user_metadata?.full_name ||
            "Learner"
        );
        const courseTitle = String(courseRow?.title ?? "MERITWISE Course");
        const publicCode = generateCredentialCode();
        const storagePath = `issued/${user.id}/${publicCode}.pdf`;

        const pdfBytes = await generateCertificatePdf({
          recipientName,
          courseTitle,
          credentialCode: publicCode,
          issuedAtIso: nowIso,
          classification: graded.classification,
          skills: Array.isArray(cv.skills) ? cv.skills.map(String).slice(0, 6) : [],
        });

        await adminDb.storage
          .from("certificates-private")
          .upload(storagePath, pdfBytes, { contentType: "application/pdf", upsert: true });

        const { data: credRow } = await adminDb
          .from("credentials")
          .insert({
            lineage_id: crypto.randomUUID(),
            public_code: publicCode,
            user_id: user.id,
            course_version_id: attempt.course_version_id,
            attempt_id: attempt.id,
            recipient_name: recipientName,
            course_title: courseTitle,
            classification: graded.classification,
            storage_path: storagePath,
            status: "issued",
            issued_at: nowIso,
          })
          .select("id, public_code, lineage_id")
          .single();

        if (credRow) {
          issuedCredential = {
            id: String(credRow.id),
            publicCode: String(credRow.public_code),
          };

          // Queue strictly Email #2 (`certificate_issued`) into mail_outbox
          if (user.email) {
            const originalLineageId = String(credRow.lineage_id);
            const businessKey = buildMailBusinessKey({
              event: "certificate_issued",
              originalLineageId,
              credentialCode: publicCode,
              recipientEmail: user.email,
              recipientName,
              courseTitle,
              issuedAtIso: nowIso,
            });
            const idempotencyKey = buildResendIdempotencyKey(businessKey);

            const { error: mailInsertErr } = await adminDb
              .schema("mw_private")
              .from("mail_outbox")
              .insert({
                event_type: "certificate_issued",
                business_key: businessKey,
                idempotency_key: idempotencyKey,
                recipient_email: user.email,
                payload: {
                  originalLineageId,
                  recipientName,
                  courseTitle,
                  credentialCode: publicCode,
                  issuedAtIso: nowIso,
                },
                status: "queued",
              });

            if (!mailInsertErr) {
              await dispatchQueuedMailByBusinessKey(adminDb, businessKey);
            }
          }

          // Update IST daily_activity assessments_passed
          const dayKey = toISTDayKey(new Date());
          const { data: act } = await adminDb
            .from("daily_activity")
            .select("assessments_passed, courses_accessed")
            .eq("user_id", user.id)
            .eq("activity_day_ist", dayKey)
            .maybeSingle();

          await adminDb.from("daily_activity").upsert(
            {
              user_id: user.id,
              activity_day_ist: dayKey,
              assessments_passed: Number(act?.assessments_passed ?? 0) + 1,
              courses_accessed: Array.from(
                new Set([
                  ...(Array.isArray(act?.courses_accessed) ? act.courses_accessed.map(String) : []),
                  courseTitle,
                ])
              ),
            },
            { onConflict: "user_id,activity_day_ist" }
          );
        }
      }
    }

    return apiSuccess({
      alreadySubmitted: false,
      ...graded,
      credential: issuedCredential,
    });
  } catch (err) {
    return apiError(err);
  }
}
