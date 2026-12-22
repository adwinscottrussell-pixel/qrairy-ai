// ============================================================
// setupStates.test.js — AV2-4C-SETUP-01 (owner-approved 2026-12-22)
//
// Setup no longer shows "Create first page" for every empty answer:
//   - production GET /dashboard answers 200 { dashboard: [] } WITHOUT planInfo when it cannot verify the
//     sign-in (backend/src/controllers/qrController.js handleDashboard) -> "sign-in not confirmed";
//   - a failed request -> "unavailable"; only a confirmed, page-less account is "empty".
// On admin-preview an "Account and data" panel names the signed-in account, the production source (read
// only) and, separately, the isolated preview server's page list (never counted, never mixed).
// On both preview sites no Admin V2 link starts the production onboarding.
// Browser behaviour: scratch harness av2-4c/setup-e2e.js (recorded in the review package).
//
// Run: node tests/setupStates.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const PUB = path.join(__dirname, '..', '..', 'frontend', 'public');
const read = (rel) => fs.readFileSync(path.join(PUB, rel), 'utf8').replace(/\r\n/g, '\n');
const D = require('../../frontend/public/js/admin-v2/data.js');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const PLAN = { plan: 'business' };
const page = (slug) => ({ source: 'lp', slug, createdAt: '2026-12-01T00:00:00Z' });

test('dashboardState: production\'s unverified answer, unusable answers, empty and pages', () => {
  assert.equal(D.dashboardState({ dashboard: [] }), 'unverified', 'exactly what handleDashboard returns without a verified user');
  assert.equal(D.dashboardState({ dashboard: [], planInfo: null }), 'unverified');
  assert.equal(D.dashboardState({ dashboard: [], planInfo: PLAN }), 'empty');
  assert.equal(D.dashboardState({ dashboard: [{ source: 'qr', slug: 'x' }], planInfo: PLAN }), 'empty', 'QR codes alone are not pages');
  assert.equal(D.dashboardState({ dashboard: [page('a')], planInfo: PLAN }), 'pages');
  for (const bad of [null, undefined, 'x', {}, { dashboard: 'x' }, { error: 'Server error' }]) assert.equal(D.dashboardState(bad), 'unavailable', JSON.stringify(bad));
});
test('previewPagesState: 401, 403 staging_account, other 403, errors, empty, pages', () => {
  assert.equal(D.previewPagesState(401, {}), 'unverified');
  assert.equal(D.previewPagesState(403, { code: 'staging_account' }), 'not-enabled');
  assert.equal(D.previewPagesState(403, { code: 'staging_scope' }), 'unavailable');
  assert.equal(D.previewPagesState(500, null), 'unavailable');
  assert.equal(D.previewPagesState(200, { pages: 'x' }), 'unavailable');
  assert.equal(D.previewPagesState(200, { pages: [] }), 'empty');
  assert.equal(D.previewPagesState(200, { pages: [{ slug: 'a' }] }), 'pages');
});
test('preview server: read only from admin-preview, only GET /deals/pages, never anything else', () => {
  assert.equal(D.PREVIEW_API, 'https://qraivy-deals-api-deals-preview.up.railway.app');
  assert.equal(D.previewBase({ hostname: 'admin-preview.qraivy.com', search: '' }), D.PREVIEW_API);
  for (const h of ['www.qraivy.com', 'qraivy.com', 'deals-preview.qraivy.com', 'localhost', 'preview.qraivy.com']) assert.equal(D.previewBase({ hostname: h, search: '?av2acceptance=1' }), '', h);
  const ap = { api: 'https://api.qraivy.com', push: 'https://www.qraivy.com', preview: D.previewBase({ hostname: 'admin-preview.qraivy.com' }) };
  const www = { api: 'https://api.qraivy.com', push: 'https://www.qraivy.com', preview: '' };
  assert.equal(D.checkRequest('GET', D.PREVIEW_API + '/deals/pages', ap), null);
  assert.ok(D.checkRequest('GET', D.PREVIEW_API + '/deals/pages', www), 'refused off admin-preview');
  for (const m of ['POST', 'PUT', 'DELETE']) assert.ok(D.checkRequest(m, D.PREVIEW_API + '/deals/pages', ap), m);
  for (const p of ['/deals', '/dashboard', '/deals/pages?x=1', '/lp/push/a', '/loyalty/subscribers/summary']) assert.ok(D.checkRequest('GET', D.PREVIEW_API + p, ap), p);
  assert.ok(D.checkRequest('GET', 'https://api.qraivy.com/deals/pages', ap), 'the page list is never read from production');
});

async function withFetch(answer, fn, host) {
  const was = { fetch: globalThis.fetch, location: globalThis.location }; const calls = [];
  globalThis.fetch = (url, opts) => { calls.push([opts && opts.method, url]); return answer(url); };
  globalThis.location = { hostname: host || 'admin-preview.qraivy.com', search: '' };
  try { return await fn(calls); } finally { globalThis.fetch = was.fetch; if (was.location === undefined) delete globalThis.location; else globalThis.location = was.location; }
}
const res = (status, body) => Promise.resolve({ status, ok: status >= 200 && status < 300, json: () => (typeof body === 'string' ? Promise.reject(new Error('no json')) : Promise.resolve(body)) });

test('loadDashboardResult: the four cases, GET only, no retry storm', async () => {
  const cases = [[() => res(200, { dashboard: [] }), 'unverified'], [() => res(401, {}), 'unverified'], [() => res(403, {}), 'unverified'],
    [() => res(502, 'bad gateway'), 'unavailable'], [() => Promise.reject(new TypeError('network')), 'unavailable'], [() => res(200, 'not json'), 'unavailable'],
    [() => res(200, { dashboard: [], planInfo: PLAN }), 'empty'], [() => res(200, { dashboard: [page('a')], planInfo: PLAN }), 'pages']];
  for (const [a, want] of cases) {
    await withFetch(a, async (calls) => {
      const r = await D.loadDashboardResult('tok');
      assert.equal(r.state, want); assert.deepEqual(calls, [['GET', 'https://api.qraivy.com/dashboard']]);
    });
  }
});
test('loadPreviewPages: names only; off (no request at all) on every other host', async () => {
  await withFetch(() => res(200, { pages: [{ slug: 'loyalty-test-av2', businessName: 'Loyalty Test AV2', status: 'draft', updatedAt: 'x', secret: 'y' }] }), async (calls) => {
    const r = await D.loadPreviewPages('tok');
    assert.deepEqual(r, { state: 'pages', pages: [{ slug: 'loyalty-test-av2', name: 'Loyalty Test AV2' }] });
    assert.deepEqual(calls, [['GET', D.PREVIEW_API + '/deals/pages']]);
  });
  await withFetch(() => res(403, { code: 'staging_account' }), async () => assert.equal((await D.loadPreviewPages('tok')).state, 'not-enabled'));
  await withFetch(() => Promise.reject(new Error('down')), async () => assert.equal((await D.loadPreviewPages('tok')).state, 'unavailable'));
  for (const h of ['www.qraivy.com', 'deals-preview.qraivy.com', 'localhost']) await withFetch(() => res(200, { pages: [] }), async (calls) => {
    assert.deepEqual(await D.loadPreviewPages('tok'), { state: 'off', pages: [] }); assert.equal(calls.length, 0, h);
  }, h);
});

test('navigation: Create page opens Setup\'s explanation on both preview sites; production keeps its onboarding route', () => {
  const s = read('js/admin-v2/shell.js');
  assert.ok(s.includes("createPage: '/dashboard.html?launch=onboarding',"));
  assert.ok(s.includes("if (_acc || _host === 'admin-preview.qraivy.com' || _host === 'deals-preview.qraivy.com') R.createPage = '/admin-v2/setup.html#create-off';"));
  assert.ok(s.indexOf("R.createPage = '/admin-v2/setup.html#create-off'") < s.indexOf("Object.keys(R).forEach(function (k) { if (!STAY_ON_SITE[k]) R[k] = ADMIN_PREVIEW_ORIGIN + R[k]; });"), 'before the deals-preview mapping');
});
test('setup.js: three messages, preview empty state without any create link, panel only on preview sites, no write', () => {
  const s = read('js/admin-v2/setup.js');
  assert.ok(s.includes('D.loadDashboardResult(tok)') && !s.includes('D.loadDashboard(tok)'));
  assert.ok(s.includes("if (res.state === 'unavailable')") && s.includes("if (res.state === 'unverified')"));
  // the preview branch of the empty state links only to Home; the production branch keeps R.createPage
  const empty = s.slice(s.indexOf('main.innerHTML = top + (PREVIEW'), s.indexOf('return;', s.indexOf('main.innerHTML = top + (PREVIEW')));
  const pv = empty.slice(0, empty.indexOf(': \'<section'));
  assert.ok(pv.includes("stateCard(t('emptyPvH'), t('emptyPvP')") && pv.includes('R.home') && !pv.includes('R.createPage'), pv);
  assert.ok(empty.slice(empty.indexOf(': \'<section')).includes('R.createPage'), 'production unchanged');
  assert.ok(s.includes("var PREVIEW = D.isAcceptancePreview() || location.hostname === 'deals-preview.qraivy.com';"));
  assert.ok(s.includes("if (!PREVIEW) return '';"), 'panel only on the preview sites');
  assert.doesNotMatch(s, /fetch\(|XMLHttpRequest|sendBeacon|method:\s*'(POST|PUT|PATCH|DELETE)'|launch=onboarding|localStorage\.setItem/);
  // sign out + sign in: the user's own action only
  assert.ok(s.includes("document.getElementById('setup-reauth').addEventListener('click'"));
  assert.equal((s.match(/Clerk\.signOut\(/g) || []).length, 1);
});
test('texts: German and English complete and alike; formal German; HTML-escaped names and e-mail', () => {
  const s = read('js/admin-v2/setup.js');
  const grab = (l) => vm.runInNewContext('(' + s.slice(s.indexOf("add('" + l + "', {") + 9, s.indexOf('\n  });', s.indexOf("add('" + l + "', {")) + 4) + ')');
  const de = grab('de'), en = grab('en');
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
  for (const [k, v] of Object.entries(de)) { assert.ok(String(v).trim(), 'de.' + k); assert.doesNotMatch(v, /\b(du|dein|deine|dich|dir)\b/i, 'de.' + k); }
  assert.ok(s.includes("row(t('accWho'), esc(email || '—'))") && s.includes('return esc(p.name);'));
});
test('design: neutral panel (no green, no orange fill), 44 px actions, one column on phones', () => {
  const css = read('css/admin-v2.css');
  const block = css.slice(css.indexOf('/* AV2-4C-SETUP-01'), css.indexOf('@media (max-width: 1023px) {'));
  assert.ok(block.length > 200);
  assert.doesNotMatch(block, /--qr-guide|--qr-ok|--qr-sun|#[0-9a-f]{3,6}\b/i);
  assert.ok(block.includes('.acc-state .btn { min-height: 44px; }') && block.includes('@media (max-width: 767px) { .acc-row { grid-template-columns: 1fr; } }'));
});

(async () => {
  let passed = 0, failed = 0; console.log('setupStates');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
