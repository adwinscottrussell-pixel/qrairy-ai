// ============================================================
// loyaltyStagingGate.test.js — the Loyalty requests of the isolated preview (AV2-4A)
//
// Exactly five requests are added to the staging gate, all "user" (signed in AND on
// the allowlist); the routes behind them check that the page belongs to that account.
//
// Run: node tests/loyaltyStagingGate.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { ALLOWED_ROUTES, matchRoute, createStagingGate } = require('../src/middleware/stagingGate');
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const ALICE = 'user_aliceAAAAAAAA', MALLORY = 'user_malloryMMMMMM';
const FIVE = [['POST', '/loyalty/programs'], ['PUT', '/loyalty/programs/cmabc123'], ['PATCH', '/loyalty/programs/cmabc123/status'], ['GET', '/loyalty/programs/cmabc123/customers'], ['POST', '/lp/staff-pin/loyalty-test-av2']];

async function through(method, url, user) {
  let auth = 0, owner = 0;
  const authenticate = (req, res, next) => { auth++; const h = req.headers.authorization || ''; if (!h.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized.' }); req.userId = h.slice(7); return next(); };
  const gate = createStagingGate({ allowedUserIds: [ALICE], authenticate, findPageOwner: async () => { owner++; return null; } });
  const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } }; let passed = false;
  await gate({ method, path: url, headers: user ? { authorization: 'Bearer ' + user } : {} }, res, () => { passed = true; });
  await new Promise((r) => setImmediate(r));
  return { passed, status: res.statusCode, code: res.body && res.body.code, auth, owner };
}

test('exactly these five, all "user"', () => {
  assert.deepEqual(ALLOWED_ROUTES.filter((r) => r.group === 'loyalty').map((r) => `${r.method} ${r.access} ${r.path.source}`), [
    'POST user ^\\/loyalty\\/programs$',
    'PUT user ^\\/loyalty\\/programs\\/[A-Za-z0-9_-]{1,64}$',
    'PATCH user ^\\/loyalty\\/programs\\/[A-Za-z0-9_-]{1,64}\\/status$',
    'GET user ^\\/loyalty\\/programs\\/[A-Za-z0-9_-]{1,64}\\/customers$',
    'POST user ^\\/lp\\/staff-pin\\/[A-Za-z0-9][A-Za-z0-9_-]{0,119}$',
  ]);
  for (const [m, p] of FIVE) assert.equal(matchRoute(m, p).group, 'loyalty', m + ' ' + p);
});
test('no sign-in 401, an account that is not allowlisted 403, an allowlisted account passes on to the route', async () => {
  for (const [m, p] of FIVE) {
    assert.deepEqual([(await through(m, p)).status, (await through(m, p)).passed], [401, false], m + ' ' + p);
    const r = await through(m, p, MALLORY); assert.deepEqual([r.passed, r.status, r.code], [false, 403, 'staging_account'], m + ' ' + p);
    assert.equal((await through(m, p, ALICE)).passed, true, m + ' ' + p);
  }
});
test('everything else about loyalty stays refused before any code runs', async () => {
  const denied = [['GET', '/redeem/s/tok'], ['POST', '/redeem/s/tok/confirm'], ['GET', '/lp/nfc-token/s'], ['GET', '/lp/stamp/settings/s'], ['POST', '/lp/stamp/settings/s'], ['GET', '/lp/card/s'],
    ['GET', '/lp/wallet/apple/s'], ['GET', '/lp/wallet/google/s'], ['GET', '/stamp/s/tok'], ['POST', '/stamp/s/customer'],
    ['GET', '/loyalty/programs/x'], ['DELETE', '/loyalty/programs/x'], ['PATCH', '/loyalty/programs/x'], ['POST', '/loyalty/programs/x'], ['POST', '/loyalty/programs/x/stamp'], ['GET', '/loyalty/programs/x/stats'],
    // campaign generate and the subscriber summary/detail are the Campaigns group now (campaignsStagingIsolation.test.js)
    ['POST', '/loyalty/campaign/send'], ['POST', '/loyalty/campaign/generate'], ['GET', '/loyalty/subscribers/s'], ['DELETE', '/loyalty/subscribers/s/detail'],
    ['PUT', '/loyalty/programs'], ['POST', '/loyalty/programs/'], ['PUT', '/loyalty/programs/a.b'], ['PUT', '/loyalty/programs/' + 'a'.repeat(65)], ['PUT', '/loyalty/programs/a/b'], ['PATCH', '/loyalty/programs/x/status/'], ['GET', '/loyalty/programs/x/customers/y'],
    ['PUT', '/LOYALTY/programs/x'], ['PUT', '/lp/staff-pin/s'], ['DELETE', '/lp/staff-pin/s'], ['GET', '/lp/staff-pin/s'], ['POST', '/lp/staff-pin/'], ['POST', '/lp/staff-pin/s/'], ['POST', '/lp/staff-pin/..'], ['POST', '/lp/staff-pin/%2e%2e']];
  for (const [m, p] of denied) { const r = await through(m, p, ALICE); assert.deepEqual([r.passed, r.status, r.code, r.auth, r.owner], [false, 404, 'staging_scope', 0, 0], m + ' ' + p); }
});
test('the routes behind the gate require a sign-in and check the owner themselves', () => {
  const routes = read('backend/src/routes/loyaltyAdminRoutes.js'), ctl = read('backend/src/controllers/loyaltyAdminController.js');
  for (const x of ["router.post('/programs',", "router.put('/programs/:id',", "router.patch('/programs/:id/status',", "router.get('/programs/:id/customers',"]) {
    const line = routes.split('\n').find((l) => l.startsWith(x)); assert.ok(line && line.includes('requireAuth'), x);
  }
  for (const fn of ['createProgram', 'updateProgram', 'toggleStatus', 'getCustomers']) {
    const body = ctl.slice(ctl.indexOf('async function ' + fn + '('), ctl.indexOf('\n}\n', ctl.indexOf('async function ' + fn + '(')));
    const own = body.indexOf('if (lp.userId !== userId) return res.status(403)'), write = body.search(/\.(upsert|update|create|findMany)\(/);
    assert.ok(own !== -1 && (write === -1 || own < write), fn + ': owner check before reading or writing data');
  }
  const lp = read('backend/src/controllers/lpController.js'), pin = lp.slice(lp.indexOf('async function handleSetStaffPin'), lp.indexOf('async function handleGetStaffPinStatus'));
  assert.ok(pin.indexOf('ownerOrAdmin(page, req.userId)') < pin.indexOf('landingPage.update('));
  assert.ok(/router\.post\('\/lp\/staff-pin\/:slug',\s*requireAuth/.test(read('backend/src/routes/lpRoutes.js')));
});
test('maskedId: the customer list never returns a whole customer id', () => {
  assert.ok(read('backend/src/controllers/loyaltyAdminController.js').includes("maskedId: c.customerId.slice(0, 8) + '***',"));
});

(async () => {
  let passed = 0, failed = 0; console.log('loyaltyStagingGate');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 5).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
