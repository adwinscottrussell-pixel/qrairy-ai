// ============================================================
// walletStagingGate.test.js — Wallet Studio on the isolated preview server (AV2-4B)
//
// Two uploads are added to the staging gate, for the page's owner only; they store in staging
// folders of an account that is not production's, or not at all. Real passes stay refused.
//
// Run: node tests/walletStagingGate.test.js
// ============================================================
const assert = require('assert/strict');
const path = require('path');
const { ALLOWED_ROUTES, matchRoute, createStagingGate } = require('../src/middleware/stagingGate');
const S = require('../src/config/pageImageStorage');
const SRC = path.join(__dirname, '..', 'src');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const ALICE = 'user_aliceAAAAAAAA', BOB = 'user_bobBBBBBBBBBB', MALLORY = 'user_malloryMMMMMM';
const TWO = ['/lp/upload-logo/wallet-test-av2', '/lp/upload-strip/wallet-test-av2'];

async function through(method, url, user, owner = ALICE) {
  let auth = 0;
  const authenticate = (req, res, next) => { auth++; const h = req.headers.authorization || ''; if (!h) return res.status(401).json({ error: 'Unauthorized.' }); req.userId = h.slice(7); return next(); };
  const gate = createStagingGate({ allowedUserIds: [ALICE, BOB], authenticate, findPageOwner: async () => ({ userId: owner }) });
  const res = { statusCode: 200, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } }; let passed = false;
  await gate({ method, path: url, headers: user ? { authorization: 'Bearer ' + user } : {} }, res, () => { passed = true; });
  await new Promise((r) => setImmediate(r));
  return [passed, res.statusCode, res.body && res.body.code, auth];
}

test('exactly these two uploads, for the page owner', () => {
  assert.deepEqual(ALLOWED_ROUTES.filter((r) => r.group === 'wallet').map((r) => `${r.method} ${r.access} ${r.path.source}`), [
    'POST owner ^\\/lp\\/upload-logo\\/[A-Za-z0-9][A-Za-z0-9_-]{0,119}$', 'POST owner ^\\/lp\\/upload-strip\\/[A-Za-z0-9][A-Za-z0-9_-]{0,119}$']);
});
test('signed out 401; account not allowed 403; another allowed account 403; page without owner 403; owner passes', async () => {
  for (const p of TWO) {
    assert.deepEqual(await through('POST', p), [false, 401, undefined, 1], p);
    assert.deepEqual(await through('POST', p, MALLORY), [false, 403, 'staging_account', 1], p);
    assert.deepEqual(await through('POST', p, BOB), [false, 403, 'staging_owner', 1], p);
    assert.deepEqual(await through('POST', p, ALICE, null), [false, 403, 'staging_owner', 1], p);
    assert.deepEqual(await through('POST', p, ALICE), [true, 200, undefined, 1], p);
  }
});
test('real passes, updates, device registration and look-alikes are refused before any code runs', async () => {
  for (const [m, p] of [['GET', '/lp/wallet/apple/s'], ['GET', '/lp/wallet/google/s'], ['GET', '/lp/wallet-hero/s'], ['GET', '/pass/list'], ['POST', '/pass/create'], ['GET', '/pass/download/x'], ['PUT', '/pass/x'], ['DELETE', '/pass/x'], ['POST', '/pass/x/asset'],
    ['POST', '/wallet/push/x'], ['GET', '/wallet/ps/x'], ['POST', '/wallet/v1/devices/d/registrations/p/s'], ['DELETE', '/wallet/v1/devices/d/registrations/p/s'], ['GET', '/wallet/v1/passes/p/s'], ['POST', '/wallet/v1/log'],
    ['GET', '/lp/upload-logo/s'], ['PUT', '/lp/upload-logo/s'], ['DELETE', '/lp/upload-strip/s'], ['POST', '/lp/upload-logo/'], ['POST', '/lp/upload-logo/s/x'], ['POST', '/lp/upload-logo/..'], ['POST', '/lp/upload-logo/%2e%2e'], ['POST', '/lp/upload-other/s'], ['POST', '/LP/upload-logo/s']]) {
    assert.equal(matchRoute(m, p), null, m + ' ' + p);
    assert.deepEqual(await through(m, p, ALICE), [false, 404, 'staging_scope', 0], m + ' ' + p);
  }
});
test('folders: production unchanged; staging has its own; never in the production account, never without an account', () => {
  assert.deepEqual([S.folderFor('logo', false, 'dwqc6n7rn'), S.folderFor('walletBanner', false, undefined)], ['qraivy-logos', 'qraivy-wallet-strips']);
  assert.deepEqual([S.folderFor('logo', true, 'preview-cloud'), S.folderFor('walletBanner', true, 'preview-cloud')], ['qraivy-logos-staging', 'qraivy-wallet-strips-staging']);
  for (const c of ['dwqc6n7rn', ' DWQC6N7RN ', '', undefined]) assert.throws(() => S.folderFor('logo', true, c), /uploads are off/);
  for (const k of ['x', '__proto__', 'constructor']) assert.throws(() => S.folderFor(k, false, 'c'));
});
test('the upload services really use it: nothing reaches Cloudinary when refused', async () => {
  const seed = (f, exports) => { require.cache[f] = { id: f, filename: f, loaded: true, exports }; };
  for (const [isStaging, cloud, expected] of [[false, 'dwqc6n7rn', ['qraivy-logos/logo-s', 'qraivy-wallet-strips/strip-s']], [true, 'preview-cloud', ['qraivy-logos-staging/logo-s', 'qraivy-wallet-strips-staging/strip-s']], [true, 'dwqc6n7rn', []]]) {
    const sent = []; process.env.CLOUDINARY_CLOUD_NAME = cloud;
    seed(require.resolve('cloudinary'), { v2: { config() {}, uploader: { upload_stream: (o, cb) => { sent.push(o.folder + '/' + o.public_id); return { end: () => cb(null, { secure_url: 'https://x' }) }; } } } });
    seed(path.join(SRC, 'config', 'stagingPolicy.js'), { isStaging });
    for (const f of ['config/pageImageStorage.js', 'services/logoUploadService.js', 'services/stripUploadService.js']) delete require.cache[path.join(SRC, f)];
    const all = [require(path.join(SRC, 'services/logoUploadService.js')).uploadLogo, require(path.join(SRC, 'services/stripUploadService.js')).uploadStrip];
    for (const up of all) { if (expected.length) await up(Buffer.from('x'), 's'); else await assert.rejects(up(Buffer.from('x'), 's'), /uploads are off/); }
    assert.deepEqual(sent, expected);
  }
});

(async () => {
  let passed = 0, failed = 0; console.log('walletStagingGate');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
