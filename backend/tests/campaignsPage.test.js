// ============================================================
// campaignsPage.test.js — AV2-4C-B: Campaigns & Push, one page under the shared Admin V2 navigation
//
// campaigns.html + campaigns-page.css + js/campaigns-page.js (identical on the admin-preview and
// deals-preview branches); the shared navigation entry; the old Campaigns / Subscribers links of
// dashboard.html and the campaign guard's notice on the two preview sites open the new page.
// Behaviour in a browser: scratch harness av2-4c/e2e.js (recorded in the review package).
//
// Run: node tests/campaignsPage.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const tests = []; const test = (name, fn) => tests.push({ name, fn });
const html = read('frontend/public/campaigns.html'), js = read('frontend/public/js/campaigns-page.js'), css = read('frontend/public/campaigns-page.css');
const shell = read('frontend/public/js/admin-v2/shell.js'), dash = read('frontend/public/dashboard.html'), guard = read('frontend/public/js/preview-campaign-guard.js');
const PORT = require('./helpers/campaignGuardPort');

test('page: shared navigation with Marketing › Campaigns & Push, no old sidebar, not indexed', () => {
  assert.ok(html.includes("<script>window.QraivyAdminV2.render('campaigns');</script>"));
  assert.ok(html.includes('<body class="av2-module">') && html.includes('<nav data-av2-crumb></nav>'));
  assert.ok(html.includes('<meta name="robots" content="noindex, nofollow" />'));
  assert.doesNotMatch(html, /id="sidebar"|class="sb-item"|admin-shell\.css/);
  for (const s of ['js/qraivy-lang.js', 'js/admin-shell.js', 'js/admin-v2/data.js', 'js/admin-v2/shell.js', 'js/deals-routing.js', 'js/campaigns-page.js']) assert.ok(html.includes('<script src="' + s + '"></script>'), s);
  for (const s of ['dashboard-shell.css', 'qds/qds.css', 'css/admin-v2-nav.css', 'campaigns-page.css']) assert.ok(html.includes('<link rel="stylesheet" href="' + s + '"/>'), s);
});
test('page: same sign-in as the other modules (identical Clerk attribute to loyalty.html)', () => {
  const key = (s) => s.match(/data-clerk-publishable-key="[^"]+"/)[0];
  assert.equal(key(html), key(read('frontend/public/loyalty.html')));
  assert.ok(html.includes('onload="initCampaigns()"'));
});
test('page: no campaign guard here on purpose (it would refuse the preview server\'s own dry run); its own rules instead', () => {
  assert.ok(!html.includes('preview-campaign-guard.js'));
  // default-deny routing; send/generate only on the preview or a local test server; hard rule in the request function
  assert.ok(js.includes("var ROUTING = window.QRAIVY_DEALS_ROUTING || { mode: 'unknown-host', blocked: true, api: '' };"));
  assert.ok(js.includes("var SIMULATED = ROUTING.mode === 'deals-preview' || ROUTING.mode === 'local';"));
  assert.ok(js.includes("if (method !== 'GET' && !SIMULATED) return Promise.reject(new Error('not released'));"));
  assert.ok(js.includes("if (ROUTING.blocked) { blockedNotice(root);"), 'blocked address: notice, no request');
  // a result is shown only when the server confirms a dry run / no AI
  assert.ok(js.includes("if (!b || b.dryRun !== true || b.sentAnything !== false || !b.wouldReach) throw"));
  assert.ok(js.includes("if (!b || b.preview !== true || b.aiUsed !== false) throw"));
});
test('page: exactly five requests, all through one function; send and sample text only through the preview server\'s own addresses', () => {
  const calls = js.match(/req\('(GET|POST)', [^)]*\)/g).map((c) => c.replace(/\s+/g, ' '));
  assert.deepEqual(calls.map((c) => c.match(/req\('(\w+)', '([^']+)'/).slice(1).join(' ')).sort(), [
    'GET /deals/pages', 'GET /loyalty/subscribers/summary', 'GET /lp/push/', 'POST /preview/campaigns/', 'POST /preview/campaigns/sample-text']);
  // AV2-4C-FINAL-01: never production's send or generate address
  assert.doesNotMatch(js.replace(/^\s*\/\/.*$/gm, ''), /'\/loyalty\/campaign\/generate'|req\('POST', '\/lp\/push/);
  assert.ok(js.includes("return req('POST', '/preview/campaigns/' + encodeURIComponent(slug) + '/dry-run', m)"));
  assert.equal((js.match(/\bfetch\(/g) || []).length, 1);
  assert.doesNotMatch(js, /XMLHttpRequest|sendBeacon|WebSocket|EventSource|api\.qraivy\.com|www\.qraivy\.com|alert\(|confirm\(|innerHTML\s*=\s*[^;]*\+\s*(b|e)\.(error|message)/);
});
test('texts: English and German complete and alike; formal German', () => {
  const T = vm.runInNewContext('(' + js.slice(js.indexOf('var T = {') + 8, js.indexOf('\n  };\n', js.indexOf('var T = {')) + 4) + ')');
  assert.deepEqual(Object.keys(T.de).sort(), Object.keys(T.en).sort());
  for (const l of ['de', 'en']) for (const [k, v] of Object.entries(T[l])) assert.ok(typeof v === 'string' && v.trim(), l + '.' + k);
  for (const v of Object.values(T.de)) assert.doesNotMatch(v, /\b(du|dein|deine|dich|dir)\b/i);
  assert.equal(T.de.h, 'Kampagnen & Push'); assert.equal(T.en.h, 'Campaigns & Push');
  assert.match(T.de.simNote, /simuliert/); assert.match(T.en.resOk, /Nothing was sent/);
});
test('design: QDS components and tokens; 44 px targets; no green; no raw brand colours', () => {
  for (const c of ['qds-btn qds-btn--lg qds-btn--primary', 'qds-input qds-input--md', 'qds-textarea', 'qds-select qds-select--md', 'qds-radio qds-radio--tile', 'qds-surface qds-surface--default', 'qds-field__counter']) assert.ok(js.includes(c), c);
  assert.ok(/min-height: 44px/.test(css));
  assert.doesNotMatch(css, /#22c55e|--qr-guide|--qr-ok|--qds-color-success/i, 'green is reserved for guided setup (Design MD addendum §3)');
  assert.doesNotMatch(css.replace(/var\([^)]*\)/g, ''), /#ff5a1f|#ff7a45|#FF5B2A/i);
  assert.ok(css.includes('max-width: 1180px'), 'content width 1180 px');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
});
test('navigation: one "Campaigns & Push" Marketing entry; preview sites open the isolated preview page', () => {
  assert.ok(shell.includes("campaigns: '/campaigns.html',"));
  assert.ok(shell.includes("if (_acc) R.campaigns = 'https://deals-preview.qraivy.com/campaigns.html';"));
  assert.ok(shell.includes("var STAY_ON_SITE = { offers: 1, loyalty: 1, loyaltySetup: 1, wallet: 1, campaigns: 1, login: 1, support: 1 };"));
  const mk = shell.slice(shell.indexOf('var MARKETING = ['), shell.indexOf('];', shell.indexOf('var MARKETING = [')));
  assert.deepEqual(mk.match(/key: '(\w+)'/g), ["key: 'offers'", "key: 'loyalty'", "key: 'wallet'", "key: 'campaigns'"]);
  assert.ok(shell.includes("'nav.campaigns': 'Kampagnen & Push',") && shell.includes("'nav.campaigns': 'Campaigns & Push',"));
});
test('legacy links: dashboard.html opens Campaigns & Push on the two preview sites only, exactly one block after the Loyalty stop', () => {
  assert.equal(dash.split(PORT.CAMPAIGNS_STOP).length, 2);
  const loy = dash.indexOf('/* AV2-4A preview safety:'), stop = dash.indexOf(PORT.CAMPAIGNS_STOP);
  assert.ok(loy !== -1 && stop > loy && dash.slice(dash.indexOf('</script>\n', loy) + 10, stop) === '', 'right after the AV2-4A block');
  assert.ok(PORT.CAMPAIGNS_STOP.includes("{ 'admin-preview.qraivy.com': 'https://deals-preview.qraivy.com/campaigns.html', 'deals-preview.qraivy.com': '/campaigns.html' }[location.hostname];\n  if (!to) return;"));
  // behaviour: other hosts nothing; preview hosts redirect ?section=campaigns|subscribers, capture the old links
  const run = (host, search) => { const r = { replaced: null, listeners: [] }; vm.runInNewContext(PORT.CAMPAIGNS_STOP.replace(/^<script>\n|<\/script>\n$/g, ''), { location: { hostname: host, search, replace: (u) => { r.replaced = u; }, assign: () => {} }, URLSearchParams, document: { addEventListener: (...a) => r.listeners.push(a) } }); return r; };
  for (const h of ['www.qraivy.com', 'qraivy.com', 'localhost', 'preview.qraivy.com']) { const r = run(h, '?section=campaigns'); assert.deepEqual([r.replaced, r.listeners.length], [null, 0], h); }
  assert.equal(run('admin-preview.qraivy.com', '?section=campaigns').replaced, 'https://deals-preview.qraivy.com/campaigns.html');
  assert.equal(run('admin-preview.qraivy.com', '?section=subscribers').replaced, 'https://deals-preview.qraivy.com/campaigns.html');
  assert.equal(run('deals-preview.qraivy.com', '?section=campaigns').replaced, '/campaigns.html');
  const r = run('admin-preview.qraivy.com', '?section=sqr'); assert.equal(r.replaced, null); assert.equal(r.listeners[0][0], 'click'); assert.equal(r.listeners[0][2], true);
  assert.ok(!PORT.CAMPAIGNS_STOP.includes('#bn-subs'), '#bn-subs opens Customers, not Subscribers');
});
test('guard: unchanged protection; its notice button now opens Campaigns & Push (fail-safe still returns to Marketing)', () => {
  assert.ok(guard.includes("var HOSTS = { 'admin-preview.qraivy.com': 'https://deals-preview.qraivy.com/campaigns.html', 'deals-preview.qraivy.com': '/campaigns.html' };"));
  assert.ok(guard.includes("back: 'Open Campaigns & Push'") && guard.includes("back: 'Kampagnen & Push öffnen'"));
  for (const p of ['lp\\/push', 'loyalty\\/campaign', 'loyalty\\/subscribers', 'lp\\/subscribers', 'wallet\\/push', 'loyalty\\/programs']) assert.ok(guard.includes('/^\\/' + p + '(?:\\/|$)/'), p);
  assert.ok(guard.trimEnd().endsWith('api.ready = true;\n})(window);'));
  for (const p of PORT.GUARD_PAGES) assert.ok(PORT.failSafeOf(read(p)).includes("'/admin-v2/marketing.html'"), p);
});

test('AV2-4C-FINAL-01 texts: the goal changes the suggested text only; totals are channel recipients, not unique customers', () => {
  const T = vm.runInNewContext('(' + js.slice(js.indexOf('var T = {') + 8, js.indexOf('\n  };\n', js.indexOf('var T = {')) + 4) + ')');
  assert.match(T.de.goalNote, /nur den Textvorschlag/); assert.match(T.de.goalNote, /noch nicht ausgewählt/);
  assert.match(T.en.goalNote, /only changes the suggested text/); assert.match(T.en.goalNote, /not selected yet/);
  for (const l of ['de', 'en']) for (const k of ['boostP', 'engageP', 'rewardP']) assert.match(T[l][k], /^(Textidee|Text idea):/, l + '.' + k + ' describes text, not a customer group');
  assert.equal(T.de.total, 'Kanal-Empfänger gesamt'); assert.equal(T.en.total, 'Channel recipients in total');
  assert.match(T.de.chNote, /je Kanal/); assert.match(T.en.chNote, /per channel/);
  assert.match(T.de.resOk, /Kanal-Empfänger/); assert.match(T.en.resOk, /channel recipient/);
  assert.ok(js.includes('aria-describedby="cp-goal-note"') && js.includes("id=\"cp-ch-note\">' + t('chNote')"));
});
test('AV2-4C-FINAL-01 stale summaries: every change raises the version; check and send drop a result whose page or message changed', () => {
  assert.ok(js.includes("function invalidateSummary() { S.ver++;"));
  assert.ok(js.includes('function same(ctx) { return ctx.ver === S.ver && ctx.slug === S.slug; }'));
  assert.ok(js.includes("var ctx = { ver: S.ver, slug: S.slug, m: m };\n    dryRun(ctx.slug, m).then(function (b) {\n      if (!same(ctx)) { setMsg('cp-send-msg', t('stale'), 'err'); return; }"));
  assert.ok(js.includes("$('cp-send').addEventListener('click', function () { send(ctx); });"));
  const send = js.slice(js.indexOf('  function send(ctx) {'), js.indexOf('  function bind() {'));
  assert.equal((send.match(/if \(!same\(ctx\)\) \{ invalidateSummary\(\); setMsg\('cp-send-msg', t\('stale'\), 'err'\); return; \}/g) || []).length, 2, 'before and after the request');
  assert.ok(send.includes('dryRun(ctx.slug, m)') && send.includes('slug: ctx.slug'));
  // page change and every edit go through invalidateSummary
  assert.ok(js.includes("S.slug = slug; audience(); loadHistory(); simList(); invalidateSummary();"));
  assert.ok(js.includes("$(id).addEventListener('input', function () { counter(id); preview(); invalidateSummary(); });"));
  assert.ok(js.includes("$('cp-link').addEventListener('input', function () { invalidateSummary();"));
});
test('AV2-4C-FINAL-01 onboarding stop: on the two preview sites ?launch=onboarding, the old Create buttons and the automatic start open the Setup explanation', () => {
  assert.equal(dash.split(PORT.ONBOARDING_STOP).length, 2);
  assert.equal(dash.indexOf(PORT.ONBOARDING_STOP), dash.indexOf(PORT.CAMPAIGNS_STOP) + PORT.CAMPAIGNS_STOP.length, 'right after the AV2-4C block, in <head> before onboarding.js');
  assert.ok(dash.indexOf(PORT.ONBOARDING_STOP) < dash.indexOf('<script src="onboarding.js"></script>'));
  const body = PORT.ONBOARDING_STOP.replace(/^<script>\n|<\/script>\n$/g, '');
  const run = (host, search) => {
    const r = { replaced: null, assigned: null, listeners: [], win: {} };
    const ctx = { location: { hostname: host, search, replace: (u) => { r.replaced = u; }, assign: (u) => { r.assigned = u; } }, URLSearchParams, document: { addEventListener: (...a) => r.listeners.push(a) } };
    ctx.window = ctx; ctx.Object = Object; vm.runInNewContext(body, ctx); r.ctx = ctx; return r;
  };
  for (const h of ['www.qraivy.com', 'qraivy.com', 'localhost', 'preview.qraivy.com', 'plan-preview.qraivy.com']) {
    const r = run(h, '?launch=onboarding'); assert.deepEqual([r.replaced, r.listeners.length, 'qrairyOnboarding' in r.ctx], [null, 0, false], h + ': production behaviour unchanged');
  }
  assert.equal(run('admin-preview.qraivy.com', '?launch=onboarding').replaced, '/admin-v2/setup.html#create-off');
  assert.equal(run('deals-preview.qraivy.com', '?launch=onboarding').replaced, 'https://admin-preview.qraivy.com/admin-v2/setup.html#create-off');
  const r = run('admin-preview.qraivy.com', '?section=sqr');
  assert.equal(r.replaced, null); assert.equal(r.listeners[0][0], 'click'); assert.equal(r.listeners[0][2], true);
  // onboarding.js cannot install itself; automatic start does nothing; every reopen goes to Setup
  r.ctx.qrairyOnboarding = { init: () => { throw new Error('real onboarding'); }, reopen: () => { throw new Error('real onboarding'); } };
  r.ctx.qrairyOnboarding.init('u'); assert.equal(r.assigned, null);
  r.ctx.qrairyOnboarding.reopen('u'); assert.equal(r.assigned, '/admin-v2/setup.html#create-off');
  for (const sel of ['#sb-create-sqr', '#btn-create-sqr', 'a[href*="launch=onboarding"]', '[onclick*="launchOnboarding"]']) assert.ok(PORT.ONBOARDING_STOP.includes(sel), sel);
  // the entry points it covers really exist in the old dashboard
  assert.ok(dash.includes('id="sb-create-sqr"') && dash.includes('id="btn-create-sqr"') && dash.includes('onclick="launchOnboarding()"'));
  assert.ok(dash.includes("if(window.qrairyOnboarding)window.qrairyOnboarding.init(window._userId);"));
});

(async () => {
  let passed = 0, failed = 0; console.log('campaignsPage');
  for (const t of tests) { try { await t.fn(); passed++; console.log('  ok  ' + t.name); } catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + String(e.stack || e.message).split('\n').slice(0, 6).join('\n       ')); } }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)'); if (failed) process.exitCode = 1;
})();
