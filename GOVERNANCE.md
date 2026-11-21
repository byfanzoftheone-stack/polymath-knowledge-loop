# Governance

## Principles
No spend, publishing, or outbound communication happens without explicit human approval. Everything sensitive is logged.

## Guardrails (implemented)
| Guardrail | Where | Behavior |
|---|---|---|
| Human approval | `src/approvals.js`, `src/cli.js` | `spend`, `publish`, `outbound` actions are queued as pending; only `node src/cli.js approve <id>` (a human) approves. |
| Live payments off by default | `src/checkout.js` | Stripe is called only if key, price AND `LIVE_PAYMENTS_APPROVED=yes` are all set; otherwise stub with no network call. |
| Audit log | `src/audit.js` | Append-only `data/audit.jsonl`; values under key/token/secret/password/authorization fields are redacted; waitlist emails are not logged. |
| No secrets in code | `src/config.js`, `.env.example`, `.gitignore` | All secrets come from env; `.env` is git-ignored; license keys stored only as HMAC hashes. |
| Rate limits | `src/ratelimit.js` | Per-IP fixed window (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`), returns 429, logged. |
| Admin auth | `src/app.js` | Key issuance requires `ADMIN_TOKEN` (constant-time compare). |
| Webhook keys | `src/webhook.js` | Signature verified over raw body; keys hashed at rest; plaintext sits in an outbox until a human delivers it (`node src/cli.js deliveries`, `delivered <hash> <approver>`). Store: SQLite (`LICENSE_DB`, default `./data/licenses.sqlite`, needs a persistent volume) or Postgres (`LICENSE_DATABASE_URL`; the `pg` package is OPTIONAL and not in dependencies). Event claim + key issue + outbox write are one transaction (duplicates issue one key). Fail closed: unconfigured store => webhook 503 and webhook-issued keys denied. Plaintext keys sit in the outbox until delivered: protect the DB file. Move an old JSON DB with `node src/cli.js migrate-json <file>`. No email is sent and Stripe is never called by this path. |

## Known limits
Rate limiter is in-memory and per-process; behind a proxy, client IP needs trusted-proxy handling. JSON storage is not concurrency-safe at scale. Approval queue is a gate for callers to use; no automated sender exists in this repo.

## Owner responsibilities
Rotate secrets if exposed, review `audit.jsonl`, approve pricing, and handle privacy requests for the waitlist file.
