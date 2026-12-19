/**
 * Safe environment status reader.
 * Never returns raw secret values to callers or client components.
 */

export interface ProviderStatus {
  id: string;
  label: string;
  configured: boolean;
  mode: "live" | "local" | "unconfigured";
  missingVars: string[];
  setupHint: string;
}

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || "";
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim() || "";
  return {
    url,
    publishableKey,
    secretKey,
    isPublicConfigured: Boolean(url && publishableKey),
    isServerConfigured: Boolean(url && secretKey),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().isPublicConfigured;
}

export function getIntegrationDiagnostics(): ProviderStatus[] {
  const missing = (keys: string[]) => keys.filter((k) => !(process.env[k]?.trim()));

  const sbMissing = missing([
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
  ]);
  const r2Missing = missing([
    "R2_ACCOUNT_ID",
    "R2_ACCESS_KEY_ID",
    "R2_SECRET_ACCESS_KEY",
    "R2_AUDIO_BUCKET",
  ]);
  const rzpMissing = missing([
    "NEXT_PUBLIC_RAZORPAY_KEY_ID",
    "RAZORPAY_KEY_SECRET",
    "RAZORPAY_WEBHOOK_SECRET",
  ]);
  const resendMissing = missing(["RESEND_API_KEY", "RESEND_FROM", "RESEND_WEBHOOK_SECRET"]);
  const mailTransport = process.env.MAIL_TRANSPORT?.trim() || "local";

  return [
    {
      id: "supabase",
      label: "Supabase (PostgreSQL, Auth, Storage)",
      configured: sbMissing.length === 0,
      mode: sbMissing.length === 0 ? "live" : "unconfigured",
      missingVars: sbMissing,
      setupHint: "Configure isolated dev/prod projects, Google OAuth, and https://meritwise.in/auth/callback.",
    },
    {
      id: "r2",
      label: "Cloudflare R2 (Audio Lessons)",
      configured: r2Missing.length === 0,
      mode: r2Missing.length === 0 ? "live" : "unconfigured",
      missingVars: r2Missing,
      setupHint: "Create private audio bucket, scoped PUT/GET credentials, and origin CORS rules.",
    },
    {
      id: "youtube",
      label: "YouTube Data API (Optional Metadata)",
      configured: Boolean(process.env.YOUTUBE_DATA_API_KEY?.trim()),
      mode: process.env.YOUTUBE_DATA_API_KEY?.trim() ? "live" : "local",
      missingVars: missing(["YOUTUBE_DATA_API_KEY"]),
      setupHint: "IFrame playback works without a key; optional key enables admin title/duration fetch.",
    },
    {
      id: "razorpay",
      label: "Razorpay Orders & Webhooks",
      configured: rzpMissing.length === 0,
      mode: rzpMissing.length === 0 ? "live" : "unconfigured",
      missingVars: rzpMissing,
      setupHint: "Set test keys and register https://meritwise.in/api/webhooks/razorpay.",
    },
    {
      id: "resend",
      label: "Resend (Strict 2-Email Contract)",
      configured: resendMissing.length === 0 && mailTransport === "resend",
      mode: mailTransport === "resend" && resendMissing.length === 0 ? "live" : "local",
      missingVars: resendMissing,
      setupHint: "Verify meritwise.in DNS and register https://meritwise.in/api/webhooks/resend.",
    },
  ];
}

export function getCanonicalBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && /^https?:\/\//.test(raw)) {
    return raw.replace(/\/+$/, "");
  }
  return "https://meritwise.in";
}
