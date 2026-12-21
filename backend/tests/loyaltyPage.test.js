// ============================================================
// loyaltyPage.test.js — Loyalty under the shared Admin V2 navigation (AV2-4A)
//
// loyalty.html + loyalty-setup.html: same code as before (compared with
// dashboard.html and the previous wizard), shared navigation, one default-deny
// server choice, no request on blocked hosts, no live links on previews.
//
// Run: node tests/loyaltyPage.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const PORT = require('./helpers/loyaltyPort');

const ROOT = path.join(__dirname, '..', '..');
const PUB = path.join(ROOT, 'frontend', 'public');
const read = (f) => fs.readFileSync(path.join(PUB, f), 'utf8').replace(/\r\n/g, '\n');
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

const dash = read('dashboard.html');
const js = read('js/loyalty-page.js');
const page = read('loyalty.html');
const setup = read('loyalty-setup.html');

const HOSTS = {
  live: ['www.qraivy.com', 'qraivy.com'],
  preview: ['deals-preview.qraivy.com'],
  local: ['localhost', '127.0.0.1'],
  blocked: ['admin-preview.qraivy.com', 'plan-preview.qraivy.com', 'preview.qraivy.com', 'qraivy-ai-git-x.vercel.app', 'stadtpocket.de', 'www.qraivy.com.evil.example', ''],
};
const PREVIEW_API = 'https://qraivy-deals-api-deals-preview.up.railway.app';

// Runs deals-routing.js + loyalty-page.js as the browser would on a host, with a fake page.
async function run(hostname, { lang = 'en', programs = [], status = 200, networkDown = false, signedIn = true } = {}) {
  const els = {}, ready = [], calls = [];
  const el = (id) => els[id] || (els[id] = { id, style: {}, dataset: {}, innerHTML: '', textContent: '', value: '', children: [], classList: { add() {}, remove() {}, toggle() {} }, appendChild(c) { this.children.push(c); }, setAttribute() {}, getAttribute() { return null; } });
  const location = { hostname, origin: 'https://' + hostname, search: '', href: '' };
  const document = { readyState: 'loading', addEventListener: (t, f) => ready.push(f), getElementById: el, querySelectorAll: () => [], createElement: (t) => el('new-' + t + Object.keys(els).length) };
  const window = { location, QRAIVY_LANGUAGE: lang, Clerk: { load: async () => {}, user: signedIn ? { id: 'u1' } : null, session: signedIn ? { getToken: async () => 'tok' } : null } };
  const ctx = vm.createContext({ window, location, document, localStorage: { getItem: () => lang, setItem() {} }, navigator: {}, URL, console, encodeURIComponent,
    setTimeout: (f) => { setImmediate(f); return 1; }, clearTimeout() {},
    fetch: async (url, o) => { calls.push({ url: String(url), method: (o && o.method) || 'GET', auth: o && o.headers && o.headers.Authorization }); if (networkDown) throw new Error('Failed to fetch'); return { ok: status < 400, status, json: async () => (status < 400 ? { programs } : { error: 'x' }) }; } });
  window.window = window;
  vm.runInContext(read('js/deals-routing.js'), ctx);
  ctx.QRAIVY_DEALS_ROUTING = window.QRAIVY_DEALS_ROUTING;
  vm.runInContext(js, ctx);
  ctx.qraivyT = window.qraivyT;
  ready.forEach((f) => f());
  await ctx.initLoyalty();
  for (let i = 0; i < 30; i++) await new Promise((r) => setImmediate(r));
  const cards = () => Object.values(els).map((e) => e.innerHTML).join('\n');
  return { ctx, els, calls, cards, location, get: (x) => vm.runInContext(x, ctx) };
}
const PROGRAM = { id: 'p1', slug: 'loyalty-test-av2', name: 'Loyalty Test AV2', businessName: 'Loyalty Test AV2', status: 'active', hasLoyaltyConfig: true, rewardText: 'Free coffee', goal: 8, accentColor: '#FF5B2A',
  stampUrl: 'https://api.qraivy.com/stamp/loyalty-test-av2/tok123', nfcUrl: 'https://api.qraivy.com/stamp/loyalty-test-av2/tok123', redeemUrl: 'https://api.qraivy.com/redeem/loyalty-test-av2/tok123', stats: {}, stampSettings: {} };

// ---------- same behaviour as before ----------
test('the Loyalty code equals the one in dashboard.html except for the listed edits', () => {
  const part = js.slice(js.indexOf(PORT.BEGIN) + PORT.BEGIN.length, js.indexOf(PORT.END));
  assert.ok(js.includes(PORT.BEGIN) && js.includes(PORT.END));
  assert.equal(part, PORT.loyaltyScript(dash));
  const T = PORT.loyaltyTexts(dash);
  assert.ok(js.includes(T.en) && js.includes(T.de), 'same English and German texts');
  assert.ok(read('loyalty-page.css').includes(PORT.loyaltyStyles(dash)), 'same styles without the sidebar offset');
});
test('the setup wizard equals the previous one except for the listed edits', () => {
  const before = execFileSync('git', ['show', PORT.SETUP_BASE + ':frontend/public/loyalty-setup.html'], { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n');
  assert.equal(setup, PORT.setupPage(before));
});
test('dashboard.html changes only by the preview stop; the scanner and the server code are unchanged by AV2-4A', () => {
  const was = execFileSync('git', ['show', PORT.SETUP_BASE + ':frontend/public/dashboard.html'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).replace(/\r\n/g, '\n');
  assert.equal(PORT.dashWithoutPreviewStop(dash), was);
  const changed = execFileSync('git', ['diff', PORT.SETUP_BASE, '--name-only', '--', 'frontend/public/dashboard-shell.css',
    'backend/src/controllers', 'backend/src/services', 'backend/src/routes', 'backend/prisma'], { cwd: ROOT, encoding: 'utf8' }).trim();
  // (the deals-preview branch has its own, older base: tests/dealsPreviewSafety.test.js covers it there)
  if (!fs.readFileSync(path.join(ROOT, 'backend/src/index.js'), 'utf8').includes('createStagingGate')) assert.equal(changed, '');
  assert.ok(dash.includes('<div id="section-loyalty" class="dash-section"'));
});

// ---------- shared navigation ----------
test('both pages use the shared navigation, Marketing current, return link, and no old sidebar', () => {
  for (const [name, s] of [['loyalty.html', page], ['loyalty-setup.html', setup]]) {
    assert.ok(s.includes('<body class="av2-module">'), name);
    assert.equal((s.match(/window\.QraivyAdminV2\.render\('loyalty'\)/g) || []).length, 1, name);
    assert.equal((s.match(/<nav data-av2-crumb><\/nav>/g) || []).length, 1, name);
    assert.ok(!/id="sidebar"|id="mob-btn"|id="sb-|sb-signout|href="dashboard\.html"[^']/.test(s.replace(/querySelectorAll\('a\[href="dashboard\.html"\]'\)/g, '')), name + ': no old sidebar or dashboard link');
    const order = ['js/qraivy-lang.js', 'js/admin-v2/data.js', 'js/admin-v2/shell.js', 'js/deals-routing.js'].map((x) => s.indexOf('src="' + x + '"'));
    assert.ok(order.every((n, i) => n !== -1 && (i === 0 || n > order[i - 1])), name + ': script order');
    assert.ok(s.includes('data-clerk-publishable-key="pk_live_Y2xlcmsucXJhaXZ5LmNvbSQ"'), name);
  }
  assert.ok(page.includes('noindex, nofollow'));
  assert.ok(page.includes('href="loyalty-setup.html"') && setup.includes('window.location.href = "loyalty.html"'), 'wizard and page link to each other');
});

// ---------- isolation ----------
test('server per host: live only on www/apex, isolated preview, local, everything else none', async () => {
  for (const h of HOSTS.live) assert.equal((await run(h)).get('API_BASE'), 'https://api.qraivy.com', h);
  for (const h of HOSTS.preview) assert.equal((await run(h)).get('API_BASE'), PREVIEW_API, h);
  for (const h of HOSTS.local) assert.ok(!/qraivy\.com|railway/.test((await run(h)).get('API_BASE')) || h === '', h);
  for (const h of HOSTS.blocked) assert.equal((await run(h)).get('API_BASE'), 'about:blank#qraivy-api-blocked', JSON.stringify(h));
});
test('blocked hosts (admin-preview included): zero requests, a notice with the link to the isolated preview', async () => {
  for (const h of HOSTS.blocked) for (const lang of ['en', 'de']) {
    const r = await run(h, { lang });
    assert.deepEqual(r.calls, [], h + ': no request');
    assert.equal(r.els['ly-routing-notice'].hidden, false);
    assert.ok(r.els['ly-routing-notice'].textContent.startsWith(lang === 'de' ? 'Treueprogramme sind unter dieser Adresse' : 'Loyalty is not available at this address'));
    assert.equal(r.els['ly-add-prog-btn'].style.display, 'none');
    assert.equal(r.location.href, '', 'no redirect to a sign-in');
  }
});
test('the only production API address is the one of js/deals-routing.js; no fallback anywhere', () => {
  for (const [name, s] of [['loyalty-page.js', js], ['loyalty.html', page], ['loyalty-setup.html', setup]]) assert.ok(!/https:\/\/api\.qraivy\.com/.test(s), name);
  assert.ok(!/js\/api-base\.js/.test(page + setup));
  assert.ok(setup.includes('var API = ROUTING.blocked ? "about:blank#qraivy-api-blocked" : ROUTING.api;'));
  const load = setup.slice(setup.indexOf('window.addEventListener("load"'));
  assert.ok(load.indexOf('if (ROUTING.blocked)') < load.indexOf('waitForClerk(25)') && /showView\("view-blocked"\);\n\s*return;/.test(load), 'wizard: blocked before anything starts');
});
test('preview server unavailable or refusing: an error, never another server, never "no programs yet"', async () => {
  for (const o of [{ networkDown: true }, { status: 404 }, { status: 403 }, { status: 503 }]) {
    const r = await run('deals-preview.qraivy.com', o);
    assert.ok(r.calls.length >= 1 && r.calls.every((c) => c.url.startsWith(PREVIEW_API + '/')), JSON.stringify(r.calls));
    const html = r.els['ly-pages-list'].innerHTML;
    assert.ok(html && !html.includes('No loyalty programs yet'), JSON.stringify(o) + ': ' + html.slice(0, 200));
  }
});
test('signed out: sign in first and come back, no request', async () => {
  const r = await run('www.qraivy.com', { signedIn: false });
  assert.deepEqual(r.calls, []);
  assert.equal(r.location.href, 'login.html?redirect=loyalty.html');
  assert.ok(setup.includes('login.html?redirect=loyalty-setup.html'));
});
test('stamp, NFC, redeem and card links and QR images: on the live site as before, on previews none, with a note', async () => {
  const LIVE = /https:\/\/(api\.)?qraivy\.com\/(stamp|redeem|lp)|api\.qrserver\.com|tok123/;
  const www = (await run('www.qraivy.com', { programs: [PROGRAM] })).cards();
  for (const x of ['https://qraivy.com/lp/card/loyalty-test-av2', 'api.qraivy.com/stamp/loyalty-test-av2/tok123', 'api.qrserver.com']) assert.ok(www.includes(x) || www.includes(encodeURIComponent(x)), 'www keeps ' + x);
  for (const h of ['deals-preview.qraivy.com', 'localhost']) for (const lang of ['en', 'de']) {
    const r = await run(h, { programs: [PROGRAM], lang });
    const html = r.cards();
    assert.ok(html.includes('Loyalty Test AV2'), h + ': program shown');
    assert.ok(!LIVE.test(html), h + ': ' + (html.match(LIVE) || [''])[0]);
    assert.ok(html.includes(lang === 'de' ? 'in dieser Vorschau ausgeschaltet' : 'switched off in this preview'), h + ' ' + lang);
  }
});

// ---------- the old Loyalty section of dashboard.html on the preview sites ----------
// Runs the head script and the section's own loader as the browser would.
function oldSection(hostname, search) {
  const went = [], calls = [], clicks = [];
  const location = { hostname, search: search || '', assign: (u) => went.push('assign ' + u), replace: (u) => went.push('replace ' + u) };
  const window = {};
  const ctx = vm.createContext({ window, location, URLSearchParams, document: { addEventListener: (t, f, c) => clicks.push([t, f, c]), getElementById: () => ({}) }, localStorage: { getItem: () => 'en' }, fetch: async (u) => { calls.push(u); return { json: async () => ({}) }; }, API_BASE: 'https://api.qraivy.com' });
  const a = dash.indexOf('<script>\n/* AV2-4A preview safety:') + '<script>'.length;
  vm.runInContext(dash.slice(a, dash.indexOf('</script>', a)), ctx);
  const s = dash.indexOf('function _lyFixAddBtn() {');
  vm.runInContext(dash.slice(s, dash.indexOf('// Text for the current language', s)) + '\nfunction _lyT(k) { return k; }', ctx);
  return { went, calls, clicks, load: () => vm.runInContext('loadLoyaltyDashboard()', ctx) };
}
test('old section, preview sites: direct address, menu and loader open the isolated preview, never a request', () => {
  for (const [h, to] of [['admin-preview.qraivy.com', 'https://deals-preview.qraivy.com/loyalty.html'], ['deals-preview.qraivy.com', '/loyalty.html']]) {
    const d = oldSection(h, '?section=loyalty'); assert.deepEqual(d.went, ['replace ' + to], h);
    d.load(); assert.deepEqual([d.went.length, d.calls], [1, []], h + ': the slow-redirect case sends nothing');
    const m = oldSection(h, ''); assert.deepEqual(m.went, []); assert.equal(m.clicks.length, 1); assert.equal(m.clicks[0][2], true, 'before the page\'s own handlers');
    let stopped = 0; const ev = (hit) => ({ target: { closest: () => (hit ? {} : null) }, preventDefault: () => stopped++, stopImmediatePropagation: () => stopped++ });
    m.clicks[0][1](ev(false)); assert.deepEqual([stopped, m.went], [0, []], 'other links untouched');
    m.clicks[0][1](ev(true)); assert.deepEqual([stopped, m.went], [2, ['assign ' + to]]);
    m.load(); assert.deepEqual([m.went.length, m.calls], [2, []], 'any other way in is stopped too');
    for (const s of ['?section=customers', '?section=campaigns', '?launch=onboarding']) assert.deepEqual(oldSection(h, s).went, [], s);
  }
});
test('old section, production and every other address: exactly as before', () => {
  for (const h of ['www.qraivy.com', 'qraivy.com', 'plan-preview.qraivy.com', 'localhost', 'admin-preview.qraivy.com.evil.example']) for (const s of ['', '?section=loyalty']) {
    const r = oldSection(h, s); assert.deepEqual([r.went, r.clicks], [[], []], h); r.load(); assert.equal(r.calls.length, 1, h); assert.ok(r.calls[0].startsWith('https://api.qraivy.com/loyalty/programs'));
  }
});

// ---------- German ----------
test('every text of the page exists in English and German; German shows no English leftovers', async () => {
  const keys = (l) => { const part = js.slice(js.indexOf('    ' + l + ': {'), js.indexOf('\n    }', js.indexOf('    ' + l + ': {'))); return [...part.matchAll(/\b(loy_[a-z0-9_]+):/g)].map((m) => m[1]).sort(); };
  assert.deepEqual(keys('de'), keys('en')); assert.ok(keys('en').length >= 38);
  for (const [, k] of js.matchAll(/_lyT\(["'](loy_[a-z0-9_]+)["']\)/g)) assert.ok(keys('en').includes(k), k);
  const de = (await run('www.qraivy.com', { programs: [PROGRAM], lang: 'de' })).cards().replace(/<[^>]*>/g, ' ');
  assert.ok(!/\b(Customers?|Loading|Copied|Ready|Edit|Copy|Save|Pause|Current|Redeemed|Scan|View)\b/.test(de), de);
  const code = js.slice(js.indexOf(PORT.BEGIN), js.indexOf(PORT.END));
  for (const x of ['PIN must be', 'Failed to save PIN', 'Copied!', 'No customers yet', '>CUSTOMER<', 'Loading&#8230;', '&#10003; Ready']) assert.ok(!code.includes(x), 'hard-coded: ' + x);
  assert.ok(setup.includes('(window._LSLANG !== "de" && e && e.message) || window._LSLT.save_failed'));
});

(async () => {
  let passed = 0, failed = 0;
  console.log('loyaltyPage');
  for (const t of tests) {
    try { await t.fn(); passed++; console.log('  ok  ' + t.name); }
    catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  if (failed) process.exitCode = 1;
})();
