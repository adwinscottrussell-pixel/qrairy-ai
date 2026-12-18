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
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.error('  FAIL ' + name + '\n       ' + e.message); process.exitCode = 1; }
}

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
test('loyalty needs an enabled program (a page alone lists a paused program)', () => {
  assert.equal(D.deriveSetup({ programs: [{ loyaltyEnabled: false, hasLoyaltyConfig: true }] }).loyalty, false);
  assert.equal(D.deriveSetup({ programs: [{ loyaltyEnabled: true }] }).loyalty, true);
  assert.equal(D.deriveSetup({ programs: null }).loyalty, null);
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
test('wallet and campaigns stay unresolved (never complete) until a reliable source exists', () => {
  const s = D.deriveSetup({ dashboard: { dashboard: [lp('a')] }, programs: [{ loyaltyEnabled: true }], deals: [{ status: 'published' }], pushHistory: { bySlug: { a: [{}] } } });
  assert.equal(s.wallet, null);
  assert.equal(s.campaigns, null);
  assert.deepEqual(D.progress(s), { done: 4, total: 6, complete: false });
  assert.deepEqual(Object.keys(D.UNRESOLVED).sort(), ['campaigns', 'wallet']);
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
test('no existing page or script references the Admin V2 files', () => {
  const offenders = [];
  (function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f), rel = path.relative(PUB, p).replace(/\\/g, '/');
      if (fs.statSync(p).isDirectory()) { if (rel !== 'admin-v2' && rel !== 'js/admin-v2' && rel !== 'node_modules') walk(p); continue; }
      if (!/\.(html|js|css)$/.test(f) || rel === 'css/admin-v2.css') continue;
      if (/admin-v2\//.test(fs.readFileSync(p, 'utf8')) || /admin-v2\.css/.test(fs.readFileSync(p, 'utf8'))) offenders.push(rel);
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
  const d = read('js/admin-v2/data.js');
  for (const ep of ["'/dashboard'", "'/loyalty/programs'", "'/deals'", "'/history'"]) assert.ok(d.includes(ep), ep);
});
test('local destinations exist', () => {
  const s = read('js/admin-v2/shell.js');
  const block = s.slice(s.indexOf('var R = {'), s.indexOf('};', s.indexOf('var R = {')));
  const paths = Array.from(block.matchAll(/'(\/[^'?#]+)/g)).map((m) => m[1]);
  assert.ok(paths.length >= 15);
  for (const p of paths) assert.ok(fs.existsSync(path.join(PUB, p)), p + ' missing');
});

// ---------- navigation (AV2-1B) ----------
test('primary navigation = Home, Pages, Marketing, Customers, Analytics (+ Menu); bottom bar = first four + More', () => {
  const s = read('js/admin-v2/shell.js');
  const prim = s.slice(s.indexOf('var PRIMARY = ['), s.indexOf('];', s.indexOf('var PRIMARY = [')));
  assert.deepEqual(Array.from(prim.matchAll(/key: '(\w+)'/g)).map((m) => m[1]), ['home', 'pages', 'marketing', 'customers', 'analytics']);
  const mkt = s.slice(s.indexOf('var MARKETING = ['), s.indexOf('];', s.indexOf('var MARKETING = [')));
  assert.deepEqual(Array.from(mkt.matchAll(/key: '(\w+)'/g)).map((m) => m[1]), ['offers', 'loyalty', 'wallet', 'push', 'campaigns']);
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
  const css = read('css/admin-v2.css');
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

console.log('\n' + passed + ' passed');
