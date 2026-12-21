// ============================================================
// walletStudioPreview.test.js — Wallet Studio on the previews (AV2-4B)
//
// The page takes its server only from js/deals-routing.js (default deny); outside the live
// site it offers no real pass and no page editor. Everything else is as before.
//
// Run: node tests/walletStudioPreview.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const PUB = path.join(ROOT, 'frontend', 'public');
const read = (f) => fs.readFileSync(path.join(PUB, f), 'utf8').replace(/\r\n/g, '\n');
const page = read('wallet-pass-studio.html');
const { WALLET_BASE, walletPage } = require('./helpers/walletPort');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const PROD = 'https://api.qraivy.com', PREVIEW = 'https://qraivy-deals-api-deals-preview.up.railway.app', SITE = 'https://deals-preview.qraivy.com';

// the page's real script with the real routing file, for one address
function run(host, { routingFile = true, lang = 'en', programs } = {}) {
  const els = new Map(), calls = [];
  const el = () => ({ style: {}, attrs: {}, kids: [], href: '#', value: '', textContent: '', innerHTML: '', src: '', disabled: false,
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { this.attrs['-' + k] = true; if (k === 'href') this.href = undefined; }, appendChild(k) { this.kids.push(k); }, addEventListener() {} });
  const get = (id) => { if (!els.has(id)) els.set(id, el()); return els.get(id); };
  const window = { location: { hostname: host, origin: 'https://' + host, search: '' }, addEventListener() {}, Clerk: { session: { getToken: async () => 'tok' } } };
  const copied = [];
  const box = { window, URL, URLSearchParams, console, setTimeout: () => 0, FormData: class { append() {} }, navigator: { clipboard: { writeText: async (t) => { copied.push(t); } } },
    localStorage: { getItem: (k) => (k === 'qraivy_lang' ? lang : null), setItem() {} },
    document: { getElementById: get, querySelector: get, querySelectorAll: () => [], createElement: el, addEventListener() {} },
    fetch: async (u, o) => { calls.push(((o && o.method) || 'GET') + ' ' + u); return { ok: true, status: 200, json: async () => (/programs/.test(u) ? { programs: programs || [{ slug: 'p1', businessName: 'P', isBusinessWalletCard: true, loyaltyEnabled: false }] } : { slug: 'p1', businessName: 'P', sections: '{}', url: 'https://img/x.png' }) }; } };
  vm.createContext(box);
  if (routingFile) vm.runInContext(read('js/deals-routing.js'), box);
  const script = page.match(/\(function\(\)\{\s*'use strict';[\s\S]*?\n\}\)\(\);/)[0];
  vm.runInContext(script.replace(/\n\}\)\(\);$/, '\n window.T = { init: init, render: render, waitForClerk: waitForClerk, saveWalletCard: saveWalletCard, uploadLogoImage: uploadLogoImage, uploadHeroImage: uploadHeroImage, removeLogoImage: removeLogoImage, removeHeroImage: removeHeroImage };\n})();'), box);
  return { T: window.T, get, calls, copied };
}
async function everything(r) {
  await r.T.init(); await new Promise((x) => setImmediate(x));
  r.get('wce-name').value = 'New'; r.get('wce-color').value = '#112233';
  await r.T.saveWalletCard(); await r.T.uploadLogoImage({}); await r.T.uploadHeroImage({}); await r.T.removeLogoImage(); await r.T.removeHeroImage();
}

test('the page differs from ' + WALLET_BASE + ' only by the listed edits (helpers/walletPort.js)', () => {
  const was = execFileSync('git', ['show', WALLET_BASE + ':frontend/public/wallet-pass-studio.html'], { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n');
  assert.equal(page, walletPage(was));
});
test('no fixed server address is left; the routing file loads before the page script', () => {
  assert.ok(!/https:\/\/(api|www)\.qraivy\.com/.test(page));
  assert.ok(page.indexOf('src="js/deals-routing.js"') !== -1 && page.indexOf('src="js/deals-routing.js"') < page.indexOf("'use strict'"));
});
test('live site: same requests and links as before', async () => {
  for (const host of ['www.qraivy.com', 'qraivy.com']) {
    const r = run(host); await everything(r);
    assert.ok(r.calls.length >= 12 && r.calls.every((c) => c.split(' ')[1].startsWith(PROD + '/')), host);
    assert.deepEqual([...new Set(r.calls.map((c) => c.replace(/\?_=\d+/, '')))].sort(), ['GET ' + PROD + '/api/lp/p1', 'GET ' + PROD + '/loyalty/programs', 'POST ' + PROD + '/lp', 'POST ' + PROD + '/lp/upload-logo/p1', 'POST ' + PROD + '/lp/upload-strip/p1']);
    assert.deepEqual(['wps-apple-dl', 'wps-google-save', 'wps-welcome', 'wps-edit-brand'].map((i) => r.get(i).href), [PROD + '/lp/wallet/apple/p1', PROD + '/lp/wallet/google/p1', PROD + '/lp/welcome/p1', 'smart-qr-detail.html?slug=p1&section=style']);
    assert.ok(!r.get('wps-apple-dl').attrs['aria-disabled'] && r.get('wps-preview-note').style.display !== 'block', 'no preview note');
  }
});
test('deals-preview: only its own server; no real pass, no page editor; welcome page and copied link from the preview server', async () => {
  for (const lang of ['en', 'de']) {
    const r = run('deals-preview.qraivy.com', { lang }); await everything(r);
    assert.ok(r.calls.length >= 12 && r.calls.every((c) => c.split(' ')[1].startsWith(PREVIEW + '/')));
    for (const id of ['wps-apple-dl', 'wps-google-save', 'wps-edit-brand']) { assert.equal(r.get(id).href, undefined, id); assert.equal(r.get(id).attrs['aria-disabled'], 'true', id); }
    assert.equal(r.get('wps-welcome').href, PREVIEW + '/lp/welcome/p1');
    r.get('wps-copy').onclick(); assert.deepEqual(r.copied, [PREVIEW + '/lp/welcome/p1']);
    assert.match(r.get('wps-preview-note').textContent, lang === 'de' ? /^Vorschau: Echte Apple/ : /^Preview: real Apple/);
  }
});
test('admin-preview, Vercel builds, unknown and look-alike addresses, or no routing file: zero requests, a notice with the preview link', async () => {
  const hosts = ['admin-preview.qraivy.com', 'qraivy-abc.vercel.app', 'preview.qraivy.com', 'plan-preview.qraivy.com', 'www.qraivy.com.evil.example', ''];
  for (const [host, opt] of hosts.map((h) => [h, {}]).concat([['www.qraivy.com', { routingFile: false }], ['deals-preview.qraivy.com', { routingFile: false }]])) {
    const r = run(host, opt); r.T.waitForClerk(0); await r.T.init();
    assert.deepEqual(r.calls, [], host);
    const b = r.get('wps-blocked'); assert.equal(b.style.display, 'block', host);
    assert.equal(b.kids[0].href, SITE + '/wallet-pass-studio.html', host);
    assert.notEqual(r.get('wps-body').style.display, 'block', host);
  }
  // even a call made by hand has no address to reach
  const r = run('admin-preview.qraivy.com'); await r.T.render('p1'); await r.T.saveWalletCard();
  assert.ok(r.calls.every((c) => c.split(' ')[1].startsWith('about:blank#')), r.calls.join());
});
test('a preview without pages does not offer the live onboarding', async () => {
  const r = run('deals-preview.qraivy.com', { programs: [] }); r.calls.length = 0;
  const p = run('www.qraivy.com', { programs: [] }); 
  // the harness answers an empty list only through "programs"
  await r.T.init(); await p.T.init();
  assert.equal(r.get('#wps-empty a').style.display, 'none'); assert.notEqual(p.get('#wps-empty a').style.display, 'none');
});
test('shared navigation: Marketing current, return link, no old sidebar; the page remembers the chosen page', () => {
  assert.ok(page.includes('<body class="av2-module">'));
  assert.equal((page.match(/window\.QraivyAdminV2\.render\('wallet'\)/g) || []).length, 1);
  assert.equal((page.match(/<nav data-av2-crumb><\/nav>/g) || []).length, 1);
  assert.ok(!/id="sidebar"|id="mob-btn"|id="sb-|sb-signout|sb-collapsed|NAV_T|margin-left:240px/.test(page));
  const order = ['js/qraivy-lang.js', 'js/admin-shell.js', 'js/admin-v2/data.js', 'js/admin-v2/shell.js', 'js/deals-routing.js'].map((x) => page.indexOf('src="' + x + '"'));
  assert.ok(order.every((n, i) => n !== -1 && (i === 0 || n > order[i - 1])));
  assert.ok(page.includes("history.replaceState(null, '', '?slug='+encodeURIComponent(this.value))"));
});
test('small visual fixes: 44px to tap on phones and tablets, equal paired buttons, space below the name, an Apple mark every device shows', () => {
  assert.ok(!/F8FF|\uF8FF/i.test(page) && page.includes('<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true"'));
  const phone = page.match(/@media\(max-width:768px\)\{(\.wps-btn[^}]*)\{min-height:44px\}/);
  for (const x of ['.wps-btn', '.wps-link', '.wps-picker select', '.wce-input', '.wce-color-input', '#wps-retry']) assert.ok(phone && phone[1].includes(x), x);
  assert.equal((page.match(/<div class="wce-buttons"/g) || []).length, 3);
  assert.ok(page.includes('#apw-loyalty-block>.apw-reward-label'));
});
test('all texts exist in both languages', () => {
  const t = vm.runInNewContext('(' + page.match(/var WPS_T = (\{[\s\S]*?\n  \});/)[1] + ')');
  assert.deepEqual(Object.keys(t.en).sort(), Object.keys(t.de).sort());
  for (const k of [...page.matchAll(/data-i18n="(w[^"]+)"/g)].map((m) => m[1])) assert.ok(t.en[k] && t.de[k], k);
});
test('shared navigation: Wallet opens the isolated preview from admin-preview, stays on deals-preview, same site when live', () => {
  const shell = read('js/admin-v2/shell.js');
  const at = (host, acc) => { const s = shell.slice(shell.indexOf('  var R = {'), shell.indexOf('  function pushUrl(')); const c = { window: { location: { hostname: host }, QraivyAdminV2Data: { isAcceptancePreview: () => acc } } }; vm.runInNewContext(s.replace('  var R =', 'R =') + '\nthis.out = R;', c); return c.out; };
  assert.equal(at('admin-preview.qraivy.com', true).wallet, SITE + '/wallet-pass-studio.html');
  assert.equal(at('deals-preview.qraivy.com', false).wallet, '/wallet-pass-studio.html');
  assert.equal(at('www.qraivy.com', false).wallet, '/wallet-pass-studio.html');
  assert.equal(at('deals-preview.qraivy.com', false).marketing, 'https://admin-preview.qraivy.com/admin-v2/marketing.html');
});

(async () => {
  let passed = 0, failed = 0; console.log('walletStudioPreview');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
