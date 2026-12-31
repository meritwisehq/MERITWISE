# Public Route Migration Register — MERITWISE (2027 Footer Edition)

Operator: **AXIOMIS TECHNOLOGIES** (`https://axiomis.in`)  
Platform: **MERITWISE** (`https://meritwise.in`)  
Branch: `feat/public-pages-2027`

## All 33 Routes from `pages.en-IN.json`

| Route | Kind | Status in Repo | Notes |
| --- | --- | --- | --- |
| `/how-it-works` | Public guide | Upgraded | Five-stop vertical timeline, sticky chapter rail, Option B all-inclusive copy |
| `/certification` | Public guide | Upgraded | Restrained text-led page, zero certificate mockups/silhouettes |
| `/verify` | Verification | Upgraded | Single Credential ID field above fold, zero real ID examples, no analytics on lookup |
| `/help` | Support | Upgraded | Search + 10 task-based guides from kit, preselected `/contact?topic=` links |
| `/roadmaps` | Discovery | Upgraded | Reads `learning_roadmaps` (empty until published), zero fabricated paths |
| `/pricing` | Commerce | Upgraded | Server-rendered published courses in INR paise, one-time all-inclusive fee |
| `/about` | Corporate | Upgraded | Official AXIOMIS TECHNOLOGIES description and lockup |
| `/trust` | Trust | Upgraded | Task-grouped trust guidance without login requirement |
| `/security` | Security | Upgraded | Urgent 1930 / bank action band + checklist |
| `/status` | Operations | Upgraded | Live health check + explicit `Unknown` when stale/unconnected, IST timestamps |
| `/contact` | Case router | Upgraded | Topic-first form, guest access, private recovery key, idempotency |
| `/report-fraud` | Evidence flow | Upgraded | 1930 + `cybercrime.gov.in` before form, no auto-fetching suspicious URLs |
| `/grievance` | Formal complaint | Upgraded | IST +48h ack / +1 calendar month redress deadlines, printable acknowledgement |
| `/legal` | Legal directory | Upgraded | Sticky category index, search, 4 grouped editorial rows (19 docs) |
| `/faq` | FAQ | Upgraded | All 42 answers rendered in server HTML, grouped, searchable, deep-linkable |
| `/terms` | Legal (Core) | Upgraded | Shared `LegalDocView` powered by kit JSON / CMS |
| `/legal-information` | Legal (Core) | Upgraded | Shared `LegalDocView` (no null rows shown publicly) |
| `/disclaimer` | Legal (Core) | Upgraded | Shared `LegalDocView` |
| `/acceptable-use` | Legal (Core) | Upgraded | Shared `LegalDocView` |
| `/code-of-conduct` | Legal (Core) | Upgraded | Shared `LegalDocView` |
| `/promotional-terms` | Legal (Core) | Upgraded | Shared `LegalDocView` |
| `/privacy` | Legal (Privacy) | Upgraded | Shared `LegalDocView` |
| `/cookie-policy` | Legal (Privacy) | Upgraded | Shared `LegalDocView` + Manage preferences dialog trigger |
| `/childrens-privacy` | Legal (Privacy) | Upgraded | Shared `LegalDocView` |
| `/account-deletion` | Legal (Privacy) | Upgraded | Shared `LegalDocView` |
| `/accessibility` | Legal (Privacy) | Upgraded | Shared `LegalDocView` |
| `/payment-policy` | Legal (Payments) | Upgraded | Shared `LegalDocView` |
| `/shipping-delivery` | Legal (Payments) | Upgraded | Shared `LegalDocView` |
| `/refund-policy` | Legal (Payments) | Upgraded | Shared `LegalDocView` |
| `/grievance` | Legal (Payments) | Upgraded | Formal grievance policy + complaint form |
| `/certification-policy` | Legal (Academic) | Upgraded | Shared `LegalDocView` |
| `/assessment-policy` | Legal (Academic) | Upgraded | Shared `LegalDocView` |
| `/academic-integrity` | Legal (Academic) | Upgraded | Shared `LegalDocView` |
| `/intellectual-property` | Legal (Academic) | Upgraded | Shared `LegalDocView` |

## Additional Routes
- `/sitemap.xml` — Dynamic XML sitemap excluding draft, private, checkout, and admin routes.
- `/sample-certificate` — Retired, returns `HTTP 410 Gone`.
- `/site-map` or `/sitemap` — HTML sitemap listing valid public destinations (avoiding Next.js collision with `sitemap.ts` if present).
- `/admin` — Includes staff-only **Public Pages & Approval Register** tab (reads confidential `approval-register.json`).

## Rollback Steps
1. Revert branch `feat/public-pages-2027` (production `main` is untouched until approved).
2. If migration `20261220000007_public_pages_cms_and_cases.sql` is applied later, dropping the newly created tables (`ticket_events`, `service_incidents`, `service_components`, `learning_roadmaps`, `site_settings`, `site_page_revisions`, `site_pages`) leaves all prior tables intact.
