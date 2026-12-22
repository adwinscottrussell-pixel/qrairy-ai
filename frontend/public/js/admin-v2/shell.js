/* QRAIVY Admin V2 — shared shell (AV2-2).
 *
 * Row ①: Start | Seiten | Marketing | Kunden | Analytics | Menü  (AV2-1B, owner-approved 2026-12-18)
 * Menü: full-width panel (desktop) / drawer (tablet, phone) with the complete platform.
 * Phone bottom bar: Start | Seiten | Marketing | Kunden | Mehr.
 *
 * The underlying modules are the existing production pages (EVOLVE): the shell only links to them.
 * Auth: the existing Clerk session (js/auth-guard.js hides the page and redirects to /login.html
 * when there is no user); API calls use the same Bearer token the current dashboard uses.
 * Language: the existing js/qraivy-lang.js state (localStorage 'qraivy_lang').
 * Unreleased future modules are not shown to customers (owner decision 6, AV2-2).
 * Appearance: the Admin is dark only for now (owner decision); no Light/System control is shown.
 */
(function () {
  var LANG = window.QRAIVY_LANGUAGE === 'de' ? 'de' : 'en';
  document.documentElement.lang = LANG;

  var ICON = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
    pages: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8M16 17H8M10 9H8"/>',
    marketing: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    loyalty: '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.69 0-3 1-3 3s1 2 1 3.5V13"/>',
    offers: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
    push: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    campaigns: '<path d="M4 20h16"/><path d="M6 16V10M11 16V6M16 16v-4"/><path d="m14 4 3 3 3-3"/>',
    customers: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    analytics: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    settings: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    billing: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    lang: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    setup: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z"/><path d="M20 17v5H6.5a2.5 2.5 0 0 1 0-5"/>'
  };
  function ic(name, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[name] || '') + '</svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var T = {
    de: {
      'nav.label': 'QRAIVY Navigation', 'nav.home': 'Start', 'nav.pages': 'Seiten', 'nav.marketing': 'Marketing',
      'nav.customers': 'Kunden', 'nav.analytics': 'Analytics', 'nav.menu': 'Menü', 'nav.more': 'Mehr',
      'nav.openMenu': 'Menü öffnen', 'nav.closeMenu': 'Menü schließen', 'nav.help': 'Hilfe & Academy', 'nav.support': 'Support per E-Mail',
      'nav.account': 'Konto', 'nav.language': 'Sprache', 'nav.signout': 'Abmelden', 'nav.settings': 'Einstellungen',
      'nav.billing': 'Abrechnung & Pläne', 'nav.offers': 'Angebote', 'nav.loyalty': 'Treueprogramm', 'nav.push': 'Push-Nachrichten',
      'nav.campaigns': 'Kampagnen & Push', 'nav.wallet': 'Wallet', 'nav.tools': 'Werkzeuge', 'nav.qrtools': 'QR-Werkzeuge',
      'nav.print': 'KI-Druckdesigner', 'nav.academy': 'Academy', 'nav.main': 'Hauptbereiche', 'nav.setup': 'QRAIVY-Einrichtung',
      'nav.offersSub': 'Angebote & Aktionen', 'nav.pushSub': 'Neuigkeiten an Ihre Kunden', 'nav.loyaltySub': 'Stempelkarte & Belohnungen',
      'nav.campaignsSub': 'Kampagnen und Push-Nachrichten', 'nav.walletSub': 'Apple & Google Wallet', 'nav.qrSub': 'QR-Codes erstellen & herunterladen',
      'nav.printSub': 'Flyer & Aufsteller', 'nav.academySub': 'Anleitungen & Hilfe', 'nav.setupSub': '{done} von {total} Schritten abgeschlossen',
      'acc.banner': 'Abnahme-Vorschau · nur lesend', 'nav.crumb': 'Navigationspfad'
    },
    en: {
      'nav.label': 'QRAIVY navigation', 'nav.home': 'Home', 'nav.pages': 'Pages', 'nav.marketing': 'Marketing',
      'nav.customers': 'Customers', 'nav.analytics': 'Analytics', 'nav.menu': 'Menu', 'nav.more': 'More',
      'nav.openMenu': 'Open menu', 'nav.closeMenu': 'Close menu', 'nav.help': 'Help & Academy', 'nav.support': 'Email support',
      'nav.account': 'Account', 'nav.language': 'Language', 'nav.signout': 'Sign out', 'nav.settings': 'Settings',
      'nav.billing': 'Billing & Plans', 'nav.offers': 'Offers', 'nav.loyalty': 'Loyalty', 'nav.push': 'Push notifications',
      'nav.campaigns': 'Campaigns & Push', 'nav.wallet': 'Wallet', 'nav.tools': 'Tools', 'nav.qrtools': 'QR tools',
      'nav.print': 'AI Print Designer', 'nav.academy': 'Academy', 'nav.main': 'Main areas', 'nav.setup': 'QRAIVY setup',
      'nav.offersSub': 'Offers & promotions', 'nav.pushSub': 'Updates to your customers', 'nav.loyaltySub': 'Stamp card & rewards',
      'nav.campaignsSub': 'Campaigns and push messages', 'nav.walletSub': 'Apple & Google Wallet', 'nav.qrSub': 'Create & download QR codes',
      'nav.printSub': 'Flyers & table signs', 'nav.academySub': 'Guides & help', 'nav.setupSub': '{done} of {total} steps complete',
      'acc.banner': 'Acceptance preview · read only', 'nav.crumb': 'Breadcrumb'
    }
  };
  function t(k, vars) {
    var PAGE_T = window.ADMIN_V2_PAGE_T || { de: {}, en: {} };
    var p = PAGE_T[LANG] || {};
    var s = p[k] !== undefined ? p[k] : (T[LANG][k] !== undefined ? T[LANG][k] : ((PAGE_T.en || {})[k] !== undefined ? PAGE_T.en[k] : (T.en[k] !== undefined ? T.en[k] : k)));
    if (vars) Object.keys(vars).forEach(function (v) { s = String(s).split('{' + v + '}').join(vars[v]); });
    return s;
  }

  /* Destinations. Primary + Admin V2 hubs are new pages; everything else is the existing production module. */
  var R = {
    home: '/admin-v2/index.html',
    marketing: '/admin-v2/marketing.html',
    setup: '/admin-v2/setup.html',
    pages: '/dashboard.html?section=sqr',
    createPage: '/dashboard.html?launch=onboarding',
    customers: '/dashboard.html?section=customers',
    analytics: '/analytics.html',
    offers: '/deals.html',
    loyalty: '/loyalty.html',
    loyaltySetup: '/loyalty-setup.html',
    campaigns: '/campaigns.html',
    wallet: '/wallet-pass-studio.html',
    settings: '/dashboard.html?section=settings',
    billing: '/dashboard.html?section=billing',
    qrtools: '/qr-free-dashboard.html',
    print: '/designer-saved.html',
    academy: '/academy.html',
    support: 'mailto:support@qraivy.com',
    login: '/login.html'
  };
  // Acceptance preview (admin-preview host or ?av2acceptance=1): the Deal Builder refuses this
  // host on purpose (js/deals-routing.js, default deny), and pointing it at production would allow
  // live editing from a read-only preview. Offers therefore open the isolated Deals preview
  // (own API + database, never production). Production hosts keep the same-site /deals.html.
  var DEALS_PREVIEW_URL = 'https://deals-preview.qraivy.com/deals.html';
  var _acc = window.QraivyAdminV2Data && window.QraivyAdminV2Data.isAcceptancePreview();
  if (_acc) R.offers = DEALS_PREVIEW_URL;
  // AV2-4A: Loyalty and its setup write data the same way, so they open the same isolated preview.
  var LOYALTY_PREVIEW_URL = 'https://deals-preview.qraivy.com/loyalty.html';
  var LOYALTY_SETUP_PREVIEW_URL = 'https://deals-preview.qraivy.com/loyalty-setup.html';
  if (_acc) { R.loyalty = LOYALTY_PREVIEW_URL; R.loyaltySetup = LOYALTY_SETUP_PREVIEW_URL; }
  // AV2-4B: Wallet Studio saves pages and images, so it opens the same isolated preview.
  if (_acc) R.wallet = 'https://deals-preview.qraivy.com/wallet-pass-studio.html';
  // AV2-4C: Campaigns & Push (one page for campaigns and push messages) opens the same isolated preview,
  // where sending is a dry run and suggested texts use no AI.
  if (_acc) R.campaigns = 'https://deals-preview.qraivy.com/campaigns.html';
  // AV2-4C-SETUP-01: creating a page from a preview would start the production onboarding and create a real
  // page in production. On the two preview sites, Create page opens Setup's explanation instead.
  var _host = window.location && window.location.hostname;
  if (_acc || _host === 'admin-preview.qraivy.com' || _host === 'deals-preview.qraivy.com') R.createPage = '/admin-v2/setup.html#create-off';
  // AV2-3: the isolated Deals preview (deals-preview.qraivy.com) is a separate site that serves only the
  // Deal Builder, Loyalty (AV2-4A), Wallet (AV2-4B) and Campaigns & Push (AV2-4C) for the acceptance preview. There, every other destination is the Admin V2
  // acceptance preview; Offers, Loyalty, Wallet, Campaigns & Push, sign-in (its login returns to this site) and e-mail stay as they are. All other
  // hosts (production, admin-preview, localhost) keep same-site links.
  var ADMIN_PREVIEW_ORIGIN = 'https://admin-preview.qraivy.com';
  var STAY_ON_SITE = { offers: 1, loyalty: 1, loyaltySetup: 1, wallet: 1, campaigns: 1, login: 1, support: 1 };
  if ((window.location && window.location.hostname) === 'deals-preview.qraivy.com') {
    Object.keys(R).forEach(function (k) { if (!STAY_ON_SITE[k]) R[k] = ADMIN_PREVIEW_ORIGIN + R[k]; });
  }
  function pushUrl(slug) { return '/smart-qr-detail.html?slug=' + encodeURIComponent(slug) + '&manage=true'; }
  function pageUrl(slug) { return '/smart-qr-detail.html?slug=' + encodeURIComponent(slug) + '&manage=true'; }
  // View / Ansehen (AV2-2.1 decision 3): the existing in-app preview (the page's phone preview in
  // smart-qr-detail, rendered with ?preview=1, which is excluded from visit counting), never the
  // public page, so viewing from Admin V2 creates no public page-view analytics.
  function previewUrl(slug) { return '/smart-qr-detail.html?slug=' + encodeURIComponent(slug) + '&manage=true'; }

  var PRIMARY = [
    { key: 'home', icon: 'home', href: R.home },
    { key: 'pages', icon: 'pages', href: R.pages },
    { key: 'marketing', icon: 'marketing', href: R.marketing },
    { key: 'customers', icon: 'customers', href: R.customers },
    { key: 'analytics', icon: 'analytics', href: R.analytics }
  ];
  var MARKETING = [
    { key: 'offers', icon: 'offers', href: R.offers },
    { key: 'loyalty', icon: 'loyalty', href: R.loyalty },
    { key: 'wallet', icon: 'wallet', href: R.wallet },
    // AV2-4C: Push and Campaigns are one page, Campaigns & Push
    { key: 'campaigns', icon: 'campaigns', href: R.campaigns }
  ];
  var MKT_KEYS = MARKETING.map(function (m) { return m.key; });
  function primaryOf(active) { return MKT_KEYS.indexOf(active) !== -1 ? 'marketing' : (active === 'setup' ? 'home' : active); }

  var setupInfo = null; // { done, total } once a page has computed it

  function menuLink(m, active, sub) {
    var cur = m.key === active;
    return '<a class="mp-link' + (cur ? ' current' : '') + '" href="' + m.href + '"' + (cur ? ' aria-current="page"' : '') + '>' + ic(m.icon) +
      '<span><b>' + t('nav.' + m.key) + '</b>' + (sub ? '<small>' + t('nav.' + m.key + 'Sub') + '</small>' : '') + '</span></a>';
  }
  function setupLink(active) {
    if (!setupInfo || setupInfo.complete || !setupInfo.started) return '';
    var cur = active === 'setup';
    return '<a class="mp-link mp-setup' + (cur ? ' current' : '') + '" href="' + R.setup + '"' + (cur ? ' aria-current="page"' : '') + '>' + ic('setup') +
      '<span><b>' + t('nav.setup') + '</b><small>' + t('nav.setupSub', { done: setupInfo.done, total: setupInfo.total }) + '</small></span></a>';
  }
  function langOpt(val, label) {
    var on = val === LANG;
    return '<button type="button" class="mp-opt" data-lang="' + val + '" role="menuitemradio" aria-checked="' + on + '">' + (on ? ic('check', 'sm') : '<span style="width:16px"></span>') + label + '</button>';
  }
  function fullMenu(active) {
    return '' +
      '<div class="mp-col mp-main"><div class="mp-h">' + t('nav.main') + '</div>' + PRIMARY.map(function (m) { return menuLink(m, primaryOf(active)); }).join('') +
        '<div class="setup-slot">' + setupLink(active) + '</div></div>' +
      '<div class="mp-col"><div class="mp-h">' + t('nav.marketing') + '</div>' + MARKETING.map(function (m) { return menuLink(m, active, true); }).join('') + '</div>' +
      '<div class="mp-col"><div class="mp-h">' + t('nav.tools') + '</div>' +
        '<a class="mp-link" href="' + R.qrtools + '">' + ic('qr') + '<span><b>' + t('nav.qrtools') + '</b><small>' + t('nav.qrSub') + '</small></span></a>' +
        '<a class="mp-link" href="' + R.print + '">' + ic('printer') + '<span><b>' + t('nav.print') + '</b><small>' + t('nav.printSub') + '</small></span></a>' +
        '<a class="mp-link" href="' + R.academy + '">' + ic('book') + '<span><b>' + t('nav.academy') + '</b><small>' + t('nav.academySub') + '</small></span></a>' +
      '</div>' +
      '<div class="mp-col"><div class="mp-h">' + t('nav.account') + '</div>' +
        '<a class="mp-link" href="' + R.settings + '">' + ic('settings') + '<span><b>' + t('nav.settings') + '</b></span></a>' +
        '<a class="mp-link" href="' + R.billing + '">' + ic('billing') + '<span><b>' + t('nav.billing') + '</b></span></a>' +
        '<div class="mp-sub">' + ic('lang', 'sm') + t('nav.language') + '</div><div class="mp-seg" role="group" aria-label="' + t('nav.language') + '">' + langOpt('de', 'Deutsch') + langOpt('en', 'English') + '</div>' +
        '<a class="mp-link" href="' + R.support + '" style="margin-top:8px">' + ic('mail') + '<span><b>' + t('nav.support') + '</b><small>support@qraivy.com</small></span></a>' +
      '</div>';
  }

  function accountMenu() {
    function radio(val, label) {
      var on = val === LANG;
      return '<button type="button" class="menu-item' + (on ? ' current' : '') + '" data-lang="' + val + '" role="menuitemradio" aria-checked="' + on + '"><span class="menu-check">' + (on ? ic('check', 'sm') : '') + '</span>' + label + '</button>';
    }
    return '<div class="menu-head"><b id="acct-name"></b><small id="acct-email"></small><span class="plan-pill" id="acct-plan"></span></div>' +
      '<div class="menu-sep"></div>' +
      '<a class="menu-item" role="menuitem" href="' + R.settings + '">' + ic('settings', 'sm') + t('nav.settings') + '</a>' +
      '<a class="menu-item" role="menuitem" href="' + R.billing + '">' + ic('billing', 'sm') + t('nav.billing') + '</a>' +
      '<div class="menu-sep"></div><div class="menu-label">' + t('nav.language') + '</div>' + radio('de', 'Deutsch') + radio('en', 'English') +
      '<div class="menu-sep"></div><button type="button" class="menu-item danger" role="menuitem" id="acct-signout">' + ic('logout', 'sm') + t('nav.signout') + '</button>';
  }

  /* AV2-3: return link of a module page, e.g. Marketing › Offers. Filled into every [data-av2-crumb]
     element of the page, only for a Marketing module (Offers, Loyalty, …); hub pages have none. */
  function fillCrumb(active) {
    var parent = primaryOf(active);
    if (parent !== 'marketing' || active === 'marketing') return;
    document.querySelectorAll('[data-av2-crumb]').forEach(function (el) {
      el.classList.add('av2-crumb');
      el.setAttribute('aria-label', t('nav.crumb'));
      el.innerHTML = '<a href="' + R.marketing + '">' + ic('back', 'sm') + t('nav.marketing') + '</a>' +
        '<span aria-hidden="true">›</span><span aria-current="page">' + t('nav.' + active) + '</span>';
    });
  }

  function render(active) {
    document.title = (active === 'setup' ? t('nav.setup') : t('nav.' + (MKT_KEYS.indexOf(active) !== -1 ? active : primaryOf(active)))) + ' · QRAIVY';
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { fillCrumb(active); });
    else fillCrumb(active);
    var gn = document.createElement('header');
    gn.className = 'gn';
    gn.innerHTML =
      '<button type="button" class="gn-icon gn-menu-btn" id="gn-drawer-btn" aria-label="' + t('nav.openMenu') + '" aria-controls="drawer" aria-expanded="false">' + ic('menu', 'lg') + '</button>' +
      '<a class="gn-logo" href="' + R.home + '" aria-label="QRAIVY"><img src="/admin-v2/qraivy-logo.svg" alt=""></a>' +
      '<nav class="gn-bar" aria-label="' + t('nav.label') + '">' + PRIMARY.map(function (m) {
        var cur = m.key === primaryOf(active);
        return '<a class="gn-item" href="' + m.href + '"' + (cur ? ' aria-current="page"' : '') + '>' + ic(m.icon) + '<span>' + t('nav.' + m.key) + '</span></a>';
      }).join('') +
        '<span class="gn-divider" aria-hidden="true"></span>' +
        '<button type="button" class="gn-item" id="gn-menu" aria-expanded="false" aria-controls="mp">' + ic('grid') + '<span>' + t('nav.menu') + '</span></button>' +
      '</nav>' +
      '<div class="gn-right"><a class="gn-icon gn-help" href="' + R.academy + '" aria-label="' + t('nav.help') + '" title="' + t('nav.help') + '">' + ic('help', 'lg') + '</a>' +
        '<button type="button" class="gn-acct" id="gn-acct" aria-label="' + t('nav.account') + '" aria-haspopup="menu" aria-expanded="false" aria-controls="m-acct"><span id="acct-initial">·</span></button></div>';
    document.body.insertBefore(gn, document.body.firstChild);
    // AV2-2.1 decision 4: small acceptance-preview notice (admin-preview host or ?av2acceptance=1).
    var D = window.QraivyAdminV2Data;
    if (D && D.isAcceptancePreview()) {
      var acc = document.createElement('div');
      acc.className = 'acc-banner'; acc.id = 'acc-banner'; acc.setAttribute('role', 'status');
      acc.innerHTML = '<span class="acc-dot" aria-hidden="true"></span>' + t('acc.banner');
      gn.insertAdjacentElement('afterend', acc);
    }

    var extra = document.createElement('div');
    extra.innerHTML =
      '<div class="menu" id="m-acct" role="menu" aria-label="' + t('nav.account') + '">' + accountMenu() + '</div>' +
      '<div class="mp-scrim" id="mp-scrim"></div>' +
      '<div class="mp" id="mp" role="dialog" aria-modal="true" aria-label="' + t('nav.menu') + '"><div class="mp-inner">' + fullMenu(active) + '</div></div>' +
      '<div class="drawer-scrim" id="dr-scrim"></div>' +
      '<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="' + t('nav.menu') + '">' +
        '<div class="dr-top"><img src="/admin-v2/qraivy-logo.svg" alt="QRAIVY"><button type="button" class="gn-icon" id="dr-close" aria-label="' + t('nav.closeMenu') + '">' + ic('x', 'lg') + '</button></div>' +
        fullMenu(active) + '</div>';
    document.body.appendChild(extra);

    var bb = document.createElement('nav');
    bb.className = 'bb'; bb.setAttribute('aria-label', t('nav.label'));
    var items = PRIMARY.slice(0, 4);
    var inBar = items.some(function (m) { return m.key === primaryOf(active); });
    bb.innerHTML = items.map(function (m) {
      var cur = m.key === primaryOf(active);
      return '<a href="' + m.href + '"' + (cur ? ' aria-current="page"' : '') + '>' + ic(m.icon, 'lg') + '<span>' + t('nav.' + m.key) + '</span></a>';
    }).join('') + '<button type="button" id="bb-more" aria-controls="drawer" aria-expanded="false"' + (!inBar ? ' aria-current="page"' : '') + '>' + ic('menu', 'lg') + '<span>' + t('nav.more') + '</span></button>';
    document.body.appendChild(bb);

    var lastFocus = null;
    function byId(id) { return document.getElementById(id); }
    function closeAll(restore) {
      byId('m-acct').classList.remove('open'); byId('gn-acct').setAttribute('aria-expanded', 'false');
      ['mp', 'mp-scrim', 'drawer', 'dr-scrim'].forEach(function (id) { byId(id).classList.remove('open'); });
      ['gn-menu', 'gn-drawer-btn', 'bb-more'].forEach(function (id) { byId(id).setAttribute('aria-expanded', 'false'); });
      if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function openPanel() { lastFocus = byId('gn-menu'); closeAll(); byId('mp').classList.add('open'); byId('mp-scrim').classList.add('open'); byId('gn-menu').setAttribute('aria-expanded', 'true'); var f = byId('mp').querySelector('a,button'); if (f) f.focus(); }
    function openDrawer(src) { lastFocus = src; closeAll(); byId('drawer').classList.add('open'); byId('dr-scrim').classList.add('open'); src.setAttribute('aria-expanded', 'true'); byId('dr-close').focus(); }
    function openAcct() {
      lastFocus = byId('gn-acct'); closeAll();
      var m = byId('m-acct'), r = byId('gn-acct').getBoundingClientRect();
      m.style.top = (r.bottom + 8) + 'px'; m.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
      m.classList.add('open'); byId('gn-acct').setAttribute('aria-expanded', 'true');
      var f = m.querySelector('.menu-item'); if (f) f.focus();
    }
    byId('gn-menu').addEventListener('click', function (e) { e.stopPropagation(); byId('mp').classList.contains('open') ? closeAll(true) : openPanel(); });
    byId('gn-acct').addEventListener('click', function (e) { e.stopPropagation(); byId('m-acct').classList.contains('open') ? closeAll(true) : openAcct(); });
    byId('gn-drawer-btn').addEventListener('click', function () { openDrawer(byId('gn-drawer-btn')); });
    byId('bb-more').addEventListener('click', function () { openDrawer(byId('bb-more')); });
    ['mp-scrim', 'dr-scrim'].forEach(function (id) { byId(id).addEventListener('click', function () { closeAll(true); }); });
    byId('dr-close').addEventListener('click', function () { closeAll(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(true); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#m-acct') && !e.target.closest('#gn-acct')) { byId('m-acct').classList.remove('open'); byId('gn-acct').setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lang]'); if (!b) return;
      var l = b.getAttribute('data-lang'); if (l === LANG) return;
      if (typeof window.setQraivyLang === 'function') window.setQraivyLang(l); else localStorage.setItem('qraivy_lang', l);
      window.location.reload();
    });
    byId('acct-signout').addEventListener('click', function () {
      var go = function () { window.location.href = R.login; };
      try { window.Clerk.signOut().then(go, go); } catch (_) { go(); }
    });
  }

  /* Called by pages once they know the setup progress: adds / updates the Menu entry. */
  function setSetupProgress(info) {
    setupInfo = info;
    var active = document.body.getAttribute('data-active');
    document.querySelectorAll('.setup-slot').forEach(function (s) { s.innerHTML = setupLink(active); });
  }

  /* Session: resolves once Clerk has a user (auth-guard.js redirects otherwise). */
  var ready = new Promise(function (resolve) {
    function go() {
      if (!window.Clerk) return; // auth-guard.js redirects to login
      window.Clerk.load().then(function () {
        var u = window.Clerk.user; if (!u) return; // auth-guard.js redirects to login
        var email = (u.primaryEmailAddress && u.primaryEmailAddress.emailAddress) || (u.emailAddresses && u.emailAddresses[0] && u.emailAddresses[0].emailAddress) || '';
        var name = u.firstName || u.fullName || email;
        var ini = document.getElementById('acct-initial'); if (ini) ini.textContent = (name || '?').charAt(0).toUpperCase();
        var n = document.getElementById('acct-name'); if (n) n.textContent = [u.firstName, u.lastName].filter(Boolean).join(' ') || email;
        var m = document.getElementById('acct-email'); if (m) m.textContent = email;
        resolve({ user: u, userId: u.id, firstName: u.firstName || '', token: function () { return window.Clerk.session.getToken(); } });
      }).catch(function () { /* auth-guard.js handles the redirect */ });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  });

  function setPlan(planInfo) {
    var el = document.getElementById('acct-plan');
    if (el && planInfo && (planInfo.basePlan || planInfo.plan)) el.textContent = String(planInfo.basePlan || planInfo.plan);
  }

  function fmt(n) { return Number(n || 0).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-GB'); }
  function fmtDate(d) { try { return new Date(d).toLocaleDateString(LANG === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (_) { return ''; } }

  window.QraivyAdminV2 = {
    lang: LANG, t: t, ic: ic, esc: esc, fmt: fmt, fmtDate: fmtDate, routes: R, pushUrl: pushUrl, pageUrl: pageUrl, previewUrl: previewUrl,
    render: render, ready: ready, setPlan: setPlan, setSetupProgress: setSetupProgress
  };
})();
