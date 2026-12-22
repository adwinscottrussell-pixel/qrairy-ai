/* QRAIVY Admin V2 — data layer (AV2-2, AV2-2.1).
 *
 * Reads only existing, authenticated, owner-scoped production endpoints and never writes.
 * Every request goes through guardedFetch(): GET only, and only to the read-only allowlist below
 * (AV2-2.1, owner-approved for the acceptance preview). Anything else is refused in the browser
 * before it is sent. Pure functions are exported for node tests (backend/tests/adminV2Shell.test.js).
 *
 * Setup state per feature (AV2-1C "real completion only"; AV2-2.1 decision 6):
 *   true  = a real saved record proves it is configured (the only value that counts)
 *   false = the data was read and no such record exists
 *   null  = cannot be determined (no reliable source, or the request failed); never counted,
 *           never shown as a failure
 *
 * Sources (all owner-scoped on the server):
 *   page      GET /dashboard                    at least one LandingPage owned by the user (source:'lp')
 *   loyalty   GET /lp/stamp/settings/:slug      at least one owned page with StampSettings.enabled === true.
 *             Read-only and owner-only (Security fix S1). Replaces GET /loyalty/programs, which creates a
 *             StampToken as a side effect (LOYALTY-READ-01, not fixed here).
 *   offers    GET /deals                        at least one deal with status 'published'
 *   wallet    GET /api/lp/:slug                 TEMPORARY RULE (AV2-2.1 decision 5): a saved Wallet banner
 *             (sections.walletHero.url) on an owned page = configured. No banner = null ("not tracked
 *             yet"), never false: the Wallet editor's main save only writes fields every page already
 *             has, so a missing banner does not prove Wallet is not configured. To be replaced when
 *             Wallet Studio is properly integrated.
 *   push      GET /lp/push/:slug/history        at least one PushCampaign sent on an owned page
 *   campaigns: unresolved. Campaigns are sent through the same POST /lp/push/:slug and stored as the
 *             same PushCampaign rows as Push, so a campaign cannot be told apart. Always null.
 *
 * AV2-4C-SETUP-01 (owner-approved 2026-12-22): Setup tells three cases apart instead of showing
 * "no pages" for all of them (production GET /dashboard answers 200 { dashboard: [] } without planInfo
 * when it cannot verify the sign-in):
 *   'unverified'  the server did not confirm the sign-in (no planInfo object, or HTTP 401/403)
 *   'unavailable' the request failed or the answer was unusable
 *   'empty' / 'pages'  sign-in confirmed; the account has no pages / has pages
 * On admin-preview only, one more read: GET /deals/pages on the isolated preview server, to show which
 * account the preview's test data belongs to. Shown separately, never counted, never mixed with these
 * production data.
 */
(function (root) {
  var FEATURES = ['page', 'loyalty', 'offers', 'wallet', 'push', 'campaigns'];
  var UNRESOLVED = { campaigns: true };
  // Features whose null means "not tracked yet" (shown so, never as "unavailable" or "not set up").
  // Wallet: no saved banner does not prove anything (temporary rule, see above).
  var NULL_IS_UNTRACKED = { wallet: true, campaigns: true };
  var PAGE_CAP = 20;          // per-page reads (stamp settings, page record, push history)
  var PUSH_PAGE_CAP = PAGE_CAP;

  // ---------- read-only request guard (AV2-2.1) ----------
  // base: 'api' = QRAIVY_API_BASE, 'push' = QRAIVY_PUSH_BASE. Path patterns are anchored.
  var SLUG = '[^/?#]+';
  var ALLOWLIST = [
    { base: 'api', path: '/dashboard', re: /^\/dashboard$/ },
    { base: 'api', path: '/deals', re: /^\/deals$/ },
    { base: 'api', path: '/lp/stamp/settings/:slug', re: new RegExp('^/lp/stamp/settings/' + SLUG + '$') },
    { base: 'api', path: '/api/lp/:slug', re: new RegExp('^/api/lp/' + SLUG + '$') },
    { base: 'push', path: '/lp/push/:slug/history', re: new RegExp('^/lp/push/' + SLUG + '/history$') },
    // AV2-4C-SETUP-01: the preview server's own page list (admin-preview only; previewBase() is empty elsewhere)
    { base: 'preview', path: '/deals/pages', re: /^\/deals\/pages$/ }
  ];

  function apiBase() { return root.QRAIVY_API_BASE || 'https://api.qraivy.com'; }
  function pushBase() { return root.QRAIVY_PUSH_BASE || 'https://www.qraivy.com'; }
  // The isolated preview server (own database, never production). Only the acceptance preview host reads it.
  var PREVIEW_API = 'https://qraivy-deals-api-deals-preview.up.railway.app';
  var PREVIEW_DATA_HOSTS = ['admin-preview.qraivy.com'];
  function previewBase(loc) {
    loc = loc || root.location;
    return loc && PREVIEW_DATA_HOSTS.indexOf(loc.hostname) !== -1 ? PREVIEW_API : '';
  }

  // Returns null when allowed, otherwise the reason it is refused.
  function checkRequest(method, url, bases) {
    bases = bases || { api: apiBase(), push: pushBase(), preview: previewBase() };
    var m = String(method || 'GET').toUpperCase();
    if (m !== 'GET') return 'method ' + m + ' is not allowed';
    var u;
    try { u = new URL(url); } catch (_) { return 'invalid url'; }
    if (u.search || u.hash) return 'query strings are not allowed';
    for (var i = 0; i < ALLOWLIST.length; i++) {
      var e = ALLOWLIST[i], b;
      if (!bases[e.base]) continue;
      try { b = new URL(bases[e.base]); } catch (_) { continue; }
      if (u.origin === b.origin && e.re.test(u.pathname)) return null;
    }
    return 'endpoint not on the Admin V2 read-only allowlist';
  }

  function guardedFetch(url, opts) {
    opts = opts || {};
    var reason = checkRequest(opts.method || 'GET', url);
    if (reason) {
      (root.__ADMIN_V2_BLOCKED = root.__ADMIN_V2_BLOCKED || []).push({ method: opts.method || 'GET', url: url, reason: reason });
      return Promise.reject(new Error('Admin V2 read-only guard: ' + reason));
    }
    return root.fetch(url, { method: 'GET', headers: opts.headers || {} });
  }

  // ---------- pure derivations ----------
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
  function cardsOf(dash) { return dash && Array.isArray(dash.dashboard) ? dash.dashboard : []; }

  // Same derivations production uses: dashboard.html setKPI('kpi-scans' / 'kpi-visits'),
  // dashboard.html custKpiTotal (customerSummary.totalCustomers).
  function computeKpis(dash) {
    if (!dash) return null;
    var cards = cardsOf(dash);
    var cs = dash.customerSummary;
    return {
      customers: cs && typeof cs.totalCustomers === 'number' ? cs.totalCustomers : null,
      pageViews: cards.filter(function (c) { return c.source === 'lp'; }).reduce(function (s, c) { return s + num(c.totalVisits); }, 0),
      qrScans: cards.filter(function (c) { return c.source === 'qr'; }).reduce(function (s, c) { return s + num(c.totalScans); }, 0)
    };
  }

  function pagesOf(dash) {
    return cardsOf(dash).filter(function (c) { return c.source === 'lp' && c.slug; })
      .slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  }

  function anyPushSent(pushHistory) {
    if (!pushHistory) return null;
    var slugs = Object.keys(pushHistory.bySlug || {});
    var sent = slugs.some(function (s) { var h = pushHistory.bySlug[s]; return Array.isArray(h) && h.length > 0; });
    if (sent) return true;
    if (pushHistory.failed || pushHistory.truncated) return null;
    return false;
  }

  // stamps: { bySlug: { slug: settings|null }, failed, truncated } from GET /lp/stamp/settings/:slug
  function loyaltyEnabledCount(stamps) {
    if (!stamps) return null;
    return Object.keys(stamps.bySlug || {}).filter(function (s) { var x = stamps.bySlug[s]; return !!(x && x.enabled === true); }).length;
  }
  function anyLoyaltyEnabled(stamps) {
    var n = loyaltyEnabledCount(stamps);
    if (n === null) return null;
    if (n > 0) return true;
    if (stamps.failed || stamps.truncated) return null;
    return false;
  }

  function sectionsOf(page) {
    if (!page) return {};
    var s = page.sections;
    if (typeof s === 'string') { try { s = JSON.parse(s); } catch (_) { s = {}; } }
    return s && typeof s === 'object' ? s : {};
  }
  function hasWalletBanner(page) {
    var w = sectionsOf(page).walletHero;
    return !!(w && typeof w.url === 'string' && w.url.trim() !== '');
  }
  // pageRecords: { bySlug: { slug: page|null }, failed, truncated } from GET /api/lp/:slug.
  // TEMPORARY RULE: banner present -> true; otherwise null (never false).
  function walletConfigured(pageRecords) {
    if (!pageRecords) return null;
    var any = Object.keys(pageRecords.bySlug || {}).some(function (s) { return hasWalletBanner(pageRecords.bySlug[s]); });
    return any ? true : null;
  }

  function deriveSetup(src) {
    src = src || {};
    var state = { page: null, loyalty: null, offers: null, wallet: null, push: null, campaigns: null };
    if (src.dashboard) state.page = pagesOf(src.dashboard).length > 0;
    state.loyalty = anyLoyaltyEnabled(src.stamps);
    if (Array.isArray(src.deals)) state.offers = src.deals.some(function (d) { return d && d.status === 'published'; });
    state.wallet = walletConfigured(src.pageRecords);
    state.push = anyPushSent(src.pushHistory);
    // campaigns stays null on purpose (UNRESOLVED)
    return state;
  }

  function progress(state) {
    var done = FEATURES.filter(function (k) { return state && state[k] === true; }).length;
    return { done: done, total: FEATURES.length, complete: done === FEATURES.length };
  }

  // Features that became complete since the last stored snapshot (false/absent -> true).
  function newlyCompleted(prev, cur) {
    if (!prev || !cur) return [];
    return FEATURES.filter(function (k) { return cur[k] === true && prev[k] !== true; });
  }

  // ---------- browser loaders (allowlisted GETs only) ----------
  function getJson(url, token) {
    return guardedFetch(url, { headers: { Authorization: 'Bearer ' + token } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function loadDashboard(token) { return getJson(apiBase() + '/dashboard', token).catch(function () { return null; }); }
  // AV2-4C-SETUP-01: which of the three cases a production /dashboard answer is (pure).
  function dashboardState(dash) {
    if (!dash || typeof dash !== 'object' || !Array.isArray(dash.dashboard)) return 'unavailable';
    if (!dash.planInfo || typeof dash.planInfo !== 'object') return 'unverified';
    return pagesOf(dash).length ? 'pages' : 'empty';
  }
  // Like loadDashboard, but keeps why it failed: { state, dash }.
  function loadDashboardResult(token) {
    return guardedFetch(apiBase() + '/dashboard', { headers: { Authorization: 'Bearer ' + token } }).then(function (r) {
      if (r.status === 401 || r.status === 403) return { state: 'unverified', dash: null };
      if (!r.ok) return { state: 'unavailable', dash: null };
      return r.json().then(function (d) { return { state: dashboardState(d), dash: d }; }, function () { return { state: 'unavailable', dash: null }; });
    }, function () { return { state: 'unavailable', dash: null }; });
  }
  // The preview server's answer for the signed-in account (pure): 'pages' | 'empty' | 'unverified' | 'not-enabled' | 'unavailable'.
  function previewPagesState(status, body) {
    if (status === 401) return 'unverified';
    if (status === 403) return body && body.code === 'staging_account' ? 'not-enabled' : 'unavailable';
    if (status !== 200 || !body || !Array.isArray(body.pages)) return 'unavailable';
    return body.pages.length ? 'pages' : 'empty';
  }
  // GET /deals/pages on the preview server (admin-preview only). Keeps names only: { state, pages: [{ slug, name }] }.
  function loadPreviewPages(token) {
    var base = previewBase();
    if (!base) return Promise.resolve({ state: 'off', pages: [] });
    return guardedFetch(base + '/deals/pages', { headers: { Authorization: 'Bearer ' + token } }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (b) {
        var st = previewPagesState(r.status, b);
        var pages = st === 'pages' ? b.pages.map(function (p) { return { slug: String(p.slug || ''), name: String(p.businessName || p.slug || '') }; }) : [];
        return { state: st, pages: pages };
      });
    }, function () { return { state: 'unavailable', pages: [] }; });
  }

  function loadDeals(token) { return getJson(apiBase() + '/deals', token).then(function (d) { return d && Array.isArray(d.deals) ? d.deals : null; }).catch(function () { return null; }); }

  // One GET per owned page (capped); pick(json) extracts what is kept per slug.
  function perPage(token, pages, urlOf, pick) {
    var list = (pages || []).slice(0, PAGE_CAP);
    var out = { bySlug: {}, failed: false, truncated: (pages || []).length > PAGE_CAP };
    return Promise.all(list.map(function (p) {
      return getJson(urlOf(p.slug), token)
        .then(function (d) { out.bySlug[p.slug] = pick(d); })
        .catch(function () { out.failed = true; });
    })).then(function () { return out; });
  }
  function enc(s) { return encodeURIComponent(s); }

  function loadPushHistory(token, pages) {
    return perPage(token, pages, function (s) { return pushBase() + '/lp/push/' + enc(s) + '/history'; },
      function (d) { return d && Array.isArray(d.campaigns) ? d.campaigns : []; });
  }
  function loadStampSettings(token, pages) {
    return perPage(token, pages, function (s) { return apiBase() + '/lp/stamp/settings/' + enc(s); },
      function (d) { return d && d.settings ? { enabled: d.settings.enabled === true } : null; });
  }
  // Keeps only the wallet banner flag; the rest of the page record is discarded.
  function loadPageRecords(token, pages) {
    return perPage(token, pages, function (s) { return apiBase() + '/api/lp/' + enc(s); },
      function (d) { return d ? { sections: { walletHero: hasWalletBanner(d) ? { url: sectionsOf(d).walletHero.url } : undefined } } : null; });
  }

  // Everything the setup state and the Marketing hub need; dashboard may be passed in when loaded.
  function loadSetupSources(token, dashboard) {
    var dashP = dashboard !== undefined ? Promise.resolve(dashboard) : loadDashboard(token);
    return dashP.then(function (dash) {
      var pages = dash ? pagesOf(dash) : [];
      var none = Promise.resolve(null);
      return Promise.all([
        loadDeals(token),
        pages.length ? loadStampSettings(token, pages) : none,
        pages.length ? loadPageRecords(token, pages) : none,
        pages.length ? loadPushHistory(token, pages) : none
      ]).then(function (r) { return { dashboard: dash, deals: r[0], stamps: r[1], pageRecords: r[2], pushHistory: r[3] }; });
    });
  }

  // Acceptance preview (AV2-2.1): banner only; the guard above is always active.
  var ACCEPTANCE_HOSTS = ['admin-preview.qraivy.com'];
  function isAcceptancePreview(loc) {
    loc = loc || root.location;
    if (!loc) return false;
    if (ACCEPTANCE_HOSTS.indexOf(loc.hostname) !== -1) return true;
    return /(?:^|[?&])av2acceptance=1(?:&|$)/.test(loc.search || '');
  }

  var api = {
    FEATURES: FEATURES, UNRESOLVED: UNRESOLVED, NULL_IS_UNTRACKED: NULL_IS_UNTRACKED, PAGE_CAP: PAGE_CAP, PUSH_PAGE_CAP: PUSH_PAGE_CAP,
    ALLOWLIST: ALLOWLIST, ACCEPTANCE_HOSTS: ACCEPTANCE_HOSTS, PREVIEW_API: PREVIEW_API, PREVIEW_DATA_HOSTS: PREVIEW_DATA_HOSTS, previewBase: previewBase,
    dashboardState: dashboardState, loadDashboardResult: loadDashboardResult, previewPagesState: previewPagesState, loadPreviewPages: loadPreviewPages,
    checkRequest: checkRequest, guardedFetch: guardedFetch, isAcceptancePreview: isAcceptancePreview,
    computeKpis: computeKpis, pagesOf: pagesOf, deriveSetup: deriveSetup, progress: progress, newlyCompleted: newlyCompleted,
    loyaltyEnabledCount: loyaltyEnabledCount, hasWalletBanner: hasWalletBanner, walletConfigured: walletConfigured,
    loadDashboard: loadDashboard, loadDeals: loadDeals, loadPushHistory: loadPushHistory, loadStampSettings: loadStampSettings,
    loadPageRecords: loadPageRecords, loadSetupSources: loadSetupSources
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QraivyAdminV2Data = api;
})(typeof window !== 'undefined' ? window : globalThis);
