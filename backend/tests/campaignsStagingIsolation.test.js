// ============================================================
// campaignsStagingIsolation.test.js — AV2-4C-A: Campaigns & Push on the isolated preview server
//
// The gate's "campaigns" group lets the owner of a test page read its counts, history and
// subscribers, and the preview server's OWN addresses (AV2-4C-FINAL-01): POST /preview/campaigns/:slug/dry-run
// (counts recipients, writes nothing, sends nothing) and POST /preview/campaigns/sample-text (fixed text, no AI).
// Production's send (POST /lp/push/:slug) and generate (POST /loyalty/campaign/generate) stay refused.
// Every outbound connection is recorded; any one fails the test.
//
// Run: node tests/campaignsStagingIsolation.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const http = require('http');
const SRC = path.join(__dirname, '..', 'src');
const R = (...p) => path.join(SRC, ...p);
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const ALICE = 'user_aliceAAAAAAAA', BOB = 'user_bobBBBBBBBBBB', MALLORY = 'user_malloryMMMMMM';
const DELIVERY = ['services/apnsService.js', 'services/emailService.js', 'services/webPushService.js', 'services/googleWalletService.js'];
const seed = (f, exports) => { require.cache[f] = { id: f, filename: f, loaded: true, exports }; };

// ── fake database: records every read and write ─────────────
const db = { reads: [], writes: [] };
const W = (name) => async () => { db.writes.push(name); throw new Error('write refused: ' + name); };
const pages = { 'loyalty-test-av2': { userId: ALICE, businessName: 'Café Beispiel' }, 'bob-page': { userId: BOB }, 'orphan': { userId: null } };
const subs = [
  { email: 'anna@example.invalid', status: 'subscribed', unsubscribedAt: null },
  { email: 'ANNA@example.invalid ', status: 'subscribed', unsubscribedAt: null },
  { email: 'ben@example.invalid', status: 'subscribed', unsubscribedAt: null },
  { email: 'carla@example.invalid', status: 'unsubscribed', unsubscribedAt: new Date() },
  { email: '', status: 'subscribed', unsubscribedAt: null },
];
const fake = {
  landingPage: { findUnique: async ({ where }) => { db.reads.push('page:' + where.slug); return pages[where.slug] ? Object.assign({}, pages[where.slug]) : null; }, update: W('landingPage.update') },
  passDevice: { count: async ({ where }) => { db.reads.push('devices:' + where.pass.serialNumber); return 0; }, findMany: async () => { db.reads.push('devices'); return []; } },
  subscriber: { findMany: async ({ where }) => { db.reads.push('subscribers:' + where.slug + ':' + where.gdprConsent); return subs.map((s) => Object.assign({}, s)); }, update: W('subscriber.update'), create: W('subscriber.create') },
  webPushPageSubscription: { findMany: async ({ where }) => { db.reads.push('webpush:' + where.slug + ':' + where.unsubscribedAt + ':' + where.subscription.expiredAt); return [
    { subscription: { id: 'w1', endpoint: 'https://push.example.invalid/a' } }, { subscription: { id: 'w1b', endpoint: 'https://push.example.invalid/a' } }, { subscription: { id: 'w2', endpoint: 'https://push.example.invalid/b' } }]; }, update: W('wpps.update') },
  pass: { updateMany: W('pass.updateMany'), findMany: async () => [] },
  pushCampaign: { create: W('pushCampaign.create'), findMany: async () => [] },
  webPushSubscription: { update: W('wps.update'), updateMany: W('wps.updateMany') },
};
seed(R('utils', 'prismaClient.js'), fake);
seed(R('middleware', 'auth.js'), { requireAuth: (req, res, next) => { const h = req.headers.authorization || ''; if (!h) return res.status(401).json({ error: 'Unauthorized.' }); req.userId = h.slice(7); return next(); }, optionalAuth: (q, s, n) => n() });

const { ALLOWED_ROUTES, matchRoute, createStagingGate } = require('../src/middleware/stagingGate');
const P = require('../src/services/previewCampaigns');
const C = require('../src/controllers/previewCampaignController');

async function through(method, url, user, owner = ALICE) {
  const gate = createStagingGate({ allowedUserIds: [ALICE, BOB], authenticate: require(R('middleware', 'auth.js')).requireAuth, findPageOwner: async (s) => { db.reads.push('gate:' + s); return owner === undefined ? null : { userId: owner }; } });
  const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } }; let passed = false;
  await gate({ method, path: url, headers: user ? { authorization: 'Bearer ' + user } : {} }, res, () => { passed = true; });
  await new Promise((r) => setImmediate(r));
  return [passed, res.statusCode, res.body && res.body.code];
}
function call(handler, { slug, user, body }) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { resolve([this.statusCode, b]); return this; } };
    Promise.resolve(handler({ params: { slug }, userId: user, body, headers: {} }, res));
  });
}

test('exactly these six Campaigns routes, slug routes for the page owner', () => {
  assert.deepEqual(ALLOWED_ROUTES.filter((r) => r.group === 'campaigns').map((r) => `${r.method} ${r.access} ${r.path.source}`), [
    'GET owner ^\\/lp\\/push\\/([A-Za-z0-9][A-Za-z0-9_-]{0,119})\\/count$',
    'GET owner ^\\/lp\\/push\\/([A-Za-z0-9][A-Za-z0-9_-]{0,119})\\/history$',
    'POST owner ^\\/preview\\/campaigns\\/([A-Za-z0-9][A-Za-z0-9_-]{0,119})\\/dry-run$',
    'POST user ^\\/preview\\/campaigns\\/sample-text$',
    'GET user ^\\/loyalty\\/subscribers\\/summary$',
    'GET owner ^\\/loyalty\\/subscribers\\/([A-Za-z0-9][A-Za-z0-9_-]{0,119})\\/detail$']);
});
test('slug routes: signed out 401, other account 403, another allowed owner 403, ownerless 403, owner passes; the page checked is the slug', async () => {
  for (const [m, p] of [['GET', '/lp/push/loyalty-test-av2/count'], ['GET', '/lp/push/loyalty-test-av2/history'], ['POST', '/preview/campaigns/loyalty-test-av2/dry-run'], ['GET', '/loyalty/subscribers/loyalty-test-av2/detail']]) {
    assert.deepEqual(await through(m, p), [false, 401, undefined], p);
    assert.deepEqual(await through(m, p, MALLORY), [false, 403, 'staging_account'], p);
    assert.deepEqual(await through(m, p, BOB), [false, 403, 'staging_owner'], p);
    assert.deepEqual(await through(m, p, ALICE, null), [false, 403, 'staging_owner'], p);
    db.reads.length = 0;
    assert.deepEqual(await through(m, p, ALICE), [true, 200, undefined], p);
    assert.deepEqual(db.reads, ['gate:loyalty-test-av2'], p);
  }
});
test('account routes: signed out 401, other account 403, allowlisted passes', async () => {
  for (const [m, p] of [['POST', '/preview/campaigns/sample-text'], ['GET', '/loyalty/subscribers/summary']]) {
    assert.deepEqual(await through(m, p), [false, 401, undefined], p);
    assert.deepEqual(await through(m, p, MALLORY), [false, 403, 'staging_account'], p);
    assert.deepEqual(await through(m, p, BOB), [true, 200, undefined], p);
  }
});
test('everything else stays refused before any code runs (production send and generate, old subscriber list, other methods, look-alikes)', async () => {
  for (const [m, p] of [['POST', '/lp/push/loyalty-test-av2'], ['POST', '/loyalty/campaign/generate'], ['GET', '/preview/campaigns/s/dry-run'], ['POST', '/preview/campaigns/s'], ['POST', '/preview/campaigns/s/send'], ['GET', '/preview/campaigns/sample-text'], ['POST', '/preview/campaigns/s/dry-run/x'],
    ['GET', '/lp/subscribers/loyalty-test-av2'], ['PUT', '/lp/push/s'], ['DELETE', '/lp/push/s'], ['GET', '/lp/push/s'], ['POST', '/lp/push/s/history'], ['POST', '/lp/push/s/count'], ['GET', '/lp/push/s/other'],
    ['POST', '/lp/push/'], ['POST', '/lp/push/..'], ['POST', '/lp/push/%2e%2e'], ['POST', '/LP/push/s'], ['POST', '/lp/push/s/'], ['GET', '/loyalty/campaign/generate'], ['POST', '/loyalty/campaign/send'], ['POST', '/loyalty/campaign'],
    ['GET', '/loyalty/subscribers/s'], ['GET', '/loyalty/subscribers'], ['POST', '/loyalty/subscribers/summary'], ['DELETE', '/loyalty/subscribers/s/detail'], ['POST', '/wallet/push/s'], ['POST', '/lp/webpush/subscribe/s'], ['POST', '/lp/subscribe/s'], ['POST', '/ai/chat']]) {
    assert.equal(matchRoute(m, p), null, m + ' ' + p);
    assert.deepEqual(await through(m, p, ALICE), [false, 404, 'staging_scope'], m + ' ' + p);
  }
});
test('earlier owner routes keep using the last path part', async () => {
  db.reads.length = 0;
  assert.deepEqual(await through('GET', '/api/lp/some-page', ALICE), [true, 200, undefined]);
  assert.deepEqual(await through('POST', '/lp/upload-strip/other-page', ALICE), [true, 200, undefined]);
  assert.deepEqual(db.reads, ['gate:some-page', 'gate:other-page']);
});

test('dry run: counts per channel, unsubscribed and duplicate addresses out, writes nothing, says nothing was sent', async () => {
  db.reads.length = 0; db.writes.length = 0;
  const [code, b] = await call(C.previewSend, { slug: 'loyalty-test-av2', user: ALICE, body: { title: 'Hallo', message: 'Nur ein Test', linkUrl: 'https://example.invalid/x' } });
  assert.equal(code, 200);
  assert.deepEqual([b.preview, b.dryRun, b.sentAnything], [true, true, false]);
  assert.deepEqual(b.wouldReach, { wallet: 0, email: 2, webPush: 2, total: 4 });
  assert.deepEqual(b.excluded, { emailUnsubscribed: 1 });
  assert.deepEqual([b.wallet, b.email, b.webPush], [{ attempted: 0, sent: 0, failed: 0 }, { attempted: 0, sent: 0, failed: 0 }, { attempted: 0, sent: 0, failed: 0 }]);
  assert.deepEqual(b.notice, { en: 'Preview: nothing was sent.', de: 'Vorschau: Es wurde nichts gesendet.' });
  assert.deepEqual(db.writes, []);
  assert.deepEqual(db.reads.sort(), ['devices:sqr-loyalty-test-av2', 'page:loyalty-test-av2', 'subscribers:loyalty-test-av2:true', 'webpush:loyalty-test-av2:null:null']);
});
test('dry run: other account, ownerless or missing page answers 404 before any recipient is read', async () => {
  for (const [slug, user] of [['bob-page', ALICE], ['orphan', ALICE], ['missing', ALICE], ['loyalty-test-av2', BOB], ['loyalty-test-av2', undefined]]) {
    db.reads.length = 0;
    const [code] = await call(C.previewSend, { slug, user, body: { title: 'a', message: 'b' } });
    assert.equal(code, 404, slug + ' ' + user);
    assert.ok(db.reads.every((r) => r.startsWith('page:')), slug + ' ' + db.reads);
  }
});
test('dry run: same limits as the editor (title 45, text 120, https link); invalid input reads no recipients', async () => {
  for (const body of [{}, { title: 'a' }, { message: 'b' }, { title: ' ', message: 'b' }, { title: 'x'.repeat(46), message: 'b' }, { title: 'a', message: 'x'.repeat(121) }, { title: 'a', message: 'b', linkUrl: 'http://x.invalid' }, { title: 'a', message: 'b', linkUrl: 'javascript:alert(1)' }, { title: 'a', message: 'b', linkUrl: 'nope' }]) {
    db.reads.length = 0;
    const [code, b] = await call(C.previewSend, { slug: 'loyalty-test-av2', user: ALICE, body });
    assert.equal(code, 400, JSON.stringify(body)); assert.equal(b.code, 'preview_invalid');
    assert.deepEqual(db.reads, ['page:loyalty-test-av2']);
  }
  const [ok] = await call(C.previewSend, { slug: 'loyalty-test-av2', user: ALICE, body: { title: 'x'.repeat(45), message: 'y'.repeat(120) } });
  assert.equal(ok, 200);
});
test('sample text: English and German for every type, within the limits, marked as no AI; unknown type falls back', async () => {
  for (const lang of ['en', 'de']) for (const type of P.TYPES) {
    const [code, b] = await call(C.previewGenerate, { user: ALICE, body: { lang, type, goal: 'x' } });
    assert.equal(code, 200); assert.deepEqual([b.preview, b.aiUsed, b.lang, b.type], [true, false, lang, type]);
    assert.ok(b.title.length <= 45 && b.body.length <= 120 && b.cta.length <= 20, lang + type);
  }
  assert.notEqual(P.SAMPLES.en.boost.title, P.SAMPLES.de.boost.title);
  const [, f] = await call(C.previewGenerate, { user: ALICE, body: { lang: 'fr', type: '__proto__' } });
  assert.deepEqual([f.lang, f.type], ['en', 'boost']);
});

test('end to end on a real server: own preview addresses work; production send/generate refused by the gate, never reached', async () => {
  const express = require('express');
  const app = express(); const hits = [];
  app.use(createStagingGate({ allowedUserIds: [ALICE, BOB], findPageOwner: async (s) => pages[s] || null }));
  app.use(express.json());
  app.use('/', require('../src/routes/previewCampaignRoutes'));
  const prod = express.Router();
  prod.post('/lp/push/:slug', (q, s) => { hits.push('production send'); s.json({}); });
  prod.post('/loyalty/campaign/generate', (q, s) => { hits.push('production generate'); s.json({}); });
  app.use('/', prod);
  const srv = http.createServer(app); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + srv.address().port;
  try {
    const post = (p, user, body) => fetch(base + p, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, user ? { authorization: 'Bearer ' + user } : {}), body: JSON.stringify(body || {}) });
    let r = await post('/preview/campaigns/loyalty-test-av2/dry-run', ALICE, { title: 'Hi', message: 'Test' }); const b = await r.json();
    assert.equal(r.status, 200); assert.equal(b.dryRun, true); assert.equal(b.wouldReach.total, 4);
    r = await post('/preview/campaigns/sample-text', ALICE, { lang: 'de', type: 'reward' }); assert.equal((await r.json()).title, P.SAMPLES.de.reward.title);
    assert.equal((await post('/preview/campaigns/bob-page/dry-run', ALICE, { title: 'a', message: 'b' })).status, 403);
    assert.equal((await post('/preview/campaigns/loyalty-test-av2/dry-run', null, { title: 'a', message: 'b' })).status, 401);
    // production's own send and generate: refused by the gate, the handler never runs
    r = await post('/lp/push/loyalty-test-av2', ALICE, { title: 'Hi', message: 'Test' }); assert.equal(r.status, 404); assert.equal((await r.json()).code, 'staging_scope');
    r = await post('/loyalty/campaign/generate', ALICE, { lang: 'de' }); assert.equal(r.status, 404); assert.equal((await r.json()).code, 'staging_scope');
    assert.equal((await fetch(base + '/lp/subscribers/loyalty-test-av2', { headers: { authorization: 'Bearer ' + ALICE } })).status, 404);
    assert.deepEqual(hits, []);
  } finally { srv.close(); }
});

test('no outbound connection and no delivery or AI code: every network entry point recorded', async () => {
  const out = [];
  const net = require('net'), tls = require('tls'), https = require('https'), http2 = require('http2'), dns = require('dns');
  const saved = { fetch: global.fetch, hr: http.request, hg: http.get, sr: https.request, sg: https.get, h2: http2.connect, nc: net.connect, ncc: net.createConnection, tc: tls.connect, dl: dns.lookup };
  global.fetch = async (u) => { out.push('fetch ' + u); throw new Error('blocked'); };
  http.request = http.get = https.request = https.get = (...a) => { out.push('http ' + String(a[0] && (a[0].href || a[0].host || a[0]))); throw new Error('blocked'); };
  http2.connect = (u) => { out.push('http2 ' + u); throw new Error('blocked'); };
  net.connect = net.createConnection = tls.connect = (...a) => { out.push('socket ' + JSON.stringify(a[0])); throw new Error('blocked'); };
  dns.lookup = (h, ...r) => { out.push('dns ' + h); const cb = r.pop(); cb(new Error('blocked')); };
  try {
    for (const k of ['controllers/previewCampaignController.js', 'services/previewCampaigns.js', 'routes/previewCampaignRoutes.js']) delete require.cache[R(k)];
    const C2 = require('../src/controllers/previewCampaignController'); require('../src/routes/previewCampaignRoutes');
    for (let i = 0; i < 3; i++) {
      assert.equal((await call(C2.previewSend, { slug: 'loyalty-test-av2', user: ALICE, body: { title: 'Hi', message: 'Test' } }))[0], 200);
      assert.equal((await call(C2.previewGenerate, { user: ALICE, body: { type: 'boost', goal: 'x' } }))[0], 200);
    }
  } finally { Object.assign(global, { fetch: saved.fetch }); http.request = saved.hr; http.get = saved.hg; https.request = saved.sr; https.get = saved.sg; http2.connect = saved.h2; net.connect = saved.nc; net.createConnection = saved.ncc; tls.connect = saved.tc; dns.lookup = saved.dl; }
  assert.deepEqual(out, []);
  const loaded = Object.keys(require.cache).map((f) => f.replace(/\\/g, '/'));
  for (const d of DELIVERY) assert.ok(!loaded.some((f) => f.endsWith('/src/' + d)), d + ' must not be loaded');
  for (const lib of ['/node_modules/resend/', '/node_modules/web-push/', '/node_modules/@anthropic-ai/sdk/', '/node_modules/@parse/node-apn/', '/node_modules/googleapis/']) assert.ok(!loaded.some((f) => f.includes(lib)), lib + ' must not be loaded');
  const srcText = ['services/previewCampaigns.js', 'controllers/previewCampaignController.js', 'routes/previewCampaignRoutes.js'].map((f) => fs.readFileSync(R(f), 'utf8')).join('\n');
  assert.doesNotMatch(srcText.replace(/^\s*\/\/.*$/gm, ''), /apnsService|emailService|webPushService|sendToRecipients|anthropic|ANTHROPIC|fetch\(|https?\.request|\.create\(|\.update\(|\.updateMany\(|\.upsert\(|\.delete/);
});

test('wiring: mounted only on the preview server, before every production router; production routes unchanged', () => {
  const idx = fs.readFileSync(R('index.js'), 'utf8').replace(/\r\n/g, '\n');
  const mount = "if (stagingPolicy.isStaging) app.use('/', require('./routes/previewCampaignRoutes'));";
  assert.equal(idx.split(mount).length, 2);
  const at = idx.indexOf(mount);
  for (const r of ["app.use('/',         qrRoutes);", "app.use('/', lpRoutes);", "app.use('/loyalty', loyaltyAdminRoutes);", "app.use('/ai',       aiRoutes);"]) assert.ok(idx.indexOf(r) > at, r);
  assert.ok(idx.indexOf(mount) > idx.indexOf("app.use(express.json("), 'after the JSON parser');
  assert.equal((idx.match(/previewCampaign/g) || []).length, 1);
  const lp = fs.readFileSync(R('routes', 'lpRoutes.js'), 'utf8'), la = fs.readFileSync(R('routes', 'loyaltyAdminRoutes.js'), 'utf8');
  assert.ok(lp.includes("router.post('/lp/push/:slug', requireAuth, handleSendPush);"));
  assert.ok(la.includes("router.post('/campaign/generate', requireAuth, generateCampaignMessage);"));
  for (const f of ['controllers/lpController.js', 'controllers/loyaltyAdminController.js', 'routes/lpRoutes.js', 'routes/loyaltyAdminRoutes.js']) assert.doesNotMatch(fs.readFileSync(R(f), 'utf8'), /previewCampaign/, f);
});

test('own addresses only: the preview router has exactly the two /preview/campaigns routes; no production router has them', () => {
  const router = require('../src/routes/previewCampaignRoutes');
  assert.deepEqual(router.stack.map((l) => Object.keys(l.route.methods).join(',') + ' ' + l.route.path), ['post /preview/campaigns/:slug/dry-run', 'post /preview/campaigns/sample-text']);
  const dir = path.join(__dirname, '..', 'src', 'routes');
  for (const file of fs.readdirSync(dir)) if (file !== 'previewCampaignRoutes.js') assert.ok(!fs.readFileSync(path.join(dir, file), 'utf8').includes('/preview/campaigns'), file);
  assert.ok(!fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8').includes('/preview/campaigns'), 'index.js mounts the router only');
});

(async () => {
  let passed = 0, failed = 0; console.log('campaignsStagingIsolation');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
