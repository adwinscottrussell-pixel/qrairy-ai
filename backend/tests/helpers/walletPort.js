// AV2-4B: every edit to frontend/public/wallet-pass-studio.html, applied to the page as it was before
// (WALLET_BASE). tests/walletStudioPreview.test.js fails on any other difference.
const assert = require('assert/strict');
const WALLET_BASE = 'c42dc0b';

function editor(src) {
  return {
    once(from, to) { assert.equal(src.split(from).length, 2, 'wallet edit anchor: ' + from.slice(0, 80)); src = src.replace(from, () => to); },
    cut(a, b, to) { const i = src.indexOf(a), j = src.indexOf(b, i); assert.ok(i !== -1 && j !== -1 && src.indexOf(a, i + 1) === -1, 'wallet cut: ' + a.slice(0, 80)); src = src.slice(0, i) + to + src.slice(j + b.length); },
    done: () => src,
  };
}

// ---------- 1. preview isolation ----------
function isolation(before) {
  const e = editor(before);
  e.once('  <script src="js/admin-shell.js"></script>\n', '  <script src="js/admin-shell.js"></script>\n  <script src="js/deals-routing.js"></script>\n');
  e.once("  var API = 'https://api.qraivy.com';\n",
    '  // The server comes only from js/deals-routing.js (default deny): production on www.qraivy.com, the\n' +
    '  // isolated preview server on deals-preview, a local test server on localhost, none anywhere else.\n' +
    '  // There is no fallback. A blocked address gets one no request can leave through.\n' +
    "  var ROUTING = window.QRAIVY_DEALS_ROUTING || { mode: 'unknown-host', blocked: true, api: '' };\n" +
    "  var API = ROUTING.blocked ? 'about:blank#qraivy-api-blocked' : ROUTING.api;\n" +
    '  // Real passes (Apple file, Google save link) and the page editor exist only on the live site.\n' +
    "  var WALLET_LIVE = ROUTING.mode === 'production';\n");
  // styles
  e.once('    #wps-retry{', '    .wps-preview-note{font-size:.72rem;color:#b8b8c0;line-height:1.6;margin:-14px 0 20px}\n' +
    '    .wps-blocked{border:1px solid rgba(255,90,31,0.4);background:rgba(255,90,31,0.08);border-radius:10px;padding:16px;font-size:.82rem;line-height:1.6}\n' +
    '    .wps-blocked a{color:#ff5a1f}\n' +
    '    .wps-btn[aria-disabled="true"],.wps-link[aria-disabled="true"]{opacity:.45;cursor:not-allowed;pointer-events:none}\n    #wps-retry{');
  // markup: blocked address, and the note between the test actions and the links
  e.once('    <div id="wps-loading" data-i18n="wps_loading">', '    <!-- Address without a server (js/deals-routing.js): nothing was requested. -->\n' +
    '    <div id="wps-blocked" class="wps-blocked" role="alert" style="display:none"></div>\n\n    <div id="wps-loading" data-i18n="wps_loading">');
  e.once('      <div class="wps-links">\n', '      <div class="wps-preview-note" id="wps-preview-note" style="display:none"></div>\n\n      <div class="wps-links">\n');
  // texts
  e.once("      wps_retry: 'Try again',\n", "      wps_retry: 'Try again',\n" +
    "      wps_blocked: 'Wallet is not available at this address. Nothing was loaded or changed.',\n      wps_blocked_link: 'Open the Wallet preview',\n" +
    "      wps_preview_note: 'Preview: real Apple and Google passes and the brand settings are available only on the live site.',\n");
  e.once("      wps_retry: 'Erneut versuchen',\n", "      wps_retry: 'Erneut versuchen',\n" +
    "      wps_blocked: 'Wallet ist unter dieser Adresse nicht verfügbar. Es wurde nichts geladen oder geändert.',\n      wps_blocked_link: 'Wallet-Vorschau öffnen',\n" +
    "      wps_preview_note: 'Vorschau: Echte Apple- und Google-Pässe und die Markeneinstellungen gibt es nur auf der Live-Seite.',\n");
  // no real pass and no page editor outside the live site
  e.once('  async function render(slug){\n', '  // A link that must not work outside the live site: no address, not focusable, announced as disabled.\n' +
    '  function setLiveLink(id, href){\n' +
    '    var a = document.getElementById(id);\n' +
    '    if(WALLET_LIVE){ a.href = href; return; }\n' +
    "    a.removeAttribute('href');\n    a.setAttribute('aria-disabled', 'true');\n  }\n\n  async function render(slug){\n");
  e.once("    document.getElementById('wps-apple-dl').href = API+'/lp/wallet/apple/'+encodeURIComponent(slug);\n    document.getElementById('wps-google-save').href = API+'/lp/wallet/google/'+encodeURIComponent(slug);\n",
    "    setLiveLink('wps-apple-dl', API+'/lp/wallet/apple/'+encodeURIComponent(slug));\n    setLiveLink('wps-google-save', API+'/lp/wallet/google/'+encodeURIComponent(slug));\n" +
    "    if(!WALLET_LIVE){\n      var note = document.getElementById('wps-preview-note');\n      note.textContent = wpsT('wps_preview_note');\n      note.style.display = 'block';\n    }\n");
  e.once("    document.getElementById('wps-edit-brand').href = 'smart-qr-detail.html?slug='+encodeURIComponent(slug)+'&section=style';\n",
    "    setLiveLink('wps-edit-brand', 'smart-qr-detail.html?slug='+encodeURIComponent(slug)+'&section=style');\n");
  // creating a page opens the live onboarding: not from a preview
  e.once("      document.getElementById('wps-empty').style.display = 'block';\n",
    "      document.getElementById('wps-empty').style.display = 'block';\n      if(!WALLET_LIVE) document.querySelector('#wps-empty a').style.display = 'none';\n");
  // blocked address: a notice, no sign-in wait, no request
  e.once('  async function init(){\n', '  function showBlocked(){\n    hideAllStates();\n' +
    "    var box = document.getElementById('wps-blocked');\n    var a = document.createElement('a');\n" +
    "    a.href = 'https://deals-preview.qraivy.com/wallet-pass-studio.html';\n    a.textContent = wpsT('wps_blocked_link');\n" +
    "    box.textContent = wpsT('wps_blocked') + ' ';\n    box.appendChild(a);\n    box.style.display = 'block';\n  }\n\n  async function init(){\n    if(ROUTING.blocked){ showBlocked(); return; }\n");
  e.once('  function waitForClerk(n){\n    if(window.Clerk', '  function waitForClerk(n){\n    if(ROUTING.blocked) init();\n    else if(window.Clerk');
  return e.done();
}

// ---------- 2. shared Admin V2 navigation instead of the static sidebar ----------
function navigation(before) {
  const e = editor(before);
  // layout: no sidebar; the navigation is a row on top (css/admin-v2-nav.css)
  e.cut('    #main-content{margin-left:240px;', 'padding:72px 16px 40px}}\n',
    '    #main-content{min-height:100vh;padding:0 40px 40px}\n    @media(max-width:768px){#main-content{padding:0 16px 40px}}\n');
  e.once('    .wps-wrap{max-width:980px;margin:0 auto}\n', '    .wps-wrap{max-width:980px;margin:0 auto;padding-top:24px}\n');
  e.once('  </style>\n', '  </style>\n  <link rel="stylesheet" href="css/admin-v2-nav.css"/>\n');
  e.once('  <script src="js/deals-routing.js"></script>\n', '  <script src="js/admin-v2/data.js"></script>\n  <script src="js/admin-v2/shell.js"></script>\n  <script src="js/deals-routing.js"></script>\n');
  e.cut('<body>\n<div id="sidebar">', '<div id="sb-overlay" class="sb-overlay"></div>\n',
    '<body class="av2-module">\n<!-- Shared Admin V2 navigation (AV2-4B): Marketing stays highlighted while using Wallet. -->\n' +
    "<script>window.QraivyAdminV2.render('wallet');</script>\n");
  e.once('  <div class="wps-wrap">\n', '  <div class="wps-wrap">\n    <!-- Return link: Marketing › Wallet (js/admin-v2/shell.js) -->\n    <nav data-av2-crumb></nav>\n');
  // the sidebar's own texts and script (collapse, account name, sign-out): js/admin-v2/shell.js has them
  e.cut('  var NAV_T = {\n', '\n  };\n\n', '');
  e.once('    var nt = NAV_T[lang] || NAV_T.en;\n', '');
  e.once('      if(nt[key] !== undefined) el.innerHTML = nt[key];\n      else if(wt[key]', '      if(wt[key]');
  e.cut("\n<script>\n(function(){\n  var sidebar = document.getElementById('sidebar');\n", '</script>\n', '');
  // the shared language button reloads the page: the chosen page stays chosen (init() already reads ?slug=)
  e.once("    document.getElementById('wps-select').addEventListener('change', function(){\n",
    "    document.getElementById('wps-select').addEventListener('change', function(){\n" +
    "      try { history.replaceState(null, '', '?slug='+encodeURIComponent(this.value)); } catch(_){}\n");
  return e.done();
}

const walletPage = (before) => navigation(isolation(before));
module.exports = { WALLET_BASE, isolation, navigation, walletPage };
