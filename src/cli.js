// Human approval CLI: node src/cli.js list | approve <id> | reject <id> | deliveries | delivered <hash> <approver> | migrate-json <file>
import { loadConfig } from './config.js';
import { makeStore } from './store.js';
import { makeAudit } from './audit.js';
import { decide } from './approvals.js';
import { makeLicenseWebhook } from './webhook.js';
import { migrateFromLegacyJson } from './license-webhook/async.mjs';
const cfg = loadConfig();
const store = makeStore(cfg.dataDir), audit = makeAudit(cfg.dataDir);
const [cmd, id, approver] = process.argv.slice(2);
const lwOrExit = async () => {
  const lw = makeLicenseWebhook(cfg, audit);
  await lw.ready;
  if (lw.error) { console.error('license store unavailable: ' + lw.error.message); process.exit(1); }
  return lw;
};
if (cmd === 'list') console.log(JSON.stringify(store.read('approvals', []).filter((i) => i.status === 'pending'), null, 2));
else if (cmd === 'approve' || cmd === 'reject') console.log(decide(store, audit, id, cmd === 'approve', process.env.USER || 'cli'));
else if (cmd === 'deliveries') {
  // Plaintext keys: protect this output. Deliver by hand; this CLI never emails or calls Stripe.
  console.error('WARNING: output contains plaintext license keys. Do not paste into logs or chat.');
  console.log(JSON.stringify(await (await lwOrExit()).pendingDeliveries(), null, 2));
} else if (cmd === 'delivered') {
  if (!id || !approver) { console.error('usage: delivered <hash> <approver>'); process.exit(1); }
  try { await (await lwOrExit()).markDelivered(id, approver); console.log('marked delivered (plaintext dropped) by ' + approver); }
  catch (e) { console.error(e.message); process.exit(1); }
} else if (cmd === 'migrate-json') {
  // One-off, idempotent import of an old JSON license DB (e.g. data/licenses-webhook.json) into the configured store.
  if (!id) { console.error('usage: migrate-json <file>'); process.exit(1); }
  try { console.log(JSON.stringify(await migrateFromLegacyJson(id, (await lwOrExit()).store))); }
  catch (e) { console.error(e.message); process.exit(1); }
} else console.log('usage: list | approve <id> | reject <id> | deliveries | delivered <hash> <approver> | migrate-json <file>');
process.exit(process.exitCode || 0);
