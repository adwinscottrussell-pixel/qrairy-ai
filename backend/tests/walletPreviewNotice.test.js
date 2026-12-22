// ============================================================
// walletPreviewNotice.test.js — "Wallet is off in this preview" (WALLET-E2E-01A)
//
// The layer in front of the staging gate changes how a refusal looks, never what is allowed.
// Run: node tests/walletPreviewNotice.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');
const { createStagingGate } = require('../src/middleware/stagingGate');
const { walletPreviewNotice, withCustomerNotice, TEXT } = require('../src/middleware/walletPreviewNotice');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const HTML = 'text/html,application/xhtml+xml,*/*;q=0.8';
const PAGE = '<!DOCTYPE html><html lang="de"><head></head><body><button onclick="addAppleWallet()">A</button></body></html>';

let reached = [], lookups = 0;
// The real gate with the layer in front, as index.js mounts them. `open` lets the refused routes through.
function server(open) {
  const app = express();
  app.use(walletPreviewNotice);
  if (!open) app.use(createStagingGate({ allowedUserIds: ['user_a'], authenticate: (q, r) => r.status(401).json({ error: 'Unauthorized.' }), findPageOwner: async () => { lookups++; return null; } }));
  app.get('/lp/missing', (q, r) => r.status(404).send(PAGE));
  app.get(['/lp/:slug', '/lp/welcome/:slug'], (q, r) => r.send(PAGE));
  app.use((q, r) => { reached.push(q.method + ' ' + q.path); r.status(open === 404 ? 404 : 200).json({ real: true }); });
  return new Promise((ok) => { const s = http.createServer(app).listen(0, '127.0.0.1', () => ok(s)); });
}
const call = (s, method, p, headers = {}) => new Promise((ok, no) => {
  http.request({ port: s.address().port, host: '127.0.0.1', method, path: p, headers }, (r) => { let b = ''; r.on('data', (d) => { b += d; }); r.on('end', () => ok({ s: r.statusCode, h: r.headers, b })); }).on('error', no).end();
});
const REFUSED = ['/lp/wallet/apple/s-1', '/lp/wallet/google/s-1', '/lp/card/s-1'];
const JSON_404 = '{"error":"Not available on staging.","code":"staging_scope"}';

test('a browser gets a readable page, still 404; nothing behind the gate runs', async (s) => {
  reached = []; lookups = 0;
  for (const p of REFUSED) {
    const r = await call(s, 'GET', p, { accept: HTML });
    assert.equal(r.s, 404, p); assert.match(r.h['content-type'], /text\/html/); assert.equal(r.h['cache-control'], 'no-store'); assert.match(r.h.vary, /Accept/);
    assert.ok(r.b.includes(TEXT.en.title) && r.b.includes(TEXT.en.saved) && !r.b.includes('staging_scope'), p);
    assert.ok(r.b.includes('href="/lp/s-1"') && r.b.includes('localStorage.removeItem("wEnr_s-1")'), p);
  }
  assert.deepEqual([reached, lookups], [[], 0]);
});
test('every other caller keeps the exact JSON answer', async (s) => {
  for (const p of REFUSED) for (const h of [{}, { accept: '*/*' }, { accept: 'application/json' }]) {
    const r = await call(s, 'GET', p, h); assert.deepEqual([r.s, r.b], [404, JSON_404], p);
  }
  for (const [m, p] of [['POST', '/lp/wallet/apple/s-1'], ['DELETE', '/lp/card/s-1'], ['GET', '/lp/wallet/apple/s-1/x'], ['GET', '/lp/wallet/other/s-1'], ['GET', '/lp/wallet-hero/s-1'], ['GET', '/lp/wallet/apple/%3Cb%3E'], ['GET', '/pass/list'], ['POST', '/wallet/push/x'], ['POST', '/wallet/v1/devices/d/registrations/p/s'], ['GET', '/wallet/v1/passes/p/s'], ['GET', '/manifest/s-1'], ['GET', '/lp/webpush/vapid-key/s-1']]) {
    const r = await call(s, m, p, { accept: HTML }); assert.deepEqual([r.s, r.b], [404, JSON_404], m + ' ' + p);
  }
  assert.deepEqual(reached, []);
});
test('language: ?lang, then the browser, then English; customer id kept only when it is a plain id', async (s) => {
  const t = async (q, al) => (await call(s, 'GET', REFUSED[0] + q, Object.assign({ accept: HTML }, al ? { 'accept-language': al } : {}))).b;
  assert.ok((await t('', 'de-DE,de;q=0.9,en;q=0.8')).includes(TEXT.de.title));
  assert.ok((await t('', 'en-US,de;q=0.5')).includes(TEXT.en.title));
  assert.ok((await t('?lang=de', 'en')).includes('<html lang="de">')); assert.ok((await t('?lang=en', 'de')).includes('<html lang="en">'));
  assert.ok((await t('?lang=fr&cid=c_12-3')).includes('href="/lp/s-1?cid=c_12-3"'));
  for (const bad of ['%22%3E%3Cscript%3E', 'a&cid=b', 'x'.repeat(121)]) assert.ok((await t('?cid=' + bad)).includes('href="/lp/s-1"'), bad);
});
test('customer pages get the note in their own language; errors and other pages are left alone', async (s) => {
  for (const p of ['/lp/s-1', '/lp/welcome/s-1']) { const r = await call(s, 'GET', p, { accept: HTML }); assert.equal(r.s, 200); assert.ok(r.b.includes(TEXT.de.inline) && r.b.startsWith(PAGE.slice(0, -14)) && r.b.endsWith('</body></html>'), p); }
  assert.equal((await call(s, 'GET', '/lp/missing', { accept: HTML })).b, PAGE);
  assert.ok(withCustomerNotice('<html lang="en"><body></body></html>').includes(TEXT.en.inline)); assert.equal(withCustomerNotice('plain'), 'plain');
});
test('never covers a working route: only the gate\'s own refusal is replaced', async () => {
  for (const mode of [true, 404]) { const o = await server(mode); const r = await call(o, 'GET', REFUSED[0], { accept: HTML }); o.close(); assert.deepEqual([r.s, r.b], [mode === 404 ? 404 : 200, '{"real":true}']); }
});
test('mounted only inside the staging block, before the gate; no data access, no credentials, no network', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8');
  const a = src.indexOf('if (stagingPolicy.isStaging) {'), n = src.indexOf('walletPreviewNotice'), g = src.indexOf('app.use(createStagingGate('), e = src.indexOf('\n}', a);
  assert.ok(a > 0 && a < n && n < g && g < e && src.lastIndexOf('walletPreviewNotice') < g);
  const own = fs.readFileSync(path.join(__dirname, '..', 'src', 'middleware', 'walletPreviewNotice.js'), 'utf8');
  assert.ok(!/require\(|process\.env|fetch\(|prisma/i.test(own));
});
test('index.js: exactly these two lines were added to the approved base', () => {
  const lf = (s) => s.replace(/\r\n/g, '\n');
  const base = lf(require('child_process').execFileSync('git', ['show', '12df76d:backend/src/index.js'], { cwd: __dirname, encoding: 'utf8' }));
  const added = '  // Readable answers where the gate refuses Wallet, and a note on the customer pages. Allows nothing.\n'
    + "  app.use(require('./middleware/walletPreviewNotice').walletPreviewNotice);\n";
  const now = lf(fs.readFileSync(path.join(__dirname, '..', 'src', 'index.js'), 'utf8'));
  // AV2-4C-A adds one more block (tests/helpers/campaignsIsolationPort.js)
  const { MOUNT_BLOCK } = require('./helpers/campaignsIsolationPort');
  assert.equal(now.split(added).length, 2); assert.equal(now.split(MOUNT_BLOCK).length, 2);
  assert.equal(now.replace(added, '').replace(MOUNT_BLOCK, ''), base);
});
test('both languages have the same texts', () => {
  assert.deepEqual(Object.keys(TEXT.de), Object.keys(TEXT.en)); for (const l of ['de', 'en']) for (const v of Object.values(TEXT[l])) assert.ok(v && !/[<>"&]/.test(v));
});

(async () => {
  const s = await server(); let failed = 0;
  for (const t of tests) { try { await t.fn(s); console.log('PASS ' + t.name); } catch (e) { failed++; console.log('FAIL ' + t.name + '\n' + e.stack); } }
  s.close(); console.log(`${tests.length - failed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
