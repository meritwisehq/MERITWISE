import React from "react";
import { notFound, redirect } from "next/navigation";
import { createServerSupabaseClient, getCurrentUser } from "@/lib/supabase/server";
import { buildQrVectorData } from "@/lib/domain/qr";
import { formatDateIST } from "@/lib/format";
import { CertificateViewerClient } from "@/components/certificates/CertificateViewerClient";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Your Certificate",
  robots: { index: false, follow: false },
};

/**
 * Private authenticated certificate viewer at /certificates/[id].
 * Strictly enforces owner OR authorized staff access via server session + Supabase RLS.
 * Never exposes public sample certificates.
 */
export default async function PrivateCertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/certificates/${id}`)}`);
  }

  // Validate UUID format cleanly to avoid noisy DB cast errors
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    notFound();
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    notFound();
  }

  // RLS strictly restricts credentials to owner or authorized staff
  const { data: cred } = await supabase
    .from("credentials")
    .select("id, public_code, recipient_name, course_title, classification, storage_path, status, issued_at")
    .eq("id", id)
    .maybeSingle();

  if (!cred) {
    notFound();
  }

  const publicCode = String(cred.public_code);
  const qr = buildQrVectorData(publicCode);
  const issueDateLabel = cred.issued_at ? formatDateIST(String(cred.issued_at), false) : "Pending";

  return (
    <CertificateViewerClient
      id={String(cred.id)}
      publicCode={publicCode}
      recipientName={String(cred.recipient_name)}
      courseTitle={String(cred.course_title)}
      classification={cred.classification ? String(cred.classification) : null}
      status={String(cred.status)}
      hasPdf={Boolean(cred.storage_path)}
      issueDateLabel={issueDateLabel}
      verifyUrl={qr.url}
      qrPath={qr.modulesPath}
      qrTotalModules={qr.totalModules}
      qrLogoBox={qr.logoBox}
    />
  );
}
