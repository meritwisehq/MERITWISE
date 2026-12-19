# MERITWISE

**Learn freely. Earn your merit.**  
Production domain: `https://meritwise.in` (`www.meritwise.in` permanently redirects to apex)

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run env:check
npm run dev
```

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Architecture & Authoritative Docs
- [docs/MERITWISE_Master_Prompt.md](docs/MERITWISE_Master_Prompt.md) — Authoritative 17-section specification
- [docs/BUILD_STATUS.md](docs/BUILD_STATUS.md) — Living completion matrix & missing provider inputs
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — System boundaries & diagram
- [docs/METRICS.md](docs/METRICS.md) — Exact INR/IST metric definitions
- [docs/RELEASE_CHECKS.md](docs/RELEASE_CHECKS.md) — Release evidence gate

## Provider Console Checklist (Before Production Launch)
1. **Supabase**: Create separate dev & prod projects, apply `supabase/migrations/*.sql`, enable Google OAuth, register `https://meritwise.in/auth/callback`, nominate first `super_admin` in `public.staff_roles`.
2. **Cloudflare R2**: Create private audio bucket, scoped PUT/GET credentials, configure origin CORS.
3. **Razorpay**: Set test keys, register webhook `https://meritwise.in/api/webhooks/razorpay` for captured payment & refund events.
4. **Resend**: Verify `meritwise.in` DNS, configure `RESEND_FROM`, register webhook `https://meritwise.in/api/webhooks/resend`, keep `MAIL_TRANSPORT=local` until delivery QA is approved.
5. **Legal**: Populate verified operator identity, GST status, grievance officer contact, and record legal counsel approval for all 19 draft policies.
