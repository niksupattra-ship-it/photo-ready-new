import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

if (!process.argv.includes('--worker')) {
  const url = new URL(process.env.UNPAID_PHOTO_TEST_DATABASE_URL || '');
  assert(['localhost', '127.0.0.1'].includes(url.hostname), 'Use an isolated local PostgreSQL cluster');
  const admin = new pg.Client({ connectionString: url.href, ssl: false });
  const name = 'unpaid_photo_test_' + crypto.randomBytes(8).toString('hex');
  await admin.connect();
  let status;
  try {
    await admin.query(`CREATE DATABASE "${name}" TEMPLATE template0 ENCODING 'UTF8'`);
    url.pathname = '/' + name;
    status = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--worker'], {
      env: { ...process.env, DATABASE_URL: url.href, PGSSLMODE: 'disable' }, stdio: 'inherit'
    }).status;
  } finally {
    await admin.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
    await admin.end();
  }
  process.exit(status ?? 1);
}

const { createUnpaidPhotoStore } = await import('../unpaid-photo-store.js');
const { createPhotoVisit } = await import('../src/photo-visit.js');
const { downloadPolicy } = await import('../download-policy-store.js');
const { createPurchasedPhotoStore } = await import('../purchased-photo-store.js');
const { createPackageUnlockCodeStore } = await import('../package-unlock-code-store.js');
const { promptpayIntentStore: intents } = await import('../promptpay-intent-store.js');
const { newWallet, creditPaid } = await import('../payment-store.js');
const { createAiJob, claimAiJob, completeAiJob, createSourceDownloadJob, getAiJob } = await import('../job-store.js');
const { THAI_PHOTO_ONLY_PACKAGE } = await import('../package-rules.js');

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: false });
const purchased = createPurchasedPhotoStore(pool);
const codes = createPackageUnlockCodeStore(pool, { prepare: downloadPolicy.ready });
const errors = [];
const store = createUnpaidPhotoStore(pool, {
  prepare: () => Promise.all([downloadPolicy.ready(), purchased.ready(), codes.ready(), intents.ready()]),
  logger: { warn(...args) { errors.push(args); } }
});
const image = { buffer: Buffer.from('source pixels'), mimetype: 'image/png' };
const visitId = () => crypto.randomBytes(16).toString('hex');
const tracked = visit => (db, scope) => store.track(visit, scope, db);
const wallet = (await newWallet()).walletId;
await getAiJob('fixture', wallet);
await downloadPolicy.ready();
await store.ready();
async function work(visit) {
  if (visit) await store.heartbeat(visit);
  return downloadPolicy.beginWork(wallet, image.buffer, '', '', null, { trackWork: visit ? tracked(visit) : undefined });
}
async function job(scope, use = 'free_fixture', complete = true) {
  const id = await createAiJob({
    walletId: wallet, usageId: use, image,
    attachWork: scope ? (db, id) => downloadPolicy.attach(wallet, scope, id, db) : undefined
  });
  await claimAiJob(id);
  if (complete) await completeAiJob(id, Buffer.from('result'), Buffer.from('alternate'));
  return id;
}
async function exists(id) {
  return Boolean((await pool.query('SELECT id FROM ai_jobs WHERE id=$1', [id])).rowCount);
}
async function hasUpload(scope) {
  return (await pool.query('SELECT canonical_image IS NOT NULL AS present FROM download_works WHERE id=$1', [scope])).rows[0].present;
}

try {
  const abandoned = visitId(), first = await work(abandoned);
  const a = await job(first);
  assert.equal((await store.close(abandoned)).removed, 2);
  assert.equal(await exists(a), false);
  assert.equal(await hasUpload(first), false);
  await store.heartbeat(abandoned);
  assert.equal((await pool.query('SELECT closed FROM photo_visits WHERE id=$1', [abandoned])).rows[0].closed, true);
  console.log('ok - departure removes the generated image, alternate, and canonical upload');

  const page = visitId(), secondPage = visitId(), shared = await work(page);
  const b = await job(shared);
  await store.trackJob(secondPage, wallet, b);
  assert.equal((await store.close(page)).removed, 0);
  assert.equal(await exists(b), true);
  await store.close(secondPage);
  assert.equal(await exists(b), false);
  console.log('ok - another active tab keeps the work until its last visit leaves');

  const paying = visitId(), checkout = await work(paying);
  const wanted = await job(checkout), sibling = await job(checkout);
  const request = { walletId: wallet, scope: checkout, packageId: THAI_PHOTO_ONLY_PACKAGE, jobId: wanted,
    email: 'fixture@example.invalid', attempt: 'unpaid-retention-fixture-1' };
  const row = await intents.reserve(request);
  await intents.bind(row.id, { id: 'pi_retentionfixture', status: 'requires_action' });
  await store.close(paying);
  assert.equal(await exists(wanted), true);
  assert.equal(await exists(sibling), true);
  await creditPaid(wallet, 'pi_retentionfixture', THAI_PHOTO_ONLY_PACKAGE, wanted);
  await intents.close(row.id, 'pi_retentionfixture');
  await store.sweep();
  assert.equal(await exists(wanted), true);
  assert.equal(await exists(sibling), false);
  assert.equal(await hasUpload(checkout), true);
  await assert.rejects(intents.reserve({ ...request, jobId: sibling, attempt: 'unpaid-retention-fixture-2' }), { status: 404 });
  console.log('ok - pending payments survive, and an exact photo purchase does not keep other results');

  const independent = visitId(), credited = await work(independent);
  const c = await job(credited, 'use_ta_fixture');
  await store.close(independent);
  assert.equal(await exists(c), true);
  assert.equal(await hasUpload(credited), true);
  console.log('ok - processing bought with account credits survives');

  const expiredVisit = visitId(), expired = await work(expiredVisit);
  const stale = await job(expired);
  await pool.query("UPDATE photo_visits SET last_seen_at=now()-interval '11 minutes' WHERE id=$1", [expiredVisit]);
  const old = await work(), past = await job(old);
  const stillCurrent = await work(), recent = await job(stillCurrent);
  await pool.query("UPDATE download_works SET created_at=now()-interval '2 days' WHERE id=$1", [old]);
  await pool.query("UPDATE ai_jobs SET updated_at=now()-interval '2 days' WHERE id=$1", [past]);
  await store.sweep();
  assert.equal(await exists(stale), false);
  assert.equal(await exists(past), false);
  assert.equal(await exists(recent), true);
  console.log('ok - server cleanup handles lost disconnects and historical unpaid work');

  const orphanVisit = visitId();
  await store.close(orphanVisit);
  const source = await createSourceDownloadJob({ walletId: wallet, key: 'fixture-source-alone', image, trackJob: tracked(orphanVisit) });
  await store.sweep();
  assert.equal(await exists(source), false);
  console.log('ok - a source upload that finishes after closing is cleaned up');

  const processing = visitId(), active = await work(processing), usage = 'trial_retention_fixture';
  await pool.query("INSERT INTO trial_previews(id,wallet_id,fingerprint,status) VALUES($1,$2,'retention-device','reserved')", [usage, wallet]);
  const inflight = await job(active, usage, false);
  await store.close(processing);
  await completeAiJob(inflight, Buffer.from('late result'));
  assert.equal(await exists(inflight), false);
  assert.equal((await pool.query('SELECT status FROM trial_previews WHERE id=$1', [usage])).rows[0].status, 'completed');
  console.log('ok - an abandoned worker cannot recreate the image or restore a free trial slot');

  const target = new EventTarget();
  target.document = new EventTarget();
  Object.assign(target, { setInterval: () => 1, clearInterval: () => {} });
  const sent = [];
  const browser = createPhotoVisit({ target, cryptoSource: crypto.webcrypto, request: async (_path, options) => sent.push(options) });
  const normal = { method: 'POST' };
  assert.equal(browser.optionsFor('/api/payments/checkout', normal), normal);
  const leased = browser.optionsFor('/api/ai-jobs', normal).headers.get('X-IDPROM-Photo-Visit');
  target.dispatchEvent(new Event('pagehide'));
  assert.equal(sent.length, 1);
  assert.equal(sent[0].keepalive, true);
  assert.deepEqual(JSON.parse(sent[0].body), { action: 'leave', visit: leased });
  console.log('ok - browser sends a small departure notification on pagehide');
  assert.deepEqual(errors, []);
} finally {
  await pool.end();
}
process.exit(0);
