import { apiSuccess } from "@/lib/errors";
import { getIntegrationDiagnostics } from "@/lib/env";

export async function GET() {
  const integrations = getIntegrationDiagnostics();
  return apiSuccess({
    service: "meritwise",
    status: "ok",
    timestampUtc: new Date().toISOString(),
    integrations: integrations.map((i) => ({
      id: i.id,
      label: i.label,
      mode: i.mode,
      configured: i.configured,
      missingCount: i.missingVars.length,
    })),
  });
}
