// AV2-4A: how the Loyalty module left dashboard.html and got the shared Admin V2 navigation.
//
// dashboard.html keeps its own Loyalty section (changed only by the preview stop, DASH_PREVIEW_*), so the code exists twice until
// that section is retired. js/loyalty-page.js and loyalty-page.css are the dashboard's code with
// exactly the edits below; loyalty-setup.html is the previous page with exactly the edits below.
// tests/loyaltyPage.test.js replays them: any other difference, on either side, fails.

function editor(src, label) {
  const e = {
    // replace text that occurs exactly once
    once(from, to) { if (src.split(from).length !== 2) throw new Error(label + ': edit anchor found ' + (src.split(from).length - 1) + 'x: ' + from.slice(0, 70)); src = src.replace(from, () => to); return e; },
    // replace everything from a up to and including b
    cut(a, b, to) { const i = src.indexOf(a), j = src.indexOf(b, i); if (i === -1 || j === -1) throw new Error(label + ': cut ' + a.slice(0, 60)); src = src.slice(0, i) + to + src.slice(j + b.length); return e; },
    done() { return src; },
  };
  return e;
}
function between(src, a, b, label) {
  const i = src.indexOf(a), j = src.indexOf(b, i);
  if (i === -1 || j === -1) throw new Error('dashboard.html: ' + label + ' not found');
  return src.slice(i, j);
}

// ---------- dashboard.html: the preview stop, its only change ----------
const DASH_PREVIEW_STOP = "  if (window.qraivyLoyaltyPreview && window.qraivyLoyaltyPreview()) return; // preview sites only, see <head>\n";
// (AV2-4C-SAFETY-01: the campaign guard line is taken out first, tests/helpers/campaignGuardPort.js)
function dashWithoutPreviewStop(dash) {
  const e = editor(require('./campaignGuardPort').withoutCampaignGuard(dash, 'dashboard.html'), 'dashboard.html');
  e.cut('<script>\n/* AV2-4A preview safety:', '</script>\n', '');
  e.once(DASH_PREVIEW_STOP, '');
  return e.done();
}

// ---------- js/loyalty-page.js ----------
const BEGIN = '// ── BEGIN: Loyalty code of dashboard.html (tests/helpers/loyaltyPort.js) ──\n';
const END = '// ── END: Loyalty code of dashboard.html ──\n';

function loyaltyScript(dash) {
  const src = between(dash, 'function _lyFixAddBtn() {', '</script>', 'Loyalty script');
  const e = editor(src, 'loyalty-page.js');
  e.once(DASH_PREVIEW_STOP, '');   // the new page has its own default-deny routing
  // A refused or failed request says so. The dashboard showed "No loyalty programs yet" instead.
  e.once('    .then(function(r) { return r.json(); })\n    .then(function(data) {\n      var programs',
    '    .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })\n    .then(function(data) {\n      var programs');
  // Links that open the live site (customer card, stamp, NFC, redeem) and their QR images exist only
  // on the live site. Everywhere else a note says why (LY_LINKS_LIVE, js/loyalty-page.js).
  e.once('      "<a href=\'https://qraivy.com/lp/card/" + _lyEsc(p.slug)', '      (!LY_LINKS_LIVE ? "" : "<a href=\'https://qraivy.com/lp/card/" + _lyEsc(p.slug)');
  e.once('(_lang==="de"?"Karte ansehen":"View card") +" ↗</a>" +', '(_lang==="de"?"Karte ansehen":"View card") +" ↗</a>") +');
  e.once('    if (p.nfcUrl) {\n', '    if (LY_LINKS_LIVE && p.nfcUrl) {\n');
  e.once('_lyEsc(p.nfcUrl || "—") + "</div>";', '(LY_LINKS_LIVE ? _lyEsc(p.nfcUrl || "—") : "<span class=\\"ly-note\\">" + _lyT("loy_preview_links") + "</span>") + "</div>";');
  e.once('    h +=       "<button id=\\"ly-copybtn-', '    if (LY_LINKS_LIVE) h += "<button id=\\"ly-copybtn-');
  e.once('    if (p.redeemUrl) {\n', '    if (LY_LINKS_LIVE && p.redeemUrl) {\n');
  // Texts that were English in both languages (English wording unchanged).
  e.once("alert('PIN must be at least 4 digits.');", "alert(_lyT('loy_pin_short'));");
  e.once("alert(d.error || 'Failed to save PIN');", "alert((window.QRAIVY_LANGUAGE !== 'de' && d.error) || _lyT('loy_pin_failed'));");
  e.once("} catch(e) { alert('Error: ' + e.message); }", "} catch(e) { alert(window.QRAIVY_LANGUAGE === 'de' ? _lyT('loy_pin_failed') : 'Error: ' + e.message); }");
  e.once('btn.textContent = "✓ Copied!";', 'btn.textContent = _lyT("loy_copied");');
  e.once("<span data-i18n='loy_customers'>👥 Customers</span>", "<span data-i18n='loy_customers'>\" + _lyT(\"loy_customers\") + \"</span>");
  e.once('btn.innerHTML = "&#128101; Loading&#8230;";', 'btn.innerHTML = "&#128101; " + _lyT("loy_loading");');
  e.once('custs.length + " customer" + (custs.length !== 1 ? "s" : "");', '_lyT(custs.length === 1 ? "loy_cust_1" : "loy_cust_n").replace("{n}", custs.length);');
  e.once('No customers yet</div>', '" + _lyT("loy_cust_none") + "</div>');
  e.once('&#10003; Ready</span>', '&#10003; " + _lyT("loy_ready") + "</span>');
  e.once('.toLocaleDateString()', '.toLocaleDateString(window.QRAIVY_LANGUAGE === "de" ? "de-DE" : undefined)');
  e.once('<th>CUSTOMER</th><th>STAMPS</th><th>DATE</th>', '<th>" + _lyT("loy_col_customer") + "</th><th>" + _lyT("loy_col_stamps") + "</th><th>" + _lyT("loy_col_date") + "</th>');
  e.once('}).catch(function() { btn.innerHTML = "&#128101; Customers"; });', '}).catch(function() { btn.innerHTML = _lyT("loy_customers"); });');
  e.once('} catch(e) { btn.innerHTML = "&#128101; Customers"; }', '} catch(e) { btn.innerHTML = _lyT("loy_customers"); }');
  return e.done();
}

// The dashboard's Loyalty texts: { en: {loy_…}, de: {loy_…} }
function loyaltyTexts(dash) {
  const out = {};
  for (const [lang, start, end] of [['en', "loy_title: '🎟 Loyalty Programs'", "loy_col_date: 'DATE'"], ['de', "loy_title: '🎟 Treueprogramme'", "loy_col_date: 'DATUM'"]]) {
    const i = dash.indexOf(start), j = dash.indexOf(end, i);
    if (i === -1 || j === -1) throw new Error('dashboard.html: Loyalty texts ' + lang);
    out[lang] = dash.slice(i, j + end.length);
  }
  return out;
}

// ---------- loyalty-page.css ----------
function loyaltyStyles(dash) {
  const sec = dash.slice(dash.indexOf('<div id="section-loyalty"'));
  const src = between(sec, '#section-loyalty{margin-left', '</style>', 'Loyalty styles');
  const e = editor(src, 'loyalty-page.css');
  // no sidebar to leave room for
  e.once('#section-loyalty{margin-left:var(--sidebar-width);flex:1;min-width:0;min-height:100vh;transition:margin-left .22s;}\n', '');
  e.once('body.sb-collapsed #section-loyalty{margin-left:var(--sidebar-collapsed-width);}\n', '');
  return e.done();
}

// ---------- loyalty-setup.html ----------
const SETUP_BASE = '21a44b3';   // the page before AV2-4A
function setupPage(before) {
  const e = editor(before, 'loyalty-setup.html');
  // layout: no sidebar; the navigation is a row on top (css/admin-v2-nav.css)
  e.once('    #main-content{margin-left:240px;min-height:100vh;transition:margin-left 0.22s ease;display:flex;align-items:center;justify-content:center;padding:40px 20px}\n' +
    '    body.sb-collapsed #main-content{margin-left:60px}\n' +
    '    @media(max-width:768px){#main-content{margin-left:0!important;padding-top:72px;align-items:flex-start}}\n' +
    '    .wizard-wrap{width:100%;max-width:500px}\n',
    '    #main-content{display:flex;align-items:flex-start;justify-content:center;padding:0 20px 40px}\n' +
    '    .wizard-wrap{width:100%;max-width:500px;padding-top:24px}\n' +
    '    .wizard-wrap .av2-crumb{margin-bottom:20px}\n' +
    '    .routing-notice{border:1px solid rgba(255,90,31,0.4);background:rgba(255,90,31,0.08);border-radius:10px;padding:16px;font-size:0.82rem;line-height:1.6}\n' +
    '    .routing-notice a{color:#ff5a1f}\n');
  e.once('  </style>\n  <script src="js/qraivy-lang.js"></script>\n  <script src="js/admin-shell.js"></script>\n',
    '  </style>\n  <link rel="stylesheet" href="css/admin-v2-nav.css"/>\n  <script src="js/qraivy-lang.js"></script>\n  <script src="js/admin-shell.js"></script>\n' +
    '  <script src="js/admin-v2/data.js"></script>\n  <script src="js/admin-v2/shell.js"></script>\n  <script src="js/deals-routing.js"></script>\n');
  e.cut('<body>\n<div id="sidebar">', '<button id="mob-btn">&#x2630;</button>\n',
    '<body class="av2-module">\n<!-- Shared Admin V2 navigation (AV2-4A): Marketing stays highlighted while using Loyalty. -->\n' +
    "<script>window.QraivyAdminV2.render('loyalty');</script>\n");
  e.once('    <div class="wizard-wrap">\n', '    <div class="wizard-wrap">\n\n      <!-- Return link: Marketing › Loyalty (js/admin-v2/shell.js) -->\n      <nav data-av2-crumb></nav>\n' +
    '      <div class="routing-notice" id="view-blocked" role="alert" style="display:none"></div>\n');
  // back to Loyalty instead of the dashboard
  e.once('<a href="dashboard.html" style="display:inline-flex', '<a href="loyalty.html" style="display:inline-flex');
  e.once('data-lslt="back_dash">← Back to dashboard</a>', 'data-lslt="back_dash">← Back to Loyalty</a>');
  e.once("onclick=\"location.href='dashboard.html'\"", "onclick=\"location.href='loyalty.html'\"");
  e.once('data-lslt="back_dash">← Back to dashboard</button>', 'data-lslt="back_dash">← Back to Loyalty</button>');
  e.once("back_dash:'← Zurück zum Dashboard'", "back_dash:'← Zurück zum Treueprogramm'");
  e.once("back_dash:'← Back to dashboard'", "back_dash:'← Back to Loyalty'");
  e.once('          window.location.href = "dashboard.html?section=loyalty";', '          window.location.href = "loyalty.html";');
  // the server comes only from js/deals-routing.js (default deny), never a fixed production address
  e.once('    var API = "https://api.qraivy.com";\n',
    '    // The server comes only from js/deals-routing.js (default deny): production on www.qraivy.com,\n' +
    '    // the isolated preview server on deals-preview, a local test server on localhost, none anywhere\n' +
    '    // else. There is no fallback. A blocked address gets one no request can leave through.\n' +
    '    var ROUTING = window.QRAIVY_DEALS_ROUTING || { blocked: true, api: "" };\n' +
    '    var API = ROUTING.blocked ? "about:blank#qraivy-api-blocked" : ROUTING.api;\n');
  e.once('["view-loading","view-done","view-wizard"]', '["view-loading","view-done","view-wizard","view-blocked"]');
  e.once('          .then(function(r) { return r.json(); })\n          .then(function(data) {\n            var programs',
    '          .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })\n          .then(function(data) {\n            var programs');
  e.once('      }).catch(function() { showView("view-wizard"); goTo(1); });\n    }\n\n    function goTo(n) {',
    '      }).catch(function() { showView("view-wizard"); goTo(1); document.getElementById("page-list").textContent = window._LSLT.load_failed; });\n    }\n\n    function goTo(n) {');
  // signed out: sign in first (the wizard opened empty before)
  e.once('        if (!t) { showView("view-wizard"); goTo(1); return; }\n', '        if (!t) { toSignIn(); return; }\n');
  e.cut('    function waitForClerk(n) {', '    window.addEventListener("load", function() { waitForClerk(25); });\n',
    '    function toSignIn() { window.location.href = "login.html?redirect=loyalty-setup.html"; }\n\n' +
    '    function waitForClerk(n) {\n' +
    '      if (window.Clerk && window.Clerk.session) { init(); }\n' +
    '      else if (n > 0) { setTimeout(function() { waitForClerk(n - 1); }, 200); }\n' +
    '      else { toSignIn(); }\n' +
    '    }\n' +
    '    window.addEventListener("load", function() {\n' +
    '      if (ROUTING.blocked) {\n' +
    '        var b = document.getElementById("view-blocked");\n' +
    '        b.innerHTML = _wesc(window._LSLT.blocked) + " <a href=\\"https://deals-preview.qraivy.com/loyalty.html\\">" + _wesc(window._LSLT.blocked_link) + "</a>";\n' +
    '        showView("view-blocked");\n' +
    '        return;\n' +
    '      }\n' +
    '      waitForClerk(25);\n' +
    '    });\n');
  // sidebar collapse, account name, sign-out and language button: js/admin-v2/shell.js
  e.cut('<div id="sb-overlay" class="sb-overlay"></div>\n<script>\n', '</script>\n', '');
  e.once("reward_ph:'Gratis-Kaffee, 20 % Rabatt, Gratis-Dessert…'\n", "reward_ph:'Gratis-Kaffee, 20 % Rabatt, Gratis-Dessert…',\n" +
    "      load_failed:'Deine Seiten konnten nicht geladen werden. Bitte lade die Seite neu.', blocked:'Treueprogramme sind unter dieser Adresse nicht verfügbar. Es wurde nichts geladen oder geändert.', blocked_link:'Treueprogramm-Vorschau öffnen'\n");
  e.once("reward_ph:'Free coffee, 20% off, free dessert…'\n", "reward_ph:'Free coffee, 20% off, free dessert…',\n" +
    "      load_failed:'Your pages could not be loaded. Please reload the page.', blocked:'Loyalty is not available at this address. Nothing was loaded or changed.', blocked_link:'Open the Loyalty preview'\n");
  // server messages are English; German shows its own text
  e.once('err.textContent = (e && e.message) || window._LSLT.save_failed;', 'err.textContent = (window._LSLANG !== "de" && e && e.message) || window._LSLT.save_failed;');
  return e.done();
}

module.exports = { dashWithoutPreviewStop, BEGIN, END, SETUP_BASE, loyaltyScript, loyaltyTexts, loyaltyStyles, setupPage };
