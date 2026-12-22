// ============================================================
// previewCampaignGuard.test.js — AV2-4C-SAFETY-01
//
// On admin-preview and deals-preview the old Campaigns, Push and Subscriber screens must never reach
// a server; everywhere else the guard does nothing. Browser behaviour: scratch e2e (review package).
// Run: node tests/previewCampaignGuard.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PUB = path.join(__dirname, '..', '..', 'frontend', 'public');
const SRC = fs.readFileSync(path.join(PUB, 'js', 'preview-campaign-guard.js'), 'utf8');
const tests = []; const test = (name, fn) => tests.push({ name, fn });

function load(hostname) {
  const calls = [], beacons = [], xhrSent = [];
  const listeners = {};
  const doc = {
    readyState: 'complete', documentElement: { getAttribute: () => 'en', appendChild() {} }, head: { appendChild() {} },
    createElement: () => ({ setAttribute() {}, appendChild() {}, querySelector: () => null }), querySelectorAll: () => [],
    addEventListener: (t, f) => { listeners[t] = f; },
  };
  function XHR() {} XHR.prototype.open = function (m, u) { this.u = u; }; XHR.prototype.send = function () { xhrSent.push(this.u); }; XHR.prototype.dispatchEvent = function () {};
  const win = {
    location: { hostname, href: 'https://' + hostname + '/dashboard.html' }, document: doc, navigator: { language: 'de-DE', sendBeacon: (u) => { beacons.push(u); return true; } },
    localStorage: { getItem: () => null }, XMLHttpRequest: XHR, addEventListener() {}, setTimeout: (f) => f(), Event: function () {},
    fetch: (u, o) => { calls.push([(o && o.method) || 'GET', String(u && u.url || u)]); return Promise.resolve({ ok: true }); },
  };
  win.window = win;
  vm.runInNewContext(SRC, { window: win, URL, Promise, TypeError, decodeURIComponent, setTimeout: (f) => f(), Event: function () {} });
  return { win, calls, beacons, xhrSent };
}
const RISKY = ['https://www.qraivy.com/lp/push/pilot', 'https://www.qraivy.com/lp/push/pilot/count', 'https://www.qraivy.com/lp/push/pilot/history',
  'https://api.qraivy.com/loyalty/campaign/generate', 'https://api.qraivy.com/loyalty/subscribers/summary', 'https://api.qraivy.com/loyalty/subscribers/pilot/detail',
  'https://api.qraivy.com/lp/subscribers/pilot', 'https://api.qraivy.com/wallet/push/x', 'https://api.qraivy.com/loyalty/programs', 'https://api.qraivy.com/loyalty/programs?_=1',
  'https://api.qraivy.com/loyalty/programs/p1/customers', 'https://qraivy-deals-api-deals-preview.up.railway.app/lp/push/pilot', '/lp/push/pilot',
  'https://www.qraivy.com/LP/Push/pilot', 'https://www.qraivy.com//lp//push/pilot', 'https://www.qraivy.com/lp/%70ush/pilot', 'https://www.qraivy.com/x/../lp/push/pilot'];
const SAFE = ['https://api.qraivy.com/dashboard', 'https://api.qraivy.com/deals', 'https://api.qraivy.com/api/lp/pilot', 'https://api.qraivy.com/lp/stamp/settings/pilot',
  'https://api.qraivy.com/customers', 'https://www.qraivy.com/lp/pilot?preview=1', 'https://api.qraivy.com/lp/pushy', 'https://api.qraivy.com/loyalty/programsx', 'https://api.qraivy.com/lp/webpush/vapid-key/pilot'];

test('the address rules: every Campaigns, Push, Subscriber and program address, also disguised; nothing else', () => {
  const g = load('www.qraivy.com').win.QraivyPreviewCampaignGuard;
  for (const u of RISKY) assert.equal(g.blocked(u), true, u);
  for (const u of SAFE) assert.equal(g.blocked(u), false, u);
});
test('preview hosts: fetch, XMLHttpRequest and sendBeacon never send them; other requests pass', async () => {
  for (const h of ['admin-preview.qraivy.com', 'deals-preview.qraivy.com']) {
    const { win, calls, beacons, xhrSent } = load(h);
    assert.equal(win.QraivyPreviewCampaignGuard.active, true);
    for (const u of RISKY) {
      await assert.rejects(win.fetch(u, { method: 'POST' }), /preview safety/);
      await assert.rejects(win.fetch({ url: u, method: 'GET' }), /preview safety/);
      const x = new win.XMLHttpRequest(); x.open('POST', u); x.send('{}');
      assert.equal(win.navigator.sendBeacon(u, 'x'), false);
    }
    assert.deepEqual([calls, beacons, xhrSent], [[], [], []], h);
    assert.equal(win.__PREVIEW_SAFETY_BLOCKED.length, RISKY.length * 4);
    for (const u of SAFE) await win.fetch(u);
    assert.equal(calls.length, SAFE.length);
  }
});
test('every other host, production included: nothing is wrapped', () => {
  for (const h of ['www.qraivy.com', 'qraivy.com', 'localhost', 'admin-preview.qraivy.com.evil.test', 'preview.qraivy.com', 'plan-preview.qraivy.com']) {
    const { win, calls } = load(h);
    assert.equal(win.QraivyPreviewCampaignGuard.active, false, h);
    assert.equal('__PREVIEW_SAFETY_BLOCKED' in win, false);
    win.fetch(RISKY[0], { method: 'POST' }); assert.equal(calls.length, 1, h);
  }
});
test('loaded first on exactly the five pages with such screens, before any other script', () => {
  const pages = ['dashboard.html', 'smart-qr-detail.html', 'admin-v2/index.html', 'admin-v2/marketing.html', 'admin-v2/setup.html'];
  for (const p of pages) {
    const s = fs.readFileSync(path.join(PUB, p), 'utf8'); const tag = '<script src="/js/preview-campaign-guard.js"></script>';
    assert.equal(s.split(tag).length, 2, p);
    const before = s.slice(0, s.indexOf(tag));
    const others = (before.match(/<script\b[^>]*\bsrc=/g) || []).length;
    assert.ok(others <= 1 && !/fetch\(/.test(before.replace(/\/\*[\s\S]*?\*\//g, '')) , p + ': only the earlier preview stops run before it');
  }
});
// ---------- v2: fail-closed ----------
const { failSafeOf, FAILSAFE_PREFIX } = require('./helpers/campaignGuardPort');
const GUARDED = ['dashboard.html', 'smart-qr-detail.html', 'admin-v2/index.html', 'admin-v2/marketing.html', 'admin-v2/setup.html'].filter((p) => fs.existsSync(path.join(PUB, p)));
const FAILSAFE = failSafeOf(fs.readFileSync(path.join(PUB, GUARDED[0]), 'utf8'));
function runFailSafe(hostname, guard, lang) {
  const written = [], sent = [];
  const win = { location: { hostname }, localStorage: { getItem: () => lang || null }, navigator: { language: 'en-US', sendBeacon: () => { sent.push('beacon'); return true; } },
    fetch: () => { sent.push('fetch'); return Promise.resolve(); }, XMLHttpRequest: function () { sent.push('xhr'); }, WebSocket: function () {}, EventSource: function () {} };
  if (guard !== undefined) win.QraivyPreviewCampaignGuard = guard;
  const doc = { write: (h) => written.push(h), documentElement: { lang: 'en' } };
  vm.runInNewContext(FAILSAFE.replace(/^<script>/, '').replace(/<\/script>$/, ''), { window: win, document: doc, Promise, TypeError });
  return { win, written, sent };
}
test('v2 fail-safe: the same inline line directly after the guard on every guarded page, synchronous, no outside source', () => {
  for (const p of GUARDED) {
    const src = fs.readFileSync(path.join(PUB, p), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(failSafeOf(src), FAILSAFE, p);
    assert.ok(src.includes('<script src="/js/preview-campaign-guard.js"></script>\n' + FAILSAFE + '\n'), p + ': directly after the guard');
  }
  assert.ok(!/\b(src|async|defer|type)=/.test(FAILSAFE.slice(0, 20)) && FAILSAFE.startsWith(FAILSAFE_PREFIX));
  assert.ok(!/setTimeout|location\.(replace|href|assign)|addEventListener/.test(FAILSAFE), 'acts at once, not by a later redirect');
});
test('v2 fail-safe: guard missing, failed or not ready on a preview host: page stops, requests off, bilingual notice', async () => {
  const broken = [undefined, null, {}, { active: true }, { active: true, ready: false }, { active: false, ready: true }];
  for (const h of ['admin-preview.qraivy.com', 'deals-preview.qraivy.com']) for (const g of broken) for (const lang of ['de', 'en']) {
    const { win, written, sent } = runFailSafe(h, g, lang);
    assert.equal(win.__PREVIEW_SAFETY_FAILCLOSED, true);
    assert.equal(written.length, 1);
    assert.ok(written[0].endsWith('<plaintext hidden>'), 'everything after it becomes inert text');
    assert.ok(written[0].includes(lang === 'de' ? 'Diese Seite ist in der Vorschau gesperrt' : 'This page is locked in the preview'));
    assert.ok(written[0].includes(h.startsWith('deals') ? 'https://admin-preview.qraivy.com/admin-v2/marketing.html' : 'href="/admin-v2/marketing.html"'));
    await assert.rejects(win.fetch('https://www.qraivy.com/lp/push/x', { method: 'POST' }));
    assert.throws(() => new win.XMLHttpRequest());
    assert.equal(win.navigator.sendBeacon('https://www.qraivy.com/lp/push/x'), false);
    assert.throws(() => new win.WebSocket('wss://x'));
    assert.deepEqual(sent, []);
  }
});
test('v2 fail-safe: guard ready on a preview host, or any other host (production included): does nothing', () => {
  for (const h of ['admin-preview.qraivy.com', 'deals-preview.qraivy.com']) {
    const r = runFailSafe(h, { active: true, ready: true });
    assert.deepEqual([r.written, r.win.__PREVIEW_SAFETY_FAILCLOSED], [[], undefined]);
  }
  for (const h of ['www.qraivy.com', 'qraivy.com', 'localhost', 'preview.qraivy.com', 'plan-preview.qraivy.com', 'admin-preview.qraivy.com.evil.test']) for (const g of [undefined, { active: false, ready: true }]) {
    const r = runFailSafe(h, g);
    assert.deepEqual([r.written, r.win.__PREVIEW_SAFETY_FAILCLOSED], [[], undefined], h);
    r.win.fetch('x'); assert.deepEqual(r.sent, ['fetch'], h + ': fetch untouched');
  }
});
test('v2 guard: ready is set only as its very last step, on the preview hosts only', () => {
  const lastLines = SRC.replace(/\r\n/g, '\n').trim().split('\n').slice(-2).join('\n');
  assert.equal(lastLines, '  api.ready = true;\n})(window);');
  assert.equal(load('admin-preview.qraivy.com').win.QraivyPreviewCampaignGuard.ready, true);
  assert.equal(load('www.qraivy.com').win.QraivyPreviewCampaignGuard.ready, undefined);
});
test('bilingual texts, same keys, no markup', () => {
  const { TEXT } = load('www.qraivy.com').win.QraivyPreviewCampaignGuard;
  assert.deepEqual(Object.keys(TEXT.de), Object.keys(TEXT.en));
  for (const l of ['de', 'en']) for (const v of Object.values(TEXT[l])) assert.ok(v && !/[<>]/.test(v));
});

(async () => {
  let passed = 0, failed = 0; console.log('previewCampaignGuard');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 5).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
