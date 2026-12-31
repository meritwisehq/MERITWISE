"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";

interface CouponRow {
  id: string;
  code: string;
  discount_type: string;
  value: number;
  min_order_paise: number;
  active: boolean;
}

export function CouponsStudio() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/coupons");
    const json = (await res.json()) as { ok: boolean; data?: CouponRow[] };
    if (json.ok && Array.isArray(json.data)) setCoupons(json.data);
  };

  useEffect(() => {
    void load();
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const numVal = Number(value);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discountType,
        value: discountType === "fixed" ? numVal * 100 : numVal,
      }),
    });
    const json = (await res.json()) as { ok: boolean; error?: { message?: string } };
    if (!res.ok || !json.ok) setMsg(json.error?.message ?? "Failed to create coupon.");
    else {
      setCode("");
      setMsg("Coupon created.");
      void load();
    }
  };

  const toggle = async (c: CouponRow) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, active: !c.active }),
    });
    if (res.ok) void load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[20px] font-medium text-[var(--mw-ink)]">Coupons &amp; Discounts</h2>
        <p className="text-[13.5px] text-[var(--mw-ink-muted)]">
          Server-enforced floor prevents any coupon from reducing checkout total below ₹1.00.
        </p>
      </div>

      <form onSubmit={create} className="mw-surface rounded-[20px] p-5 flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-[12.5px]">
          <span className="block text-[var(--mw-ink-subtle)]">Code</span>
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="SAVE10" className="min-h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] font-mono text-[13.5px]" />
        </label>
        <label className="space-y-1 text-[12.5px]">
          <span className="block text-[var(--mw-ink-subtle)]">Type</span>
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")} className="min-h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px]">
            <option value="percent">Percent (%)</option>
            <option value="fixed">Flat (₹)</option>
          </select>
        </label>
        <label className="space-y-1 text-[12.5px]">
          <span className="block text-[var(--mw-ink-subtle)]">Value</span>
          <input required type="number" min="1" max={discountType === "percent" ? 99 : undefined} value={value} onChange={(e) => setValue(e.target.value)} className="w-28 min-h-[40px] px-3 rounded-[10px] border border-[var(--mw-border-strong)] bg-[var(--mw-bg)] text-[13.5px] tabular" />
        </label>
        <button type="submit" className="min-h-[40px] px-5 rounded-full bg-[var(--mw-ink)] text-[var(--mw-bg)] text-[13.5px] font-medium inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Create
        </button>
        {msg && <span className="text-[13px] text-[var(--mw-ink-muted)]">{msg}</span>}
      </form>

      <div className="rounded-[18px] border border-[var(--mw-border)] bg-[var(--mw-surface)] divide-y divide-[var(--mw-border)]">
        {coupons.length === 0 ? (
          <p className="p-6 text-[14px] text-[var(--mw-ink-muted)] text-center">No coupons configured yet.</p>
        ) : (
          coupons.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono font-semibold text-[14.5px] text-[var(--mw-ink)]">{c.code}</p>
                <p className="text-[12.5px] text-[var(--mw-ink-muted)]">
                  {c.discount_type === "percent" ? `${c.value}% off` : `₹${(c.value / 100).toFixed(0)} off`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void toggle(c)}
                className="min-h-[34px] px-4 rounded-full border border-[var(--mw-border-strong)] text-[12.5px] font-medium"
              >
                {c.active ? "Active — Pause" : "Paused — Enable"}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
