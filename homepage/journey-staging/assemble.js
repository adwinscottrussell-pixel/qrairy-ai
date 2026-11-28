#!/usr/bin/env node
// J-1: assembles the deploy folder of the isolated journey staging host (Vercel project qraivy-journey-staging).
//
//   node journey-staging/assemble.js <studio build dir> <out dir>
//
// The folder holds exactly:
//   - the homepage build's own files (homepage/integration-manifest.json: homepage, legal pages, /login, /register,
//     /onboarding, DE/EN, their static assets), copied from frontend/public, unchanged;
//   - Studio V3 built with PUBLIC_URL=/studio-app (preview/studio-app-e1), under /studio-app/, served for /studio/*;
//   - journey-staging/vercel.json (noindex, the /studio rewrites) and a robots.txt that disallows everything.
// Deliberately NOT included: the rest of frontend/public (legacy dashboard, legacy Studio, onboarding, admin pages)
// and frontend/public/vercel.json, whose rewrites point at the PRODUCTION API. Nothing here talks to production.
'use strict';
const fs = require('fs');
const path = require('path');

const [studioBuild, out] = process.argv.slice(2);
if (!studioBuild || !out) { console.error('usage: node journey-staging/assemble.js <studio build dir> <out dir>'); process.exit(1); }
const HOMEPAGE = path.join(__dirname, '..');
const PUBLIC = path.join(HOMEPAGE, '..', 'frontend', 'public');
const manifest = JSON.parse(fs.readFileSync(path.join(HOMEPAGE, 'integration-manifest.json'), 'utf8'));

const studioIndex = path.join(studioBuild, 'index.html');
if (!fs.existsSync(studioIndex)) throw new Error('no Studio build at ' + studioBuild);
// exactly src="/studio-app/static/js/main.<hash>.js" (a shell that rewrote /studio-app into a local path, e.g. Git
// Bash path conversion, produces file:/// or C:/ addresses: refused); no reference may point outside the site
const studioHtml = fs.readFileSync(studioIndex, 'utf8');
if (!/src="\/studio-app\/static\/js\/main\.[0-9a-f]+\.js"/.test(studioHtml) || /(src|href)="(file:|[A-Za-z]:[\\/])/.test(studioHtml)) {
  throw new Error('the Studio build was not made with PUBLIC_URL=/studio-app (index.html must load src="/studio-app/static/js/main.*.js"; set MSYS_NO_PATHCONV=1 in Git Bash)');
}
if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error('out dir must be empty: ' + out);
fs.mkdirSync(out, { recursive: true });

let n = 0;
for (const rel of manifest.files) {
  const src = path.join(PUBLIC, rel);
  if (!fs.existsSync(src)) throw new Error('missing homepage file in frontend/public: ' + rel + ' (run the homepage integration first)');
  fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
  fs.copyFileSync(src, path.join(out, rel));
  n++;
}
if (fs.existsSync(path.join(out, 'studio-app'))) throw new Error('the homepage owns a studio-app path: refusing to overwrite');
fs.cpSync(studioBuild, path.join(out, 'studio-app'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'vercel.json'), path.join(out, 'vercel.json'));
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
console.log(`assembled ${out}: ${n} homepage files + Studio (/studio-app) + vercel.json + robots.txt`);
