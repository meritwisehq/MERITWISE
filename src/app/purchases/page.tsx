import React from "react";
import { StudentShell } from "@/components/layout/StudentShell";

export const metadata = { title: "Purchases & Receipts" };

export default function PurchasesPage() {
  return (
    <StudentShell
      title="Purchases & receipts"
      subtitle="Verified INR orders, pending reconciliation status, downloadable receipts, and refund records."
    >
      <div className="mw-surface rounded-[22px] p-8 text-center text-[14px] text-[var(--mw-ink-muted)]">
        No orders recorded for this account. Learning on MERITWISE is always free; receipts appear
        here only when you complete an optional certification purchase.
      </div>
    </StudentShell>
  );
}
