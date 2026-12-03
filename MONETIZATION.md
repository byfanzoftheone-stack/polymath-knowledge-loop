# Monetization Plan

<!-- pricing:begin (generated from the-one-foundation/os/pricing.json; do not edit here) -->
## Pricing (authoritative)

Plan approved by the owner by delegation on 2026-12-03 and revisable. Any older price table below this block is superseded. Amounts live in Stripe: create each Stripe price to match this block exactly.

**Not sold.** This build is an internal or supporting layer and is free. The owner can change this in `os/pricing.json`.

Rules: free first; the owner never pays more than the price covers; raise prices only when the owner decides, after real demand. Fee assumption 2.9% + $0.3 per charge (confirm with Stripe). Rates dated 2026-11-03.
<!-- pricing:end -->


## What the product is
Polymath Knowledge Loop: a curriculum and learning loop (write, break, explain, teach back) for Git, coding skills, terminal relay and agentic workflows. Free starter lessons; Pro lessons gated by a license key (`src/licenses.js`).

## Who pays
- Self-taught developers and career switchers who want structured Git/terminal depth.
- Bootcamps and team leads onboarding junior engineers.
- Builders adopting AI agents who need a delegation-with-checkpoints playbook.

## Pricing tiers (PLACEHOLDERS - owner must approve before any use)
| Tier | Price | Includes |
|---|---|---|
| Free | $0 | Starter lessons, waitlist access |
| Pro | $12/mo (`PRO_PRICE_USD`) | All lessons, license key, updates |
| Team | $99/mo (not implemented) | 10 seats, shared progress, priority support |

## Revenue paths
1. Pro subscriptions through Stripe Checkout (stub in `src/checkout.js`).
2. Annual/lifetime license keys issued via `POST /api/admin/keys` for direct sales.
3. Team/bootcamp licenses and workshops.
4. Paid cohort or course bundles built from the lesson content.
5. Sponsorship of the free tier (owner-approved, disclosed).

## Launch checklist
- [ ] Owner approves pricing and refund policy
- [ ] Create Stripe product/price; set `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID_PRO` in the host's secret store (not git)
- [x] Stripe webhook issues a key after payment: `POST /api/stripe/webhook` (`src/webhook.js`, vendored unmodified `src/license-webhook/{index,stores,async}.mjs`; transactional async store, SQLite by default). Untested against live Stripe. Owner: set `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO`; point a Stripe test-mode endpoint at the route; mount a PERSISTENT volume for `LICENSE_DB` (default `./data/licenses.sqlite`; Node >= 22.5) or use Postgres (`LICENSE_DATABASE_URL`, optional `pg` package); then `npm run deliveries` and `node src/cli.js delivered <hash> <you>` after sending each key by hand
- [ ] Set `LICENSE_HASH_SECRET`, `ADMIN_TOKEN`; set `LIVE_PAYMENTS_APPROVED=yes` only after a test-mode purchase works
- [ ] Add Terms, Privacy, and tax setup; waitlist/approvals/audit still use JSON files (MVP only); webhook licenses are in the SQLite/Postgres store
- [ ] Choose host and deploy (owner action); put TLS in front
- [ ] Review and approve `LAUNCH.md` copy, then post manually
