import React from "react";
import { AttemptRunnerClient } from "@/components/assessments/AttemptRunnerClient";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Timed Assessment",
  robots: { index: false, follow: false },
};

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AttemptRunnerClient attemptId={id} />;
}
