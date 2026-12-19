#!/usr/bin/env node
/**
 * MERITWISE environment validation script.
 * Checks variable presence and format without printing any secret values.
 */
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const envPath = path.join(cwd, ".env.local");

const loaded = { ...process.env };
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in loaded)) loaded[key] = val;
  }
}

const checks = [
  { key: "NEXT_PUBLIC_SITE_URL", scope: "public", requiredInProd: true, validate: (v) => /^https?:\/\//.test(v) },
  { key: "NEXT_PUBLIC_SUPABASE_URL", scope: "public", requiredInProd: true, validate: (v) => /^https?:\/\//.test(v) },
  { key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", scope: "public", requiredInProd: true },
  { key: "NEXT_PUBLIC_RAZORPAY_KEY_ID", scope: "public", requiredInProd: true, validate: (v) => v.startsWith("rzp_") },
  { key: "SUPABASE_SECRET_KEY", scope: "server", requiredInProd: true },
  { key: "R2_ACCOUNT_ID", scope: "server", requiredInProd: true },
  { key: "R2_ACCESS_KEY_ID", scope: "server", requiredInProd: true },
  { key: "R2_SECRET_ACCESS_KEY", scope: "server", requiredInProd: true },
  { key: "R2_AUDIO_BUCKET", scope: "server", requiredInProd: true },
  { key: "YOUTUBE_DATA_API_KEY", scope: "server", requiredInProd: false },
  { key: "RAZORPAY_KEY_SECRET", scope: "server", requiredInProd: true },
  { key: "RAZORPAY_WEBHOOK_SECRET", scope: "server", requiredInProd: true },
  { key: "RESEND_API_KEY", scope: "server", requiredInProd: true },
  { key: "RESEND_FROM", scope: "server", requiredInProd: true, validate: (v) => v.includes("@") },
  { key: "RESEND_WEBHOOK_SECRET", scope: "server", requiredInProd: true },
  { key: "CRON_SECRET", scope: "server", requiredInProd: true, validate: (v) => v.length >= 16 },
  { key: "MAIL_TRANSPORT", scope: "server", requiredInProd: true, validate: (v) => ["local", "resend"].includes(v) },
];

const isStrict = process.argv.includes("--strict") || process.env.MERITWISE_STRICT_ENV === "1";

let missingProd = 0;
let invalid = 0;
const serverExposed = [];

for (const key of Object.keys(loaded)) {
  if (
    key.startsWith("NEXT_PUBLIC_") &&
    /(SECRET|SERVICE_ROLE|RESEND_API|R2_ACCESS|R2_SECRET|CRON|WEBHOOK_SECRET)/i.test(key)
  ) {
    serverExposed.push(key);
  }
}

console.log("MERITWISE Environment Check (values are never printed)");
console.log("------------------------------------------------------");
for (const c of checks) {
  const val = (loaded[c.key] || "").trim();
  if (!val) {
    const label = c.requiredInProd ? "MISSING (required in prod)" : "MISSING (optional)";
    console.log(`  [${c.scope.padEnd(6)}] ${c.key.padEnd(36)} ${label}`);
    if (c.requiredInProd) missingProd++;
  } else if (c.validate && !c.validate(val)) {
    console.log(`  [${c.scope.padEnd(6)}] ${c.key.padEnd(36)} INVALID FORMAT`);
    invalid++;
  } else {
    console.log(`  [${c.scope.padEnd(6)}] ${c.key.padEnd(36)} SET`);
  }
}

if (serverExposed.length > 0) {
  console.error("\nERROR: Potentially secret keys exposed with NEXT_PUBLIC_ prefix:", serverExposed.join(", "));
  process.exit(1);
}

console.log(`\nSummary: ${checks.length - missingProd - invalid} valid/set, ${missingProd} missing prod vars, ${invalid} invalid format.`);
if (invalid > 0) process.exit(1);
if (isStrict && missingProd > 0) {
  console.error("Strict mode failed: required production variables are missing.");
  process.exit(1);
}
if (!isStrict && missingProd > 0) {
  console.log("Non-strict local mode: unconfigured external integrations will run in diagnostic/safe-fallback mode.");
}
