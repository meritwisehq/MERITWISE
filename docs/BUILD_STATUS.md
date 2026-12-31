# MERITWISE — Phase 2 Production Readiness & Requirements Audit

Authoritative specification: [MERITWISE_Master_Prompt.md](./MERITWISE_Master_Prompt.md)
Production domain: `https://meritwise.in` (`www.meritwise.in` permanent redirect to apex)
GitHub Repository: `https://github.com/meritwisehq/MERITWISE` (`main`)
Vercel Project: `meritwise` (`prj_GzKma4q3jit4KWPJQ0B4ezIFpNfx`, Node `22.x` LTS, Next.js)
Supabase Project: `MERITWISE` (`isftyoqqweuyfwlfbges`, Postgres `17.12`, `eu-central-1`, **35/35 tables, RLS enabled**)

## Live Integration Status

| Integration | Status | Evidence / Blocker |
|---|---|---|
| GitHub (`meritwisehq/MERITWISE`) | **Connected & Pushed** | `main` pushed; CI workflow active (`.github/workflows/ci.yml`) |
| Vercel (`meritwise`) | **Deployed (`READY`)** | `meritwise-alpha.vercel.app`; Node `22.x` LTS; public Supabase envs & `MAIL_TRANSPORT=local` configured; custom domain `meritwise.in` not yet attached |
| Supabase Database & RLS | **Live & Hardened** | 3 migrations applied (`initial_schema`, `rls_and_functions`, `security_hardening`); 35/35 tables with RLS; `SUPABASE_SECRET_KEY` still required in `.env.local` & Vercel |
| Google OAuth | **Blocked (Manual Console Setup)** | Needs Google OAuth client configured in Supabase Auth + redirect URLs (`localhost:3000/auth/callback`, `meritwise.in/auth/callback`) |
| Cloudflare R2 Audio | **Adapter Ready / Unconfigured** | Key generator, MIME validator & dedicated HTML5 audio player (`±15s`, speed, clock) built; needs `R2_*` bucket/CORS credentials |
| YouTube Unlisted Video | **Adapter Ready** | URL/ID parser, SSRF allowlist & dedicated video player built; shows honest unavailable state when media missing |
| Google Drive Notes & Slides PDF | **Adapter Ready** | Separate independent PDF validators rejecting raw `.ppt`/`.pptx`/Google Slides; preview + open-original links |
| Razorpay Orders & Webhooks | **Adapter Ready / Unconfigured** | Server-side order creation, HMAC-SHA256 callback & raw-body webhook verification built & unit-tested; needs `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| Resend (Strict 2-Email Policy) | **Local Safe Transport** | Strictly `payment_captured` & `certificate_issued` allowlisted; XSS escaping, idempotency keys & replay dedup unit-tested; needs verified `meritwise.in` DNS + `RESEND_*` keys |

## Master Prompt Section-by-Section Readiness Matrix

Status legend: **Implemented** | **Partially implemented** | **Blocked (external)** | **Untested (live)**

| § | Area | Status | Notes / Remaining Action |
|---|---|---|---|
| §01 | Repo, Git, status tracking | **Implemented** | Pushed to private GitHub repo; rotate pasted PAT |
| §02 | Fixed product decisions & `meritwise.in` origin | **Implemented (Option B Pivot)** | Apex redirect, `INR`/paise, `IST`, all-inclusive paid course model (migrations 0003–0005), 2-email contract enforced |
| §03 | Engineering contract | **Implemented** | Next.js App Router, strict TS, Tailwind v4, Zod, dynamic ECharts, clean domain layer |
| §04 | WWDC25 Liquid Glass & Brand Identity | **Implemented** | Multi-layer glass rim, pointer-tracked specular + caustic spill, SVG `#mw-liquid-refract`, exact logo & detached gold dot, reduced-motion/transparency fallbacks |
| §05 | Public site & customer-first copy | **Implemented** | Phase 2 scrubbed all dev jargon from public pages; home redesigned with requested hero copy, student benefits & immediate course discovery |
| §06 | Student workspace & history | **Implemented (UI/APIs)** | All workspace routes plus `/results/[id]`, `/purchases/[order]`, opt-in `/u/[handle]` skill passport, and `/api/enrollments`, `/api/orders/[id]/status`, `/api/attempts/[id]/answers`, `/api/results/[id]` built; live DB reads/writes activate once `SUPABASE_SECRET_KEY` + Google OAuth are connected |
| §07 | Lesson studio & media | **Implemented** | Proper `<h1>`, dedicated video/audio/reading interfaces (never substitutes reading for missing audio/video), real audio controls (`±15s`, speed), completion animation, local progress persistence |
| §08 | Live progress engine & golden calendar | **Implemented** | Monotonic seek-rejection, interval union, 90% threshold, exact `52.5%`, IST midnight/leap-day streaks (9/9 unit tests passing) |
| §09 | Pricing, Razorpay checkout & ledger | **Partially implemented** | Pricing/coupon/HMAC/webhook code & unit tests complete; customer-friendly unavailable checkout state active until Razorpay test keys configured |
| §10 | Assessments & certificate redesign | **Implemented (UI/engine)** / **Blocked (bank)** | Unified editorial certificate with guilloché corners, embossed gold seal, signature area, `SAMPLE` watermark (no technical dims, no valid QR on samples); live exam bank pending owner-approved 100 questions |
| §11 | Strict 2-email mail outbox | **Implemented** | Unit-tested 2/1/0 counts & replay dedup; live Resend delivery blocked until domain verification |
| §12 | Admin Operations Console | **Implemented (UI/Core)** | All 12 modules now have interactive panels (`AdminOperationsPanels`), live diagnostics, Catalogue Studio, JSON Import Dry-Run Validator (Option B), and 10-role RBAC matrix; live DB CRUD for non-catalogue modules activates after owner `super_admin` bootstrap |
| §13 | Analytics suite | **Partially implemented** | 10 subviews with dynamic ECharts & honest unavailable states; SQL rollup jobs & GSC/Bing connectors pending live data |
| §14 | Legal Centre (19 drafts + `/copyright`), Help (38 Q&As + `/help/[category]/[slug]`), Discovery hubs & SEO | **Implemented** | Plain-English India-specific drafts awaiting legal review; `/blog`, `/tutorials`, `/interview-preparation`, `/career-guides`, `/practice`, upgraded `/resources` & `/roadmaps`, `sitemap.xml`, `robots.txt`, JSON-LD |
| §15 | Database schema, RLS & security | **Implemented** | Live Postgres 17 verified (35/35 RLS, security advisors checked) |
| §16 | Automated testing & QA | **Implemented** | 26/26 Vitest tests, TS 0 errors, ESLint 0 errors, Next.js build 73/73 routes, desktop + mobile browser QA |

## Next Exact Actions for Production Launch
1. Add server-only secrets (`SUPABASE_SECRET_KEY`, Razorpay test keys, R2, Resend, `CRON_SECRET`) to Vercel & `.env.local`.
2. Configure Google OAuth inside Supabase and nominate the first `super_admin` in `public.staff_roles`.
3. Attach `meritwise.in` and `www.meritwise.in` redirect in Vercel Domains.
4. Create a **separate production Supabase project** before enabling real learner payments.
5. Complete qualified Indian legal review of all 19 policy drafts and replace dev-fixture courses with owner-approved content & 25-question MCQ final tests (4 options, 1 correct, 70% pass, unlimited attempts).
