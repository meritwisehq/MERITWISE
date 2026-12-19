import { NextResponse } from "next/server";
import { generateCertificatePdf } from "@/lib/domain/credentials";

/**
 * Streams a real A4 landscape vector PDF SAMPLE certificate preview.
 * Always stamped "SAMPLE — NOT ISSUED" with NO valid QR code.
 */
export async function GET() {
  const bytes = await generateCertificatePdf({
    recipientName: "Sample Learner Name",
    courseTitle: "Accessible Web Interfaces",
    credentialCode: "SAMPLE-PREVIEW",
    issuedAtIso: new Date().toISOString(),
    classification: "Distinction (Illustrative)",
    skills: ["Semantic HTML", "Keyboard Navigation", "ARIA Landmarks", "WCAG 2.2 AA"],
    isSample: true,
  });

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="MERITWISE-Sample-Certificate.pdf"',
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
