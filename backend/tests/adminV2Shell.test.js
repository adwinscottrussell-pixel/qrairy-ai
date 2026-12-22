// ============================================================
// adminV2Shell.test.js — Admin V2 shared shell (AV2-2)
//
// Static + logic checks for frontend/public/admin-v2 and js/admin-v2:
//   - setup-state derivation uses real records only (AV2-1C decision 15);
//   - the Admin V2 files are isolated: no existing page loads them;
//   - navigation matches the approved AV2-1B structure; unreleased modules are not shown;
//   - the shell reuses the existing session (Clerk + auth-guard) and only reads (GET) existing endpoints;
//   - green guided actions are limited to the guided-setup module.
//
// Same no-framework convention as the other backend tests.
// Run: node tests/adminV2Shell.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');

const PUB = path.join(__dirname, '..', '..', 'frontend', 'public');
const read = (f) => fs.readFileSync(path.join(PUB, f), 'utf8').replace(/\r\n/g, '\n');
const D = require(path.join(PUB, 'js', 'admin-v2', 'data.js'));

let passed = 0;
const queue = [];
function test(name, fn) { queue.push([name, fn]); }   // run in order, async-aware (see end of file)

const PAGES_HTML = ['admin-v2/index.html', 'admin-v2/marketing.html', 'admin-v2/setup.html'];
const JS = ['data.js', 'shell.js', 'guided.js', 'home.js', 'marketing.js', 'setup.js'].map((f) => 'js/admin-v2/' + f);

// ---------- setup state: real completion only ----------
const lp = (slug, extra) => Object.assign({ source: 'lp', slug, createdAt: '2026-12-01T00:00:00Z' }, extra || {});
test('page is complete only with an owned LandingPage', () => {
  assert.equal(D.deriveSetup({ dashboard: { dashboard: [] } }).page, false);
  assert.equal(D.deriveSetup({ dashboard: { dashboard: [{ source: 'qr', id: 'q' }] } }).page, false);
  assert.equal(D.deriveSetup({ dashboard: { dashboard: [lp('a')] } }).page, true);
  assert.equal(D.deriveSetup({ dashboard: null }).page, null);
});
test('loyalty (AV2-2.1): an owned page with StampSettings.enabled; unknown never counts', () => {
  assert.equal(D.deriveSetup({ stamps: { bySlug: { a: null, b: { enabled: false } } } }).loyalty, false, 'not configured / paused');
  assert.equal(D.deriveSetup({ stamps: { bySlug: { a: null, b: { enabled: true } } } }).loyalty, true, 'configured');
  assert.equal(D.deriveSetup({ stamps: null }).loyalty, null, 'not loaded');
  assert.equal(D.deriveSetup({ stamps: { bySlug: { a: null }, failed: true } }).loyalty, null, 'a failed read is unknown, not "not set up"');
  assert.equal(D.deriveSetup({ stamps: { bySlug: { a: null }, truncated: true } }).loyalty, null);
  assert.equal(D.deriveSetup({ stamps: { bySlug: { a: { enabled: true } }, failed: true } }).loyalty, true);
  assert.equal(D.loyaltyEnabledCount({ bySlug: { a: { enabled: true }, b: { enabled: true }, c: { enabled: false } } }), 2);
});
test('wallet (AV2-2.1 temporary rule): saved Wallet banner = configured; no banner = unknown, never false', () => {
  const rec = (url) => ({ sections: url === undefined ? {} : { walletHero: { url } } });
  assert.equal(D.deriveSetup({ pageRecords: { bySlug: { a: rec('https://res.cloudinary.com/x/strip.png') } } }).wallet, true);
  assert.equal(D.deriveSetup({ pageRecords: { bySlug: { a: { sections: JSON.stringify({ walletHero: { url: 'https://x/y.png' } }) } } } }).wallet, true, 'sections stored as a JSON string');
  assert.equal(D.deriveSetup({ pageRecords: { bySlug: { a: rec(undefined), b: rec('') , c: rec('   ') } } }).wallet, null, 'no banner is unknown');
  assert.equal(D.deriveSetup({ pageRecords: { bySlug: { a: null }, failed: true } }).wallet, null);
  assert.equal(D.deriveSetup({ pageRecords: null }).wallet, null);
  for (const v of [undefined, null, { bySlug: {} }, { bySlug: { a: rec(undefined) } }, { bySlug: { a: null }, failed: true }])
    assert.notEqual(D.walletConfigured(v), false, 'wallet is never reported as not configured');
});
test('offers need a published deal (drafts and archived do not count)', () => {
  assert.equal(D.deriveSetup({ deals: [{ status: 'draft' }, { status: 'archived' }] }).offers, false);
  assert.equal(D.deriveSetup({ deals: [{ status: 'published' }] }).offers, true);
});
test('push needs a sent PushCampaign; failures or truncation never read as "not set up"', () => {
  assert.equal(D.deriveSetup({ pushHistory: { bySlug: { a: [] } } }).push, false);
  assert.equal(D.deriveSetup({ pushHistory: { bySlug: { a: [{ id: 1 }] } } }).push, true);
  assert.equal(D.deriveSetup({ pushHistory: { bySlug: { a: [] }, failed: true } }).push, null);
  assert.equal(D.deriveSetup({ pushHistory: { bySlug: { a: [] }, truncated: true } }).push, null);
  assert.equal(D.deriveSetup({ pushHistory: { bySlug: { a: [{ id: 1 }] }, failed: true } }).push, true);
});
test('campaigns stay unresolved; only proven states count, so 6/6 is never manufactured', () => {
  const base = { dashboard: { dashboard: [lp('a')] }, stamps: { bySlug: { a: { enabled: true } } }, deals: [{ status: 'published' }], pushHistory: { bySlug: { a: [{}] } } };
  const noBanner = D.deriveSetup(Object.assign({ pageRecords: { bySlug: { a: { sections: {} } } } }, base));
  assert.equal(noBanner.wallet, null);
  assert.equal(noBanner.campaigns, null);
  assert.deepEqual(D.progress(noBanner), { done: 4, total: 6, complete: false });
  const banner = D.deriveSetup(Object.assign({ pageRecords: { bySlug: { a: { sections: { walletHero: { url: 'https://x/y.png' } } } } } }, base));
  assert.equal(banner.wallet, true);
  assert.equal(banner.campaigns, null);
  assert.deepEqual(D.progress(banner), { done: 5, total: 6, complete: false });
  assert.deepEqual(D.progress({ page: true, loyalty: null, offers: false, wallet: null, push: null, campaigns: null }), { done: 1, total: 6, complete: false });
  assert.deepEqual(Object.keys(D.UNRESOLVED), ['campaigns']);
});
test('newlyCompleted announces only false/absent -> true', () => {
  assert.deepEqual(D.newlyCompleted({ page: true, loyalty: false }, { page: true, loyalty: true }), ['loyalty']);
  assert.deepEqual(D.newlyCompleted({ page: true, loyalty: true }, { page: true, loyalty: true }), []);
  assert.deepEqual(D.newlyCompleted(null, { page: true }), []);
});
test('KPIs use the same derivations as the current dashboard (no Wallet / Engagement)', () => {
  const k = D.computeKpis({ dashboard: [lp('a', { totalVisits: 10 }), lp('b', { totalVisits: 5 }), { source: 'qr', totalScans: 7 }], customerSummary: { totalCustomers: 3 } });
  assert.deepEqual(k, { customers: 3, pageViews: 15, qrScans: 7 });
  assert.equal(D.computeKpis({ dashboard: [] }).customers, null);
  assert.equal(D.computeKpis(null), null);
  const dash = read('dashboard.html');
  assert.ok(dash.includes("q.source==='qr';}).reduce(function(s,q){return s+(q.totalScans||0);},0)"), 'production QR-scan KPI derivation changed');
  assert.ok(dash.includes("q.source==='lp';}).reduce(function(s,q){return s+(q.totalVisits||0);},0)"), 'production page-view KPI derivation changed');
});

// ---------- isolation ----------
test('no existing page or script references the Admin V2 files (module pages use the shared navigation only: deals.html, loyalty.html, loyalty-setup.html, wallet-pass-studio.html)', () => {
  const offenders = [];
  // AV2-3 (owner-approved 2026-12-21): the Deals module uses the shared navigation, nothing else of Admin V2
  // (comments in these two files may name the shell files; what is loaded is exactly this)
  const NAV = ['href="css/admin-v2-nav.css"', 'src="js/admin-v2/data.js"', 'src="js/admin-v2/shell.js"'];
  // AV2-4A: the Loyalty page and its setup wizard, the same way; AV2-4B: Wallet Studio
  const ALLOWED = { 'deals.html': NAV, 'loyalty.html': NAV, 'loyalty-setup.html': NAV, 'wallet-pass-studio.html': [NAV[1], NAV[2], NAV[0]], 'js/loyalty-page.js': [], 'deals-page.css': [],
    // AV2-4C-SAFETY-01: loads nothing of Admin V2; its notice links back to admin-v2/marketing.html
    'js/preview-campaign-guard.js': [],
    // AV2-4C-B: Campaigns & Push, the same way as Loyalty (tests/campaignsPage.test.js)
    'campaigns.html': NAV, 'js/campaigns-page.js': [], 'campaigns-page.css': [] };
  const LOADS = /(?:src|href)=["'][^"']*admin-v2[^"']*["']|@import[^;]*admin-v2[^;]*|url\([^)]*admin-v2[^)]*\)/g;
  (function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f), rel = path.relative(PUB, p).replace(/\\/g, '/');
      if (fs.statSync(p).isDirectory()) { if (rel !== 'admin-v2' && rel !== 'js/admin-v2' && rel !== 'node_modules') walk(p); continue; }
      if (!/\.(html|js|css)$/.test(f) || rel === 'css/admin-v2.css' || rel === 'css/admin-v2-nav.css') continue;
      let src = fs.readFileSync(p, 'utf8');
      // AV2-4C-SAFETY-01: the fail-safe line links back to admin-v2/marketing.html; taken out exactly (helpers/campaignGuardPort.js)
      if (rel === 'dashboard.html' || rel === 'smart-qr-detail.html') src = require('./helpers/campaignGuardPort').withoutCampaignGuard(src, rel);
      if (ALLOWED[rel]) { assert.deepEqual(src.match(LOADS) || [], ALLOWED[rel], rel + ': loads exactly the shared navigation'); continue; }
      if (/admin-v2\//.test(src) || /admin-v2(-nav)?\.css/.test(src)) offenders.push(rel);
    }
  })(PUB);
  assert.deepEqual(offenders, []);
});

// ---------- session + requests ----------
for (const f of PAGES_HTML) {
  test(f + ': existing Clerk session, auth guard, language state, noindex', () => {
    const s = read(f);
    assert.ok(s.includes('data-clerk-publishable-key="pk_live_Y2xlcmsucXJhaXZ5LmNvbSQ"'), 'same Clerk instance');
    assert.ok(s.indexOf('/js/auth-guard.js') > s.indexOf('clerk.browser.js'), 'auth-guard after Clerk');
    for (const js of ['/js/qraivy-lang.js', '/js/api-base.js', '/js/admin-v2/data.js', '/js/admin-v2/shell.js']) assert.ok(s.includes('src="' + js + '"'), js);
    assert.ok(s.includes('name="robots" content="noindex, nofollow"'));
  });
}
test('Admin V2 scripts only read (GET) existing endpoints, never write', () => {
  for (const f of JS) {
    const s = read(f);
    assert.ok(!/method\s*:\s*['"](POST|PUT|PATCH|DELETE)/i.test(s), f + ' must not write');
  }
});

// ---------- AV2-2.1 read-only guard ----------
const BASES = { api: 'https://api.qraivy.com', push: 'https://www.qraivy.com' };
const chk = (m, u) => D.checkRequest(m, u, BASES);
test('read-only allowlist is exactly the five approved GET endpoints (+ AV2-4C-SETUP-01: the preview server\'s page list)', () => {
  assert.deepEqual(D.ALLOWLIST.map((e) => e.base + ' ' + e.path), [
    'api /dashboard', 'api /deals', 'api /lp/stamp/settings/:slug', 'api /api/lp/:slug', 'push /lp/push/:slug/history', 'preview /deals/pages']);
  // the preview base exists only on admin-preview (tests/setupStates.test.js)
  assert.ok(chk('GET', D.PREVIEW_API + '/deals/pages'), 'refused where previewBase() is empty');
});
test('guard allows the approved GETs', () => {
  for (const u of ['https://api.qraivy.com/dashboard', 'https://api.qraivy.com/deals', 'https://api.qraivy.com/lp/stamp/settings/cafe-x1',
    'https://api.qraivy.com/api/lp/cafe-x1', 'https://www.qraivy.com/lp/push/cafe-x1/history']) assert.equal(chk('GET', u), null, u);
});
test('guard refuses POST, PUT, PATCH, DELETE even on allowlisted paths', () => {
  for (const m of ['POST', 'PUT', 'PATCH', 'DELETE', 'post', 'HEAD', 'OPTIONS'])
    for (const u of ['https://api.qraivy.com/dashboard', 'https://api.qraivy.com/lp/stamp/settings/a', 'https://www.qraivy.com/lp/push/a/history'])
      assert.ok(chk(m, u), m + ' ' + u + ' must be refused');
});
test('guard refuses every GET not on the allowlist (incl. /loyalty/programs)', () => {
  for (const u of [
    'https://api.qraivy.com/loyalty/programs', 'https://api.qraivy.com/loyalty/programs?_=1', 'https://api.qraivy.com/loyalty/programs/x',
    'https://api.qraivy.com/lp/push/a/history',               // push history only on the push base
    'https://www.qraivy.com/dashboard',                         // dashboard only on the api base
    'https://api.qraivy.com/dashboard/extra', 'https://api.qraivy.com/deals/1', 'https://api.qraivy.com/deals?status=published',
    'https://api.qraivy.com/lp/a', 'https://api.qraivy.com/lp/a?preview=1', 'https://www.qraivy.com/lp/welcome/a',
    'https://api.qraivy.com/lp/stamp/settings/a/b', 'https://api.qraivy.com/lp/stamp/token/a', 'https://api.qraivy.com/api/lp',
    'https://api.qraivy.com/api/lp/a/b', 'https://www.qraivy.com/lp/push/a/count', 'https://api.qraivy.com/customers/summary',
    'https://evil.example/dashboard', 'http://api.qraivy.com/dashboard', 'https://api.qraivy.com.evil.example/dashboard', 'not a url'
  ]) assert.ok(chk('GET', u), u + ' must be refused');
});
test('guardedFetch rejects before any network call and records the attempt', async () => {
  const g = globalThis; const calls = [];
  g.fetch = (u, o) => { calls.push([u, o && o.method]); return Promise.resolve({ ok: true, json: () => ({}) }); };
  g.__ADMIN_V2_BLOCKED = [];
  await assert.rejects(D.guardedFetch('https://api.qraivy.com/loyalty/programs'), /read-only guard/);
  await assert.rejects(D.guardedFetch('https://api.qraivy.com/dashboard', { method: 'POST' }), /read-only guard/);
  assert.equal(calls.length, 0, 'nothing was sent');
  assert.equal(g.__ADMIN_V2_BLOCKED.length, 2);
  await D.guardedFetch('https://api.qraivy.com/dashboard', { method: 'GET', headers: { Authorization: 'Bearer t' } });
  assert.deepEqual(calls, [['https://api.qraivy.com/dashboard', 'GET']]);
  delete g.fetch; delete g.__ADMIN_V2_BLOCKED;
});
test('loaders call only allowlisted GETs (no /loyalty/programs); per-page reads use the slug list', async () => {
  const g = globalThis; const calls = [];
  g.fetch = (u, o) => { calls.push([o.method, u]); const body = /\/dashboard$/.test(u) ? { dashboard: [lp('cafe-1'), lp('cafe-2')] } : /\/deals$/.test(u) ? { deals: [] } : /history$/.test(u) ? { campaigns: [] } : /stamp\/settings/.test(u) ? { settings: { enabled: /cafe-2/.test(u) } } : { sections: '{}' }; return Promise.resolve({ ok: true, json: () => Promise.resolve(body) }); };
  const src = await D.loadSetupSources('tok');
  assert.ok(calls.length === 1 + 1 + 3 * 2, 'dashboard, deals, 3 reads per page: ' + calls.length);
  for (const [m, u] of calls) { assert.equal(m, 'GET'); assert.equal(chk('GET', u), null, u); assert.ok(!/loyalty/.test(u), u); }
  const st = D.deriveSetup(src);
  assert.equal(st.loyalty, true); assert.equal(st.wallet, null); assert.equal(st.push, false); assert.equal(st.offers, false);
  delete g.fetch;
});
test('no Admin V2 script calls fetch directly, mentions /loyalty/programs as a request, or writes', () => {
  for (const f of JS) {
    const s = read(f);
    const code = s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.ok(!/loyalty\/programs/.test(code), f + ' must not request /loyalty/programs');
    if (!f.endsWith('data.js')) assert.ok(!/\bfetch\s*\(/.test(code), f + ' must use the data layer');
    assert.ok(!/XMLHttpRequest|sendBeacon/.test(code), f);
  }
  const d = read('js/admin-v2/data.js').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.equal((d.match(/root\.fetch\(/g) || []).length, 1, 'exactly one fetch call, inside guardedFetch');
  assert.ok(/function guardedFetch[\s\S]*?checkRequest\([\s\S]*?root\.fetch\(url, \{ method: 'GET'/.test(d), 'guard runs before the only fetch, which is forced to GET');
});
test('View / Ansehen opens the in-app preview, never the public page', () => {
  for (const f of JS) assert.ok(!/lp\/welcome|publicUrl|target="_blank"/.test(read(f)), f);
  assert.ok(read('js/admin-v2/shell.js').includes("function previewUrl(slug) { return '/smart-qr-detail.html?slug='"));
  assert.ok(read('js/admin-v2/home.js').includes('A.previewUrl(p.slug)'));
  assert.ok(read('js/admin-v2/setup.js').includes('A.previewUrl(p.slug)'));
});
test('acceptance banner: admin-preview host or ?av2acceptance=1, DE/EN text', () => {
  assert.equal(D.isAcceptancePreview({ hostname: 'admin-preview.qraivy.com', search: '' }), true);
  assert.equal(D.isAcceptancePreview({ hostname: 'www.qraivy.com', search: '' }), false);
  assert.equal(D.isAcceptancePreview({ hostname: 'localhost', search: '?av2acceptance=1' }), true);
  assert.equal(D.isAcceptancePreview({ hostname: 'localhost', search: '?av2acceptance=10' }), false);
  const s = read('js/admin-v2/shell.js');
  assert.ok(s.includes("'acc.banner': 'Abnahme-Vorschau · nur lesend'") && s.includes("'acc.banner': 'Acceptance preview · read only'"));
  assert.ok(/\.acc-banner \{/.test(read('css/admin-v2-nav.css'))); // AV2-3: navigation stylesheet
});
test('local destinations exist', () => {
  const s = read('js/admin-v2/shell.js');
  const block = s.slice(s.indexOf('var R = {'), s.indexOf('};', s.indexOf('var R = {')));
  const paths = Array.from(block.matchAll(/'(\/[^'?#]+)/g)).map((m) => m[1]);
  assert.ok(paths.length >= 15);
  for (const p of paths) assert.ok(fs.existsSync(path.join(PUB, p)), p + ' missing');
});
test('AV2-2.2 Offers: isolated Deals preview only in the acceptance preview, same-site /deals.html otherwise', () => {
  const s = read('js/admin-v2/shell.js');
  const block = s.slice(s.indexOf('var R = {'), s.indexOf('};', s.indexOf('var R = {')));
  assert.ok(block.includes("offers: '/deals.html',"), 'production default unchanged');
  assert.ok(s.includes("var DEALS_PREVIEW_URL = 'https://deals-preview.qraivy.com/deals.html';"));
  assert.ok(s.includes('var _acc = window.QraivyAdminV2Data && window.QraivyAdminV2Data.isAcceptancePreview();'));
  assert.ok(s.includes('if (_acc) R.offers = DEALS_PREVIEW_URL;'));
  assert.equal((s.match(/R\.offers = /g) || []).length, 1, 'the only reassignment');
  assert.ok(!/api\.qraivy\.com|www\.qraivy\.com\/deals/.test(s), 'never a production Deals address');
  // routing of the destination: deals-preview host -> isolated API, never production
  const vm = require('vm');
  const win = { location: { hostname: 'x' } };
  vm.runInNewContext(read('js/deals-routing.js'), { window: win, URL });
  const dp = win.QraivyDealsRouting.resolve('deals-preview.qraivy.com');
  assert.equal(dp.mode, 'deals-preview'); assert.equal(dp.blocked, false);
  assert.equal(dp.api, 'https://qraivy-deals-api-deals-preview.up.railway.app');
  assert.equal(win.QraivyDealsRouting.resolve('admin-preview.qraivy.com').blocked, true, 'acceptance host stays blocked');
});

// ---------- AV2-3: one shared navigation for Admin V2 and module pages ----------
function shellRoutes(hostname, search) {
  const vm = require('vm');
  const loc = { hostname, search: search || '' };
  const win = { location: loc, QRAIVY_LANGUAGE: 'en' };
  const ctx = { window: win, document: { documentElement: {}, readyState: 'complete', addEventListener() {} }, URL };
  vm.runInNewContext(read('js/admin-v2/data.js'), ctx);
  vm.runInNewContext(read('js/admin-v2/shell.js'), ctx);
  return JSON.parse(JSON.stringify(win.QraivyAdminV2.routes));
}
test('AV2-3 routes per host: deals-preview links back to the acceptance preview; other hosts same-site', () => {
  const base = shellRoutes('www.qraivy.com');
  for (const [k, v] of Object.entries(base)) assert.ok(v.startsWith('/') || v.startsWith('mailto:'), 'www same-site: ' + k);
  assert.equal(base.offers, '/deals.html');
  assert.deepEqual(shellRoutes('localhost'), base);
  const ap = shellRoutes('admin-preview.qraivy.com');
  assert.equal(ap.offers, 'https://deals-preview.qraivy.com/deals.html', 'acceptance preview: Offers = isolated Deals preview');
  assert.equal(base.loyalty, '/loyalty.html'); assert.equal(base.loyaltySetup, '/loyalty-setup.html');
  assert.equal(ap.loyalty, 'https://deals-preview.qraivy.com/loyalty.html', 'acceptance preview: Loyalty = isolated preview (AV2-4A)');
  assert.equal(ap.loyaltySetup, 'https://deals-preview.qraivy.com/loyalty-setup.html');
  assert.equal(ap.wallet, 'https://deals-preview.qraivy.com/wallet-pass-studio.html', 'acceptance preview: Wallet = isolated preview (AV2-4B)');
  assert.equal(base.campaigns, '/campaigns.html');
  assert.equal(ap.campaigns, 'https://deals-preview.qraivy.com/campaigns.html', 'acceptance preview: Campaigns & Push = isolated preview (AV2-4C)');
  // AV2-4C-SETUP-01: Create page on the preview sites opens Setup's explanation, never the production onboarding
  assert.equal(base.createPage, '/dashboard.html?launch=onboarding');
  assert.equal(ap.createPage, '/admin-v2/setup.html#create-off');
  const ISOLATED = ['offers', 'loyalty', 'loyaltySetup', 'wallet', 'campaigns'];
  for (const k of Object.keys(base)) if (!ISOLATED.includes(k) && k !== 'createPage') assert.equal(ap[k], base[k], 'admin-preview same-site: ' + k);
  const dp = shellRoutes('deals-preview.qraivy.com');
  for (const k of Object.keys(base)) {
    if (ISOLATED.includes(k) || k === 'login' || k === 'support') assert.equal(dp[k], base[k], 'deals-preview keeps ' + k + ' on its own site');
    else assert.equal(dp[k], 'https://admin-preview.qraivy.com' + (k === 'createPage' ? ap.createPage : base[k]), 'deals-preview: ' + k + ' -> acceptance preview');
  }
  const s = read('js/admin-v2/shell.js');
  assert.ok(!/https:\/\/(www\.|api\.)?qraivy\.com/.test(s), 'never a production address');
});
test('AV2-3 Offers: Marketing current, return link Marketing › Offers only on Marketing modules', () => {
  const s = read('js/admin-v2/shell.js');
  assert.ok(s.includes("function primaryOf(active) { return MKT_KEYS.indexOf(active) !== -1 ? 'marketing'"), 'Offers maps to Marketing');
  const fill = s.slice(s.indexOf('function fillCrumb(active) {'), s.indexOf('function render(active) {'));
  assert.ok(fill.includes("if (parent !== 'marketing' || active === 'marketing') return;"));
  assert.ok(fill.includes("document.querySelectorAll('[data-av2-crumb]')") && fill.includes('R.marketing') && fill.includes('aria-current="page"'));
  assert.ok(s.includes("'nav.crumb': 'Navigationspfad'") && s.includes("'nav.crumb': 'Breadcrumb'"));
  for (const p of PAGES_HTML) assert.ok(!read(p).includes('data-av2-crumb'), p + ': hub pages have no return link');
});
test('AV2-3 navigation stylesheet: no global reset, so module pages keep their own styles', () => {
  const css = read('css/admin-v2-nav.css');
  const selectors = Array.from(css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?:^|})\s*([^{}@]+)\{/g)).map((m) => m[1].trim()).filter(Boolean);
  assert.ok(selectors.length > 60);
  for (const sel of selectors) for (const part of sel.split(',').map((x) => x.trim())) {
    assert.ok(!/^(\*|html|body|a|button|svg|:focus-visible)$/.test(part), 'global selector: ' + part);
    if (/^(html|body)\b/.test(part)) assert.ok(/^(body\.av2-module|html:has\(> body\.av2-module\))/.test(part), 'page-level rule only for module pages: ' + part);
  }
  for (const p of PAGES_HTML) {
    const h = read(p);
    const nav = h.indexOf('<link rel="stylesheet" href="/css/admin-v2-nav.css">'), hub = h.indexOf('<link rel="stylesheet" href="/css/admin-v2.css">');
    assert.ok(nav !== -1 && hub > nav, p + ': navigation stylesheet before the hub stylesheet');
  }
  const hub = read('css/admin-v2.css');
  assert.ok(!/(^|\n)\s*(\.gn|\.mp|\.drawer|\.bb|\.menu|\.acc-banner|:root)\b[^\n]*\{/.test(hub), 'navigation rules live only in admin-v2-nav.css');
});

// ---------- navigation (AV2-1B) ----------
test('primary navigation = Home, Pages, Marketing, Customers, Analytics (+ Menu); bottom bar = first four + More', () => {
  const s = read('js/admin-v2/shell.js');
  const prim = s.slice(s.indexOf('var PRIMARY = ['), s.indexOf('];', s.indexOf('var PRIMARY = [')));
  assert.deepEqual(Array.from(prim.matchAll(/key: '(\w+)'/g)).map((m) => m[1]), ['home', 'pages', 'marketing', 'customers', 'analytics']);
  const mkt = s.slice(s.indexOf('var MARKETING = ['), s.indexOf('];', s.indexOf('var MARKETING = [')));
  assert.deepEqual(Array.from(mkt.matchAll(/key: '(\w+)'/g)).map((m) => m[1]), ['offers', 'loyalty', 'wallet', 'campaigns']);   // AV2-4C: Push and Campaigns are one page
  assert.ok(s.includes('PRIMARY.slice(0, 4)'));
  assert.ok(s.includes("'nav.more': 'Mehr'") && s.includes("'nav.more': 'More'"));
});
test('unreleased modules are not shown', () => {
  for (const f of JS) {
    const s = read(f);
    for (const w of ['Kommunikation', 'Communications', 'KI-Marketing', 'AI marketing', 'Integrationen', 'Integrations', 'Mehrere Standorte', 'Multiple locations', 'planned']) assert.ok(!s.includes(w), f + ': ' + w);
  }
});
test('customer-facing labels: Angebote / Offers, Push-Nachrichten / Push notifications (DE + EN)', () => {
  const s = read('js/admin-v2/shell.js');
  for (const x of ["'nav.offers': 'Angebote'", "'nav.offers': 'Offers'", "'nav.push': 'Push-Nachrichten'", "'nav.push': 'Push notifications'"]) assert.ok(s.includes(x), x);
});
test('DE and EN dictionaries have the same keys', () => {
  for (const f of JS) {
    const s = read(f);
    const blocks = Array.from(s.matchAll(/add\('(de|en)', \{([\s\S]*?)\n  \}\);/g));
    if (!blocks.length) continue;
    const keys = (l) => Array.from((blocks.find((b) => b[1] === l) || [, , ''])[2].matchAll(/(?:^|[,{])\s*'?([\w.]+)'?\s*:\s*'/gm)).map((m) => m[1]).sort();
    assert.deepEqual(keys('de'), keys('en'), f);
  }
});

// ---------- green guided actions (AV2-1C narrow exception) ----------
test('green guided buttons only in the guided-setup module', () => {
  for (const f of JS) {
    const uses = read(f).includes('btn-guide');
    assert.equal(uses, f === 'js/admin-v2/guided.js', f);
  }
  const css = read('css/admin-v2-nav.css'); // AV2-3: the Admin V2 tokens live in the navigation stylesheet
  assert.ok(css.includes('--qr-guide: #22c55e;') && css.includes('--qr-guide-hover: #16a34a;'));
});
test('guided cards: completed features show Ready + Manage, never the green setup action', () => {
  const g = read('js/admin-v2/guided.js');
  assert.ok(/done \? '<a class="btn btn-secondary btn-sm" href="' \+ c\.manage/.test(g));
  assert.ok(g.includes("'g.count': '{done} von {total} Schritten abgeschlossen'") && g.includes("'g.count': '{done} of {total} steps complete'"));
  assert.ok(g.includes("'g.title': 'Ihre QRAIVY-Einrichtung'") && g.includes("'g.title': 'Your QRAIVY setup'"));
  assert.ok(!/tools ready|Werkzeugen bereit/.test(g));
});
test('"Later" never hides setup permanently and is not an Account setting', () => {
  const g = read('js/admin-v2/guided.js');
  assert.ok(g.includes('guide-line'), 'Later keeps a one-line entry on Home');
  const s = read('js/admin-v2/shell.js');
  const acct = s.slice(s.indexOf('function accountMenu'), s.indexOf('function render'));
  assert.ok(!acct.includes('setup'), 'not in the account menu');
  assert.ok(s.includes("'<div class=\"setup-slot\">' + setupLink(active)"), 'Menu main group carries the setup entry');
});

(async () => {
  for (const [name, fn] of queue) {
    try { await fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
  }
  console.log('\n' + passed + ' passed');
})();
