#!/usr/bin/env node
// HP3.3B: release-readiness check for the static legal pages.
//
// usage: node scripts/check-legal-readiness.js [dir]     (dir defaults to "build", then "public")
//
// Exit codes:
//   0  READY      no placeholders, no noindex, structure valid
//   1  NOT READY  placeholders ([[FEHLT: …]] / [[MISSING: …]]) remain, or noindex is still set
//   2  INVALID    a structural rule failed (missing page, wrong language, broken counterpart link,
//                 third-party resource, or an incomplete page without noindex,nofollow)
const fs = require("fs");
const path = require("path");

const PAGES = [
  { path: "impressum", lang: "de", counterpart: "/en/imprint" },
  { path: "datenschutz", lang: "de", counterpart: "/en/privacy" },
  { path: "agb", lang: "de", counterpart: "/en/terms" },
  { path: "en/imprint", lang: "en", counterpart: "/impressum" },
  { path: "en/privacy", lang: "en", counterpart: "/datenschutz" },
  { path: "en/terms", lang: "en", counterpart: "/agb" },
];
const CSS = "legal/legal.css";
const MARKER = /\[\[(FEHLT|MISSING):[^\]]*\]\]/g;
// Words that must never appear (see HP3.3A rules).
const FORBIDDEN = [/in\s+Gründung/i, /\bi\.\s?G\.(?=\s|$|[),.;])/];

const root = path.resolve(__dirname, "..");
const arg = process.argv[2];
const dir = arg
  ? path.resolve(process.cwd(), arg)
  : fs.existsSync(path.join(root, "build", PAGES[0].path, "index.html"))
    ? path.join(root, "build")
    : path.join(root, "public");

const errors = [];
const notReady = [];
let markersTotal = 0;

for (const p of PAGES) {
  const file = path.join(dir, p.path, "index.html");
  if (!fs.existsSync(file)) {
    errors.push(`${p.path}: page missing (${file})`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const markers = html.match(MARKER) || [];
  markersTotal += markers.length;
  const robots = (html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i) || [])[1] || "";
  const noindex = /noindex/i.test(robots) && /nofollow/i.test(robots);
  const lang = (html.match(/<html[^>]*\blang="([^"]+)"/i) || [])[1];

  if (lang !== p.lang) errors.push(`${p.path}: <html lang="${lang}"> expected "${p.lang}"`);
  if (!html.includes(`href="${p.counterpart}"`)) errors.push(`${p.path}: no link to counterpart ${p.counterpart}`);
  if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${p.path}: missing <title>`);
  if (!/<h1[\s>]/.test(html)) errors.push(`${p.path}: missing <h1>`);
  if (/<script\b/i.test(html)) errors.push(`${p.path}: contains a <script> element`);
  if (/\s(src)="(https?:)?\/\//i.test(html)) errors.push(`${p.path}: loads a third-party resource (src)`);
  if (/<link[^>]+rel="(stylesheet|preconnect|preload|icon)"[^>]+href="(https?:)?\/\//i.test(html))
    errors.push(`${p.path}: loads a third-party stylesheet, font or icon`);
  for (const f of FORBIDDEN) if (f.test(html)) errors.push(`${p.path}: forbidden wording ${f}`);
  if (markers.length > 0 && !noindex) errors.push(`${p.path}: ${markers.length} placeholders but no noindex,nofollow`);

  if (markers.length > 0) notReady.push(`${p.path}: ${markers.length} placeholder(s)`);
  else if (noindex) notReady.push(`${p.path}: complete, but noindex,nofollow is still set`);
  console.log(`${p.path.padEnd(12)} lang=${lang} placeholders=${markers.length} noindex=${noindex}`);
}

const cssFile = path.join(dir, CSS);
if (!fs.existsSync(cssFile)) errors.push(`${CSS}: missing`);
else if (/@import|url\(\s*["']?(https?:)?\/\//i.test(fs.readFileSync(cssFile, "utf8")))
  errors.push(`${CSS}: imports a third-party resource`);

console.log(`\nchecked: ${dir}`);
if (errors.length) {
  console.log(`INVALID — ${errors.length} structural problem(s):`);
  errors.forEach((e) => console.log("  - " + e));
  process.exit(2);
}
if (notReady.length) {
  console.log(`NOT READY — ${markersTotal} placeholder(s) remain:`);
  notReady.forEach((e) => console.log("  - " + e));
  process.exit(1);
}
console.log("READY — no placeholders, no noindex, structure valid.");
process.exit(0);
