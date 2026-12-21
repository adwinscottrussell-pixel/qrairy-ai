// ============================================================
// loyaltyStagingReadOnly.test.js — AV2-4A-SAFETY-02
//
// On the isolated preview (APP_ENV=staging) loading Loyalty programs never writes:
// no stamp code is created, renewed or replaced. Production is exactly as before
// (LOYALTY-READ-01 stays open there).
//
// Run: node tests/loyaltyStagingReadOnly.test.js
// ============================================================
const assert = require('assert/strict');
const path = require('path');
const { execFileSync } = require('child_process');
const fs = require('fs');
const ROOT = path.join(__dirname, '..', '..');
const SRC = path.join(__dirname, '..', 'src');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const DAY = 24 * 60 * 60 * 1000;
const tokenRows = () => [
  { slug: 'valid', token: 'validcode', expiresAt: new Date(Date.now() + 200 * DAY) },
  { slug: 'short', token: 'dailycode', expiresAt: new Date(Date.now() + 0.4 * DAY) },
  { slug: 'expired', token: 'oldcode', expiresAt: new Date(Date.now() - 60 * DAY) },
];
const PAGES = ['valid', 'short', 'expired', 'missing'].map((slug) => ({ id: 'id-' + slug, slug, businessName: slug, userId: 'user_owner', sections: '{}', createdAt: new Date(0), updatedAt: new Date(0) }));

// the real controller with a database that records every call
function load(isStaging) {
  const db = { tokens: tokenRows(), calls: [] };
  const answer = {
    'landingPage.findMany': (a) => PAGES.filter((p) => p.userId === a.where.userId),
    'landingPage.findUnique': (a) => PAGES.find((p) => p.id === a.where.id || p.slug === a.where.slug) || null,
    'stampToken.findFirst': (a) => db.tokens.filter((t) => t.slug === a.where.slug && t.expiresAt > a.where.expiresAt.gt)[0] || null,
    'stampToken.create': (a) => { db.tokens.push(a.data); return a.data; },
    'stampSettings.findUnique': () => ({ goal: 5, rewardName: 'Coffee', enabled: true }), 'stampSettings.upsert': () => ({}),
    'pass.findUnique': () => null, 'stampEntry.count': () => 0, 'rewardEvent.count': () => 0,
  };
  const prisma = new Proxy({}, { get: (_, model) => new Proxy({}, { get: (__, op) => async (a) => { const k = model + '.' + op; db.calls.push(k); if (!answer[k]) throw new Error('unexpected database call ' + k); return answer[k](a); } }) });
  const seed = (id, exports) => { require.cache[id] = { id, filename: id, loaded: true, exports }; };
  seed(require.resolve('@prisma/client'), { PrismaClient: function () { return prisma; } });
  seed(path.join(SRC, 'utils', 'prismaClient.js'), prisma);
  seed(path.join(SRC, 'config', 'stagingPolicy.js'), { isStaging, policy: isStaging ? {} : null });
  seed(path.join(SRC, 'services', 'webPushPages.js'), { countActiveBySlug: async () => 0 });
  const file = path.join(SRC, 'controllers', 'loyaltyAdminController.js'); delete require.cache[file];
  return { ctl: require(file), db };
}
async function call(fn, req) { const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } }; await fn(req, res); return res; }
const WRITES = /\.(create|createMany|update|updateMany|upsert|delete|deleteMany)$|\$/;
const link = (r, slug) => r.body.programs.find((p) => p.slug === slug);

test('staging: opening and refreshing the list writes nothing, for valid, short-lived, expired and missing codes', async () => {
  const { ctl, db } = load(true); const before = JSON.stringify(db.tokens);
  for (let i = 0; i < 3; i++) {
    const r = await call(ctl.listPrograms, { userId: 'user_owner' });
    assert.equal(r.statusCode, 200); assert.equal(r.body.programs.length, 4);
    assert.ok(link(r, 'valid').stampUrl.endsWith('/stamp/valid/validcode') && link(r, 'valid').redeemUrl.endsWith('/redeem/valid/validcode'), 'an existing lasting code is reported unchanged');
    for (const s of ['short', 'expired', 'missing']) assert.deepEqual([link(r, s).stampUrl, link(r, s).nfcUrl, link(r, s).redeemUrl], [null, null, null], s + ': no link, never ".../null"');
  }
  assert.deepEqual(db.calls.filter((c) => WRITES.test(c)), []);
  assert.equal(JSON.stringify(db.tokens), before);
});
test('staging: a single program, saving and pausing create no code either; only the settings are written', async () => {
  const { ctl, db } = load(true); const before = JSON.stringify(db.tokens);
  assert.equal((await call(ctl.getProgram, { userId: 'user_owner', params: { id: 'id-expired' } })).statusCode, 200);
  assert.deepEqual(db.calls.filter((c) => WRITES.test(c)), []);
  for (const [fn, req] of [[ctl.createProgram, { body: { slug: 'missing', goal: 5, rewardName: 'x' } }], [ctl.updateProgram, { params: { id: 'id-expired' }, body: { goal: 8 } }], [ctl.toggleStatus, { params: { id: 'id-short' }, body: { status: 'paused' } }]]) assert.equal((await call(fn, { userId: 'user_owner', params: {}, ...req })).statusCode, 200);
  assert.deepEqual([...new Set(db.calls.filter((c) => WRITES.test(c)))], ['stampSettings.upsert']);
  assert.equal(JSON.stringify(db.tokens), before);
});
test('staging: account permissions unchanged', async () => {
  const { ctl, db } = load(true);
  assert.deepEqual((await call(ctl.listPrograms, { userId: 'user_other' })).body.programs, []);
  assert.equal((await call(ctl.getProgram, { userId: 'user_other', params: { id: 'id-valid' } })).statusCode, 403);
  assert.equal((await call(ctl.updateProgram, { userId: 'user_other', params: { id: 'id-valid' }, body: { goal: 1 } })).statusCode, 403);
  assert.deepEqual(db.calls.filter((c) => WRITES.test(c)), []);
});
test('production: exactly as before — a lasting code is reused, otherwise one one-year code is created', async () => {
  const { ctl, db } = load(false);
  for (let i = 0; i < 2; i++) { const r = await call(ctl.listPrograms, { userId: 'user_owner' }); for (const p of r.body.programs) assert.match(p.stampUrl, /^https:\/\/api\.qraivy\.com\/stamp\/[a-z]+\/[a-z0-9]+$/); }
  assert.equal(db.calls.filter((c) => c === 'stampToken.create').length, 3, 'short, expired, missing: once each');
  assert.ok(db.tokens.slice(3).every((t) => /^[0-9a-f]{32}$/.test(t.token) && t.expiresAt > new Date(Date.now() + 360 * DAY)));
});
test('the controller differs from bc213db only by the staging rule', () => {
  const lf = (s) => s.replace(/\r\n/g, '\n');
  let now = lf(fs.readFileSync(path.join(SRC, 'controllers', 'loyaltyAdminController.js'), 'utf8'));
  const undo = (a, b) => { assert.equal(now.split(a).length, 2, a.slice(0, 50)); now = now.replace(a, () => b); };
  undo("const stagingPolicy = require('../config/stagingPolicy');\n", '');
  const i = now.indexOf('  // AV2-4A-SAFETY-02:'), end = '  if (stagingPolicy.isStaging) return null;\n', j = now.indexOf(end);
  assert.ok(i > 0 && j > i); now = now.slice(0, i) + now.slice(j + end.length);
  undo('  // token is null only on the isolated preview (see above): no link then\n', '');
  undo("const stampUrl = token ? 'https://api.qraivy.com/stamp/' + landingPage.slug + '/' + token : null;", "const stampUrl = 'https://api.qraivy.com/stamp/' + landingPage.slug + '/' + token;");
  undo("const redeemUrl = token ? 'https://api.qraivy.com/redeem/' + landingPage.slug + '/' + token : null;", "const redeemUrl = 'https://api.qraivy.com/redeem/' + landingPage.slug + '/' + token;");
  assert.equal(now, lf(execFileSync('git', ['show', 'bc213db:backend/src/controllers/loyaltyAdminController.js'], { cwd: ROOT, encoding: 'utf8' })));
});

(async () => {
  let passed = 0, failed = 0; console.log('loyaltyStagingReadOnly');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
