import { createAsyncLicenseWebhook, storeFromEnv } from './license-webhook/async.mjs';

// Wires the vendored shared module (src/license-webhook/, copied unmodified) to this app's config + audit log.
// It only verifies, records and queues; it never emails or calls Stripe.
// The store is created at startup. FAIL CLOSED: if it cannot be created (not configured, `pg` missing, bad path),
// handle() answers 503 and validate() denies. Nothing is ever allowed by default.
export function makeLicenseWebhook(cfg, audit, { log = console.error } = {}) {
  const env = {
    LICENSE_DB: cfg.licenseDb || '',
    LICENSE_DATABASE_URL: cfg.licenseDatabaseUrl || '',
    LICENSE_DATABASE_SSL: cfg.licenseDatabaseSsl || '',
    LICENSE_DB_POOL_MAX: cfg.licenseDbPoolMax || '',
  };
  let lw = null, error = null;
  const ready = (async () => {
    try {
      const store = await storeFromEnv(env);
      lw = createAsyncLicenseWebhook({
        secret: cfg.stripeWebhookSecret,
        priceTiers: cfg.priceTiers,
        store,
        audit: (r) => { const { type, ...rest } = r; audit('license_webhook.' + type, rest); },
      });
      lw.store = store;
    } catch (e) {
      error = e;
      log('license webhook DISABLED (fail closed): ' + e.message);
    }
  })();
  const unavailable = () => ({ status: 503, body: { error: 'license_store_unavailable' } });
  return {
    ready,
    get error() { return error; },
    get store() { return lw && lw.store; },
    async handle(raw, sig) {
      await ready;
      if (!lw || !cfg.stripeWebhookSecret) return unavailable();
      return lw.handle(raw, sig);
    },
    async validate(key) { await ready; if (!lw) return { valid: false }; try { return await lw.validate(key); } catch { return { valid: false }; } },
    async pendingDeliveries() { await ready; if (!lw) throw error || new Error('license store unavailable'); return lw.pendingDeliveries(); },
    async markDelivered(hash, approver) { await ready; if (!lw) throw error || new Error('license store unavailable'); return lw.markDelivered(hash, approver); },
  };
}
