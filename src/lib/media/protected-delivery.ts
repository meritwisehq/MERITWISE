import crypto from "node:crypto";

/**
 * Provider-Independent Protected Media Delivery Adapters (Option B — Paid-Only Platform)
 *
 * Strictly NO YouTube Unlisted embeds for paid course content.
 * Supports:
 * 1. Bunny Stream — short-lived SHA-256 token-authenticated iframe/HLS URLs
 * 2. Cloudflare Stream — short-lived signed playback tokens
 * 3. Cloudflare R2 (private bucket) — AWS SigV4 short-lived presigned GET URLs
 */

export type ProtectedStreamProvider = "bunny_stream" | "cloudflare_stream" | "r2_private";

export interface SignedMediaResult {
  provider: ProtectedStreamProvider;
  url: string;
  expiresAtIso: string;
  ttlSeconds: number;
}

const DEFAULT_TTL_SECONDS = 900; // 15 minutes

/**
 * Generates a short-lived Bunny Stream token-authenticated playback URL.
 * Requires BUNNY_STREAM_LIBRARY_ID and BUNNY_STREAM_TOKEN_KEY.
 */
export function signBunnyStreamPlayback(
  videoId: string,
  ttlSeconds = DEFAULT_TTL_SECONDS
): SignedMediaResult | null {
  const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID?.trim();
  const tokenKey = process.env.BUNNY_STREAM_TOKEN_KEY?.trim();
  if (!libraryId || !tokenKey || !videoId) return null;

  const expires = Math.floor(Date.now() / 1000) + ttlSeconds;
  const hash = crypto
    .createHash("sha256")
    .update(`${tokenKey}${videoId}${expires}`)
    .digest("hex");

  const url = `https://iframe.mediadelivery.net/embed/${encodeURIComponent(libraryId)}/${encodeURIComponent(videoId)}?token=${hash}&expires=${expires}&autoplay=false&responsive=true`;
  return {
    provider: "bunny_stream",
    url,
    expiresAtIso: new Date(expires * 1000).toISOString(),
    ttlSeconds,
  };
}

/**
 * Generates a short-lived Cloudflare Stream signed playback token (HS256 JWT or signed URL).
 * Requires CLOUDFLARE_STREAM_SUBDOMAIN and CLOUDFLARE_STREAM_SIGNING_KEY.
 */
export function signCloudflareStreamPlayback(
  videoUid: string,
  ttlSeconds = DEFAULT_TTL_SECONDS
): SignedMediaResult | null {
  const subdomain = process.env.CLOUDFLARE_STREAM_SUBDOMAIN?.trim();
  const signingKey = process.env.CLOUDFLARE_STREAM_SIGNING_KEY?.trim();
  if (!subdomain || !signingKey || !videoUid) return null;

  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: videoUid,
      exp,
      nbf: Math.floor(Date.now() / 1000) - 10,
      downloadable: false,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", signingKey)
    .update(`${header}.${payload}`)
    .digest("base64url");
  const token = `${header}.${payload}.${sig}`;

  const url = `https://${subdomain.replace(/^https?:\/\//, "").replace(/\/+$/, "")}/${encodeURIComponent(token)}/iframe`;
  return {
    provider: "cloudflare_stream",
    url,
    expiresAtIso: new Date(exp * 1000).toISOString(),
    ttlSeconds,
  };
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

/**
 * Generates a short-lived AWS SigV4 presigned GET URL for private Cloudflare R2 objects
 * (audio lessons, PDF textbooks, presentation PDFs, supplementary downloads).
 */
export function signR2PrivateObjectGetUrl(
  objectKey: string,
  ttlSeconds = DEFAULT_TTL_SECONDS
): SignedMediaResult | null {
  const accountId = process.env.R2_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucket = process.env.R2_AUDIO_BUCKET?.trim();

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !objectKey) {
    return null;
  }

  const cleanKey = objectKey.replace(/^\/+/, "");
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const encodedPath = `/${bucket}/${cleanKey.split("/").map(encodeURIComponent).join("/")}`;

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(Math.min(3600, Math.max(60, ttlSeconds)))],
    ["X-Amz-SignedHeaders", "host"],
  ];
  queryParams.sort(([a], [b]) => a.localeCompare(b));
  const canonicalQuery = queryParams
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalRequest = [
    "GET",
    encodedPath,
    canonicalQuery,
    `host:${host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    crypto.createHash("sha256").update(canonicalRequest, "utf8").digest("hex"),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  const url = `https://${host}${encodedPath}?${canonicalQuery}&X-Amz-Signature=${signature}`;
  return {
    provider: "r2_private",
    url,
    expiresAtIso: new Date(Date.now() + ttlSeconds * 1000).toISOString(),
    ttlSeconds,
  };
}

export function resolveSignedMedia(params: {
  provider: ProtectedStreamProvider | null;
  assetId?: string | null;
  storageKey?: string | null;
  ttlSeconds?: number;
}): SignedMediaResult | null {
  if (params.provider === "bunny_stream" && params.assetId) {
    return signBunnyStreamPlayback(params.assetId, params.ttlSeconds);
  }
  if (params.provider === "cloudflare_stream" && params.assetId) {
    return signCloudflareStreamPlayback(params.assetId, params.ttlSeconds);
  }
  if (params.provider === "r2_private" && params.storageKey) {
    return signR2PrivateObjectGetUrl(params.storageKey, params.ttlSeconds);
  }
  return null;
}
