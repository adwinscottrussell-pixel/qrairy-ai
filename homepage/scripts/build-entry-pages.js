#!/usr/bin/env node
// L3: language entry pages for static hosting. Runs after `craco build` (see package.json "build").
//
// CRA emits one build/index.html. This script writes the language-specific <head> into it and
// creates build/en/index.html from the same HTML, so both routes are real files:
//   /     -> build/index.html     (German, lang="de")
//   /en/  -> build/en/index.html  (English, lang="en")
// Asset URLs are absolute (/static/..., /favicon.svg), so the copy works unchanged under /en/.
// The React app still reads the language from the URL (src/lang/LanguageContext.jsx).
//
// Titles and descriptions reuse approved homepage copy (hero headline and subline). No og:image is
// set because no approved social sharing image exists yet.
const fs = require("fs");
const path = require("path");

const ORIGIN = "https://www.qraivy.com";
const URLS = { de: `${ORIGIN}/`, en: `${ORIGIN}/en/` };
const PAGES = {
  de: {
    file: "index.html",
    title: "QRAIVY — Eine smarte Seite. Unendliche Möglichkeiten.",
    description:
      "Erstellen Sie eine beeindruckende Smart Landing Page, verbinden Sie sich mit Ihrem Publikum und machen Sie aus jedem Besuch eine dauerhafte Kundenbeziehung.",
    locale: "de_DE",
    altLocale: "en_US",
  },
  en: {
    file: path.join("en", "index.html"),
    title: "QRAIVY — One Smart Page. Endless Possibilities.",
    description:
      "QRAIVY — One Smart Page. Endless Possibilities. Create a smart landing page, connect with your audience, and turn every visit into a lasting customer relationship.",
    locale: "en_US",
    altLocale: "de_DE",
  },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function head(lang) {
  const p = PAGES[lang];
  return [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}"/>`,
    `<link rel="canonical" href="${URLS[lang]}"/>`,
    `<link rel="alternate" hreflang="de" href="${URLS.de}"/>`,
    `<link rel="alternate" hreflang="en" href="${URLS.en}"/>`,
    `<link rel="alternate" hreflang="x-default" href="${URLS.de}"/>`,
    `<meta property="og:type" content="website"/>`,
    `<meta property="og:site_name" content="QRAIVY"/>`,
    `<meta property="og:title" content="${esc(p.title)}"/>`,
    `<meta property="og:description" content="${esc(p.description)}"/>`,
    `<meta property="og:url" content="${URLS[lang]}"/>`,
    `<meta property="og:locale" content="${p.locale}"/>`,
    `<meta property="og:locale:alternate" content="${p.altLocale}"/>`,
    `<meta name="twitter:card" content="summary"/>`,
    `<meta name="twitter:title" content="${esc(p.title)}"/>`,
    `<meta name="twitter:description" content="${esc(p.description)}"/>`,
  ].join("");
}

function render(html, lang) {
  let out = html
    .replace(/<html lang="[^"]*"/, `<html lang="${lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<link rel="(canonical|alternate)"[^>]*>/g, "")
    .replace(/<meta (property="og:|name="twitter:)[^>]*>/g, "");
  const anchor = /<meta name="viewport"[^>]*>/;
  if (!anchor.test(out)) throw new Error("viewport meta not found in build/index.html");
  out = out.replace(anchor, (m) => m + head(lang));
  if (!out.includes(`<html lang="${lang}"`)) throw new Error(`lang attribute not set for ${lang}`);
  return out;
}

const BUILD = path.resolve(__dirname, "..", "build");
const src = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
for (const lang of Object.keys(PAGES)) {
  const target = path.join(BUILD, PAGES[lang].file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, render(src, lang));
  console.log(`entry page: /${lang === "de" ? "" : "en/"} -> build/${PAGES[lang].file.replace(/\\/g, "/")} (lang=${lang})`);
}

// LOGIN-03a: login / registration entry pages. Same app: src/index.js renders the login design for these paths.
// Not for search engines: noindex, no canonical, no social tags.
const AUTH_PAGES = [
  { lang: "de", path: "login", title: "Anmelden — QRAIVY", description: "Melden Sie sich bei QRAIVY an." },
  { lang: "de", path: "register", title: "Konto erstellen — QRAIVY", description: "Erstellen Sie Ihr QRAIVY-Konto." },
  { lang: "en", path: "login", title: "Sign in — QRAIVY", description: "Sign in to QRAIVY." },
  { lang: "en", path: "register", title: "Create your account — QRAIVY", description: "Create your QRAIVY account." },
  // LOGIN-04a: "Choose your page name" (signed-in accounts only)
  { lang: "de", path: "onboarding", title: "Seitennamen wählen — QRAIVY", description: "Wählen Sie den Namen Ihrer QRAIVY-Seite." },
  { lang: "en", path: "onboarding", title: "Choose your page name — QRAIVY", description: "Choose the name of your QRAIVY page." },
];

function renderAuth(html, p) {
  let out = html
    .replace(/<html lang="[^"]*"/, `<html lang="${p.lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/<meta name="description"[^>]*>/g, "")
    .replace(/<meta name="robots"[^>]*>/g, "")
    .replace(/<link rel="(canonical|alternate)"[^>]*>/g, "")
    .replace(/<meta (property="og:|name="twitter:)[^>]*>/g, "");
  out = out.replace(/<meta name="viewport"[^>]*>/, (m) => m + `<title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"/><meta name="robots" content="noindex, nofollow"/>`);
  if (!out.includes(`<html lang="${p.lang}"`) || !out.includes("noindex, nofollow")) throw new Error(`auth entry page ${p.lang}/${p.path} not rendered`);
  return out;
}

for (const p of AUTH_PAGES) {
  const rel = path.join(p.lang === "de" ? "" : "en", p.path, "index.html");
  const target = path.join(BUILD, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, renderAuth(src, p));
  console.log(`entry page: /${p.lang === "de" ? "" : "en/"}${p.path}/ -> build/${rel.replace(/\\/g, "/")} (lang=${p.lang}, noindex)`);
}
