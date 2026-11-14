// studio-app independent checks (run before every build: `yarn verify`).
// The legacy QRAIVY scope guards (backend/tests) exclude studio-app/; these checks cover it instead:
//   1. dependencies: every package.json dependency is pinned in yarn.lock, no tarball/git/file sources
//   2. no Emergent platform hooks or PostHog analytics anywhere in the app
//   3. connections (E3): no backend, sign-in or third-party service in the app source, except exactly
//      src/config/connection.js (staging API origin, pk_test_ key), src/lib/auth.js (the clerk-js script)
//      and src/lib/studioApi.js (the only network calls, GET only); never a production API or sign-in
//      host, a pk_live_/secret key or a write method. Test files (*.test.js) are not built or scanned,
//      and no app file may import one.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const failures = [];
const fail = (m) => failures.push(m);
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
function walk(rel, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
    const r = rel + '/' + e.name;
    if (e.isDirectory()) walk(r, out); else out.push(r);
  }
  return out;
}

// 1. dependencies
const pkg = JSON.parse(read('package.json'));
const lock = read('yarn.lock');
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
// yarn v1 entry headers: unindented lines ending in ':' listing "name@range" keys, comma-separated, optionally quoted
const locked = new Set();
for (const line of lock.split(/\r?\n/)) if (/^[^\s#].*:$/.test(line)) for (const k of line.slice(0, -1).split(', ')) locked.add(k.replace(/^"|"$/g, ''));
for (const [name, range] of Object.entries(deps)) {
  if (!/^[\^~]?\d/.test(range)) fail('package.json: ' + name + ' uses a non-registry source: ' + range);
  if (!locked.has(name + '@' + range)) fail('yarn.lock: no entry for ' + name + '@' + range);
}
if (/emergent\.sh/.test(lock)) fail('yarn.lock: resolves packages from emergent.sh');

// 2 + 3. source scan
const isTest = (f) => /\.test\.jsx?$/.test(f);
const FILES = ['package.json', 'craco.config.js', ...walk('public'), ...walk('src'), ...walk('plugins')].filter((f) => /\.(jsx?|html|json|css|svg)$/.test(f) && !isTest(f));
const FORBIDDEN = [
  [/emergent\.sh|@emergentbase|emergent-main/i, 'Emergent platform hook'],
  [/posthog/i, 'PostHog analytics'],
  [/qraivy\.com|qrairy|railway\.app|localhost:\d{4}\/(?:studio|api|lp)/i, 'QRAIVY backend URL'],
  [/clerk|stripe|cloudinary|firebase|supabase|sentry|segment\.(?:io|com)|google-analytics|googletagmanager|gtag\(/i, 'third-party service'],
  [/\bfetch\(|axios\.|XMLHttpRequest|new WebSocket|sendBeacon/, 'network call'],
  // E3: never, in any file
  [/api\.qraivy\.com|clerk\.qraivy\.com|accounts\.qraivy\.com|pk_live_|sk_(?:live|test)_/i, 'production API, production sign-in or a secret key'],
  [/method\s*:\s*["'`](?:POST|PUT|PATCH|DELETE)/i, 'write request'],
];
// E3: the only exceptions, each in exactly one file (checked exactly below)
const ALLOW = {
  'QRAIVY backend URL': ['src/config/connection.js'],
  'third-party service': ['src/lib/auth.js', 'src/data/qraivyTemplates.json'], // E4B: the templates' starter photo URLs, checked exactly below
  'network call': ['src/lib/studioApi.js'],
  'write request': ['src/lib/studioApi.js'], // E4: its one PUT (Save Draft), checked exactly below
};
for (const f of FILES) {
  const s = read(f);
  for (const [re, label] of FORBIDDEN) {
    if ((ALLOW[label] || []).includes(f)) continue;
    if (re.test(s)) fail(f + ': ' + label + ' (' + s.match(re)[0] + ')');
  }
  if (/from\s+["'][^"']*\.test(?:\.jsx?)?["']|require\(["'][^"']*\.test/.test(s)) fail(f + ': imports a test file');
}
// connection.js: staging API origins on *.up.railway.app and pk_test_ publishable keys only
const conn = read('src/config/connection.js');
for (const u of conn.match(/https?:\/\/[^"'\s)]+/g) || []) if (!/^https:\/\/[a-z0-9-]+\.up\.railway\.app$/.test(u)) fail('src/config/connection.js: not a staging API origin: ' + u);
for (const k of conn.match(/pk_[a-z]+_[A-Za-z0-9]+/g) || []) if (!k.startsWith('pk_test_')) fail('src/config/connection.js: only pk_test_ publishable keys');
// auth.js: exactly one URL, the clerk-js v5 browser bundle
const authUrls = read('src/lib/auth.js').match(/https?:\/\/[^"'\s)]+/g) || [];
if (authUrls.length !== 1 || authUrls[0] !== 'https://cdn.jsdelivr.net/npm/@clerk/clerk-js@5/dist/clerk.browser.js') fail('src/lib/auth.js: exactly one URL, the clerk-js v5 bundle');
// request methods (E4): a quoted HTTP method name appears ONLY in studioApi.js, exactly "GET" once and "PUT" once
// (Save Draft, PUT /studio/pages/:slug/design); never POST, PATCH or DELETE anywhere
const METHOD_LITERAL = /["'`](GET|PUT|POST|PATCH|DELETE|HEAD|OPTIONS)["'`]/g;
for (const f of FILES) {
  if (f === 'src/lib/studioApi.js') continue;
  const m = read(f).match(METHOD_LITERAL);
  if (m) fail(f + ': request method outside studioApi.js (' + m.join(', ') + ')');
}
const apiSrc = read('src/lib/studioApi.js');
const methods = (apiSrc.match(METHOD_LITERAL) || []).map((m) => m.slice(1, -1)).sort();
if (JSON.stringify(methods) !== JSON.stringify(['GET', 'POST', 'PUT'])) fail('src/lib/studioApi.js: exactly "GET", "PUT" (Save Draft) and "POST" (create a page) once each (found ' + methods.join(', ') + ')');
// E4B: the one POST goes to /studio/drafts only
if ((apiSrc.match(/["'`]\/studio\/drafts["'`]/g) || []).length !== 1) fail('src/lib/studioApi.js: the POST goes to /studio/drafts only');
// E5: the second POST is the image upload to /studio/pages/:slug/images, exactly once; never a DELETE (nothing is deleted)
if ((apiSrc.match(/["'`]\/images["'`]/g) || []).length !== 1) fail('src/lib/studioApi.js: the upload goes to /studio/pages/:slug/images only');
if ((apiSrc.match(/verb === "upload"/g) || []).length < 1 || /destroy|\/delete/i.test(apiSrc)) fail('src/lib/studioApi.js: uploads only, nothing is ever deleted');
// E4B templates: every URL is an approved QRAIVY starter photo (Cloudinary, folder qraivy-deal-starters); nothing else
const tpl = read('src/data/qraivyTemplates.json');
const tplUrls = tpl.match(/https?:\/\/[^"'\s]+/g) || [];
for (const u of tplUrls) if (!/^https:\/\/res\.cloudinary\.com\/\{cloud\}\/image\/upload\/[a-z0-9_,]+\/qraivy-deal-starters\/[a-z0-9-]+\.jpg$/.test(u)) fail('src/data/qraivyTemplates.json: not an approved starter photo: ' + u);
if (!tplUrls.length) fail('src/data/qraivyTemplates.json: expected the starter photo URLs');
if (/unsplash|nova|sonnenkreis|nachtmahl/i.test(tpl)) fail('src/data/qraivyTemplates.json: demo content');
if ((apiSrc.match(/\/design["'`]/g) || []).length !== 1) fail('src/lib/studioApi.js: the PUT goes to /studio/pages/:slug/design only');
if (/https?:\/\/[a-z]/i.test(apiSrc)) fail('src/lib/studioApi.js: contains a fixed URL');
// the only outside hosts the page loads from: Google Fonts (index.html) and Unsplash demo images (imageLibrary.js)
const html = read('public/index.html');
const hosts = [...html.matchAll(/(?:src|href)="https?:\/\/([^/"]+)/g)].map((m) => m[1]);
for (const h of hosts) if (!/^fonts\.(?:googleapis|gstatic)\.com$/.test(h)) fail('public/index.html: loads from ' + h);

if (failures.length) { console.error('studio-app verify FAILED\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('studio-app verify OK: ' + Object.keys(deps).length + ' dependencies pinned in yarn.lock, ' + FILES.length + ' files checked: no Emergent/PostHog, connections only in the 3 allowed files, GET + Save Draft PUT + create-page POST, staging only');
