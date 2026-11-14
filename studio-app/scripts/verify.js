// studio-app independent checks (run before every build: `yarn verify`).
// The legacy QRAIVY scope guards (backend/tests) exclude studio-app/; these checks cover it instead:
//   1. dependencies: every package.json dependency is pinned in yarn.lock, no tarball/git/file sources
//   2. no Emergent platform hooks or PostHog analytics anywhere in the app
//   3. demo-only (E2): no QRAIVY backend, auth or third-party service connections in the app source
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
const FILES = ['package.json', 'craco.config.js', ...walk('public'), ...walk('src'), ...walk('plugins')].filter((f) => /\.(jsx?|html|json|css|svg)$/.test(f));
const FORBIDDEN = [
  [/emergent\.sh|@emergentbase|emergent-main/i, 'Emergent platform hook'],
  [/posthog/i, 'PostHog analytics'],
  [/qraivy\.com|qrairy|railway\.app|localhost:\d{4}\/(?:studio|api|lp)/i, 'QRAIVY backend URL'],
  [/clerk|stripe|cloudinary|firebase|supabase|sentry|segment\.(?:io|com)|google-analytics|googletagmanager|gtag\(/i, 'third-party service'],
  [/\bfetch\(|axios\.|XMLHttpRequest|new WebSocket|sendBeacon/, 'network call'],
];
for (const f of FILES) {
  const s = read(f);
  for (const [re, label] of FORBIDDEN) if (re.test(s)) fail(f + ': ' + label + ' (' + s.match(re)[0] + ')');
}
// the only outside hosts the page loads from: Google Fonts (index.html) and Unsplash demo images (imageLibrary.js)
const html = read('public/index.html');
const hosts = [...html.matchAll(/(?:src|href)="https?:\/\/([^/"]+)/g)].map((m) => m[1]);
for (const h of hosts) if (!/^fonts\.(?:googleapis|gstatic)\.com$/.test(h)) fail('public/index.html: loads from ' + h);

if (failures.length) { console.error('studio-app verify FAILED\n  ' + failures.join('\n  ')); process.exit(1); }
console.log('studio-app verify OK: ' + Object.keys(deps).length + ' dependencies pinned in yarn.lock, ' + FILES.length + ' files free of Emergent/PostHog/backend/service connections');
