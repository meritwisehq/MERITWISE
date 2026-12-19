# MERITWISE — Metric Definitions & Denominators

All analytics buckets use **Asia/Kolkata (IST)** and **April–March Indian fiscal reporting**.
Missing or unconfigured data is rendered as **Unavailable**, never fabricated or coerced to zero.

| Metric | Formula | Denominator / Notes |
|---|---|---|
| Gross collections (INR) | `sum(payments.amount_paise)` where `status = 'captured'` | Integer paise formatted en-IN |
| Net receipts (INR) | `captured - confirmed_refunds - unreversed_gateway_fees_incl_tax` | Flags `feesIncomplete = true` if gateway fee fields are `NULL` |
| AOV | `gross_collections / count(distinct captured_orders)` | Excludes failed/cancelled/complimentary ₹0 orders |
| Paid conversion | `unique_paid_eligible_completions / eligible_completions` | Cohort-window aligned; vouchers tracked separately |
| Course live progress | `avg(completed ? 1 : min(0.999, coverage_fraction))` | Required lessons only; floored to 1 decimal (`52.5%`) |
| First pass rate | `count(attempt_1 where passed) / count(attempt_1)` | Unrounded score vs pinned version threshold |
| Current streak (IST) | Consecutive IST dates ending today or yesterday with ≥1 qualifying event | First lesson completion & first pass per version only |
