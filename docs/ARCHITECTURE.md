# MERITWISE — Architecture & Data Flow

Production Origin: `https://meritwise.in` (`www.meritwise.in` → apex 301 redirect)

```mermaid
flowchart LR
  Learner["Learner Browser (Liquid Glass UI)"] --> NextApp["Next.js App Router (Vercel)"]
  NextApp --> Supabase["Supabase (Postgres + RLS + Auth + Private Storage)"]
  NextApp --> R2["Cloudflare R2 (Signed Audio Range Playback)"]
  Learner --> YT["YouTube Unlisted (IFrame API)"]
  Learner --> Drive["Google Drive (Notes PDF & Slides PDF)"]
  NextApp --> Razorpay["Razorpay Orders + Raw-Byte Webhooks"]
  NextApp --> Outbox["mw_private.mail_outbox (Strict 2-Email Contract)"]
  Outbox --> Resend["Resend API (Idempotency-Key)"]
```

## Security Boundaries
- `mw_private` schema isolates `question_keys`, `webhook_inbox`, `mail_outbox`, and `audit_events` from client API access.
- Staff capabilities derive exclusively from `public.staff_roles`, never editable user metadata.
- Individual `/verify/[code]` routes emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store`.
- Only `payment_captured` and `certificate_issued` exist in `ALLOWED_MAIL_EVENTS`.
