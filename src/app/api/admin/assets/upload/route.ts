import crypto from "node:crypto";
import { apiError, apiSuccess, AppError } from "@/lib/errors";
import { requireStaffSession, logStaffAudit } from "@/lib/auth/admin-guard";

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/png",
  "image/jpeg",
  "application/pdf",
]);
const MAX_BYTES = 12 * 1024 * 1024; // 12 MB

function hmac(key: crypto.BinaryLike, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function getSigningKey(secretKey: string, dateStamp: string, region: string, service: string): Buffer {
  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, "aws4_request");
}

/**
 * POST /api/admin/assets/upload
 * Uploads course images/banners/PDFs directly to Cloudflare R2 (never Supabase Storage).
 * Uses zero-dependency AWS SigV4 signing via node:crypto.
 */
export async function POST(request: Request) {
  try {
    const { supabase } = await requireStaffSession();

    const accountId = process.env.R2_ACCOUNT_ID?.trim();
    const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
    const bucket = process.env.R2_BUCKET?.trim();
    const publicBase = process.env.R2_PUBLIC_URL?.trim().replace(/\/+$/, "");

    if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBase) {
      throw new AppError(
        "INTEGRATION_UNCONFIGURED",
        "Cloudflare R2 image storage is not configured yet. Add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, and R2_PUBLIC_URL in Vercel Environment Variables.",
        503
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "courses").replace(/[^a-z0-9-_]/gi, "");

    if (!(file instanceof File)) {
      throw new AppError("VALIDATION_ERROR", "Please select a file to upload.", 400);
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new AppError("VALIDATION_ERROR", "Allowed formats: WebP, PNG, JPEG, or PDF.", 400);
    }
    if (file.size > MAX_BYTES) {
      throw new AppError("VALIDATION_ERROR", "File exceeds the 12 MB upload limit.", 400);
    }

    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]/g, "-");
    const objectPath = `${folder || "courses"}/${Date.now()}-${safeName}`;
    const body = Buffer.from(await file.arrayBuffer());

    const region = "auto";
    const service = "s3";
    const host = `${accountId}.r2.cloudflarestorage.com`;
    const encodedKey = objectPath
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
    const canonicalUri = `/${encodeURIComponent(bucket)}/${encodedKey}`;
    const endpoint = `https://${host}${canonicalUri}`;

    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = sha256Hex(body);

    const canonicalHeaders =
      `content-type:${file.type}\n` +
      `host:${host}\n` +
      `x-amz-content-sha256:${payloadHash}\n` +
      `x-amz-date:${amzDate}\n`;
    const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

    const canonicalRequest = [
      "PUT",
      canonicalUri,
      "",
      canonicalHeaders,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      credentialScope,
      sha256Hex(canonicalRequest),
    ].join("\n");

    const signingKey = getSigningKey(secretAccessKey, dateStamp, region, service);
    const signature = crypto
      .createHmac("sha256", signingKey)
      .update(stringToSign, "utf8")
      .digest("hex");

    const authorization =
      `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
      `SignedHeaders=${signedHeaders}, Signature=${signature}`;

    const uploadRes = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": amzDate,
        Authorization: authorization,
      },
      body,
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => "");
      throw new AppError(
        "INTERNAL_ERROR",
        `R2 upload failed (${uploadRes.status}): ${errText.slice(0, 200)}`,
        502
      );
    }

    const publicUrl = `${publicBase}/${objectPath}`;
    await logStaffAudit(supabase, "asset.uploaded", "r2_object", objectPath, {
      contentType: file.type,
      bytes: file.size,
      provider: "cloudflare_r2",
    });

    return apiSuccess({ path: objectPath, publicUrl }, 201);
  } catch (err) {
    return apiError(err);
  }
}
