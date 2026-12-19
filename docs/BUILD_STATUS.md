# MERITWISE — Build Status & Requirements Matrix

Authoritative specification: [MERITWISE_Master_Prompt.md](./MERITWISE_Master_Prompt.md)
Production domain: `https://meritwise.in` (`www.meritwise.in` permanent redirect to apex)

## Environment & Provider Dependencies Status

| Dependency | Local Status | Notes |
|---|---|---|
| Node.js | v22.22.2 | Vercel LTS compatible |
| Git | Initialized (`main`) | Remote GitHub repo not yet connected in workspace |
| Docker / Local Supabase | CLI `3.6.0` installed; Docker daemon unavailable in sandbox | Migrations, RLS, SQL functions, and seed written under `supabase/`; requires running Docker/Supabase project to execute `supabase db reset` |
| Brand Assets | Verified & Processed | Original `logo-gold.webp`, `logo-reference.webp`, `favicon.ico` preserved; pixel-exact alpha-masked `logo-dark`, `logo-light`, and square icons generated in `public/brand/` |
| Supabase Credentials | Missing (env template ready) | Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, and Google OAuth in Supabase Console |
| Cloudflare R2 Audio | Missing (adapter ready) | Configure `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_AUDIO_BUCKET` and CORS |
| YouTube Data API | Missing (optional metadata helper) | IFrame API works without key; optional `YOUTUBE_DATA_API_KEY` for admin metadata fetch |
| Razorpay Sandbox | Missing (adapter & webhook verifier ready) | Configure `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| Resend Delivery | Missing (`MAIL_TRANSPORT=local` active) | Strict 2-event contract (`payment_captured`, `certificate_issued`); configure `RESEND_API_KEY`, `RESEND_FROM`, `RESEND_WEBHOOK_SECRET` |

## Completion Matrix

Columns: **Implemented** | **Tested locally** | **Verified in provider sandbox** | **Verified in preview** | **Blocked / Remaining**

| # | Requirement (Master Prompt §) | Routes / Modules / Tables | Impl | Local Test | Sandbox | Preview | Blocked / Remaining |
|---|---|---|---|---|---|---|---|
| 1 | Repo, brand variants, env template (§01–04) | `public/brand/*`, `.env.example`, `scripts/check-env.mjs` | Done | Passed (`env:check`) | N/A | Pending | Connect private GitHub remote |
| 2 | Liquid Glass design system (§04) | `src/components/glass/*`, `src/app/globals.css` | Done | Passed (build + browser QA desktop/mobile/light/dark) | N/A | Pending | — |
| 3 | Database schema, RLS, SQL functions, seed (§15) | `supabase/migrations/*`, `supabase/seed.sql` | Done | SQL syntax reviewed | Pending | Pending | Running Docker daemon / live Supabase project |
| 4 | Auth (Google OAuth, callback, session) (§02, §05) | `/login`, `/auth/callback`, `src/lib/supabase/*` | Done | Open-redirect test passed | Pending | Pending | Supabase Google OAuth client |
| 5 | Public site & catalogue (§05) | `/`, `/courses`, `/courses/[category]`, `/course/[slug]`, info pages | Done | Passed (build + links) | N/A | Pending | Owner-approved live courses |
| 6 | Lesson studio & media adapters (§07) | `/learn/[course]/[lesson]`, `src/lib/domain/media.ts` | Done | Passed (unit tests) | Pending | Pending | Owner-approved YouTube/R2/Drive media |
| 7 | Live progress sync & golden calendar (§08) | `/api/progress/batch`, `/api/lessons/[id]/complete`, `ActivityGrid` | Done | Passed (9/9 unit tests incl. 52.5%, IST, leap day) | Pending | Pending | — |
| 8 | Student workspace & history (§06) | `/dashboard`, `/my-learning`, `/history`, `/saved`, `/notes`, `/assessments`, `/certificates`, `/purchases`, `/notifications`, `/profile`, `/settings`, `/support`, `/u/[handle]` | Done | Passed (build) | N/A | Pending | — |
| 9 | Pricing, Razorpay checkout & ledger (§09) | `/checkout/[course]`, `/api/checkout/*`, `/api/webhooks/razorpay` | Done | Passed (HMAC, coupons, ₹0 complimentary) | Pending | Pending | Razorpay test keys |
| 10 | Assessments & scoring (§10) | `/assessments/[course]/instructions`, `src/lib/domain/assessments.ts` | Done | Passed (17/25 fail, 18/25 pass, key stripped) | N/A | Pending | Approved 100-question bank |
| 11 | PDF Certificate, QR & Verification (§10) | `/api/credentials/sample-pdf`, `/verify`, `/verify/[code]`, `src/lib/domain/credentials.ts` | Done | Passed (valid A4 PDF + QR tests) | Pending | Pending | Approved signature & legal issuer details |
| 12 | Strict 2-event mail outbox (§11) | `src/lib/domain/mail.ts`, `/api/webhooks/resend` | Done | Passed (2/1/0 mail count + replay ignore + XSS escape) | Pending | Pending | Resend verified domain |
| 13 | Admin Operations Console (§12) | `/admin` (12 sidebar modules, live Import Validator, 10-role RBAC matrix) | Done | Passed (supplied `course.draft.json` & `questions.private.json`) | N/A | Pending | Owner `super_admin` ID bootstrap |
| 14 | Real Analytics Suite (§13) | `/admin/analytics` (10 subviews, dynamic ECharts), `docs/METRICS.md` | Done | Passed (zero-vs-unavailable honesty) | N/A | Pending | Live SQL rollups & optional GSC/Bing |
| 15 | Legal Centre (19 routes) & Help (38 Q&As) (§14) | `/legal`, 19 canonical policy routes, `/help`, `/faq` | Done | Passed (build) | N/A | Pending | Qualified legal review & operator details |
| 16 | SEO, JSON-LD, sitemap, robots (§14) | `src/app/sitemap.ts`, `src/app/robots.ts`, `next.config.ts` | Done | Passed (noindex on `/verify/[code]`) | N/A | Pending | — |
| 17 | Automated tests, CI, docs (§16) | `tests/unit/*`, `.github/workflows/ci.yml`, `docs/*`, `README.md` | Done | 26/26 Vitest passed, ESLint 0 errors, TS 0 errors, browser QA passed | N/A | Pending | Live Playwright E2E + provider sandbox testing |

## Next Exact Action
Connect private GitHub remote, provision isolated dev Supabase / R2 / Razorpay test / Resend credentials in `.env.local` (never committed), execute `supabase db reset`, and verify live sandbox paths before setting up Vercel Preview.
