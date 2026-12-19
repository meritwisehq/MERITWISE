import crypto from "node:crypto";
import { NextResponse } from "next/server";

export type ErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTEGRATION_UNCONFIGURED"
  | "PAYMENT_VERIFICATION_FAILED"
  | "ASSESSMENT_LOCKED"
  | "INTERNAL_ERROR";

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(code: ErrorCode, message: string, status = 400, details?: Record<string, unknown>) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function createRequestId(): string {
  return crypto.randomUUID();
}

export function apiSuccess<T>(data: T, status = 200, requestId = createRequestId()) {
  return NextResponse.json({ ok: true, requestId, data }, { status });
}

export function apiError(err: unknown, requestId = createRequestId()) {
  if (err instanceof AppError) {
    return NextResponse.json(
      {
        ok: false,
        requestId,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details ? { details: err.details } : {}),
        },
      },
      { status: err.status }
    );
  }
  const message =
    process.env.NODE_ENV === "production"
      ? "An unexpected error occurred. Please try again with the request ID."
      : err instanceof Error
        ? err.message
        : "Unknown error";

  return NextResponse.json(
    {
      ok: false,
      requestId,
      error: { code: "INTERNAL_ERROR", message },
    },
    { status: 500 }
  );
}

/**
 * Redacts sensitive fields before structured logging.
 */
export function redactForLog(input: Record<string, unknown>): Record<string, unknown> {
  const redactedKeys = /(secret|token|password|authorization|key|cookie|signature|email|phone)/i;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    if (redactedKeys.test(k)) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = redactForLog(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}
