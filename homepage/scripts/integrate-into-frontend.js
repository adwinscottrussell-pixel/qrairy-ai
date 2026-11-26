#!/usr/bin/env node
/*
 * L4: copy the homepage build into the production static site (frontend/public, Vercel outputDirectory).
 *
 * Usage (after `npm run build`):  node scripts/integrate-into-frontend.js [--dry-run]
 *
 * - Copies index.html (German, "/"), en/ (English, "/en/"; includes /en/login/ and /en/register/), static/
 *   (hashed JS/CSS/media), legal/ and the six legal page folders, login/ and register/ (LOGIN-03b), and favicon.svg. asset-manifest.json (build artifact) is not copied.
 * - Ownership: every copied file is listed in homepage/integration-manifest.json. On the next run the files
 *   listed there are removed first, so old hashed assets do not pile up. Files the homepage does not own are
 *   never deleted.
 * - Safety: the run stops before changing anything if a target file exists that the manifest does not list.
 *   The only exception is frontend/public/index.html, the legacy homepage this integration replaces
 *   (it stays available in git history).
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BUILD = path.join(ROOT, "build");
const TARGET = path.resolve(ROOT, "..", "frontend", "public");
const MANIFEST = path.join(ROOT, "integration-manifest.json");
const DRY = process.argv.includes("--dry-run");

const ENTRIES = ["index.html", "en", "static", "legal", "impressum", "datenschutz", "agb", "login", "register", "onboarding", "favicon.svg"];
const REPLACEABLE = new Set(["index.html"]); // legacy files the first integration may overwrite

function walk(dir, base = dir) {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) out.push(...walk(p, base));
    else out.push(path.relative(base, p).split(path.sep).join("/"));
  }
  return out;
}

function fail(msg) {
  console.error("integrate-into-frontend: " + msg);
  process.exit(1);
}

if (!fs.existsSync(path.join(BUILD, "index.html")) || !fs.existsSync(path.join(BUILD, "en", "index.html"))) {
  fail("build/index.html or build/en/index.html missing - run `npm run build` first.");
}
if (!fs.existsSync(path.join(TARGET, "login.html"))) fail(`unexpected target folder (no login.html): ${TARGET}`);

// Files to copy (relative to build/ and to frontend/public/).
const files = [];
for (const e of ENTRIES) {
  const src = path.join(BUILD, e);
  if (!fs.existsSync(src)) fail(`build entry missing: ${e}`);
  if (fs.statSync(src).isDirectory()) files.push(...walk(src).map((f) => `${e}/${f}`));
  else files.push(e);
}
files.sort();

const previous = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")).files || [] : [];
const owned = new Set(previous);

// Safety check before any change.
const conflicts = files.filter((f) => fs.existsSync(path.join(TARGET, f)) && !owned.has(f) && !REPLACEABLE.has(f));
if (conflicts.length) fail(`refusing to overwrite files the homepage does not own:\n  ${conflicts.join("\n  ")}`);

const replaced = files.filter((f) => REPLACEABLE.has(f) && !owned.has(f) && fs.existsSync(path.join(TARGET, f)));
const stale = previous.filter((f) => !files.includes(f));

console.log(`${DRY ? "[dry run] " : ""}homepage build -> ${path.relative(path.resolve(ROOT, ".."), TARGET)}`);
console.log(`  files to copy:        ${files.length}`);
console.log(`  legacy files replaced: ${replaced.length ? replaced.join(", ") : "none"}`);
console.log(`  stale files removed:   ${stale.length}`);
if (DRY) process.exit(0);

// Remove files from the previous integration that the new build no longer has, then empty directories.
for (const f of stale) {
  const p = path.join(TARGET, f);
  if (fs.existsSync(p)) fs.unlinkSync(p);
  let d = path.dirname(p);
  while (d.startsWith(TARGET) && d !== TARGET && fs.existsSync(d) && fs.readdirSync(d).length === 0) {
    fs.rmdirSync(d);
    d = path.dirname(d);
  }
}

for (const f of files) {
  const dst = path.join(TARGET, f);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(path.join(BUILD, f), dst);
}

const entry = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
const js = (entry.match(/\/static\/js\/(main\.[0-9a-f]+\.js)/) || [])[1] || null;
fs.writeFileSync(MANIFEST, JSON.stringify({ note: "Files in frontend/public owned by the homepage build (written by scripts/integrate-into-frontend.js).", mainJs: js, files }, null, 2) + "\n");
console.log(`  done: ${files.length} files copied, manifest ${path.relative(ROOT, MANIFEST)} (${js})`);
