/* QRAIVY Admin V2 — data layer (AV2-2).
 *
 * Reads only existing, authenticated production endpoints; never writes.
 * Pure derivation functions are exported for node tests (backend/tests/adminV2Shell.test.js).
 *
 * Setup state per feature (AV2-1C, owner decision 15 "real completion only"):
 *   true  = a real saved record proves it is configured
 *   false = the data was read and no such record exists
 *   null  = cannot be determined (no reliable source, or the request failed) — never shown as complete
 *
 * Sources:
 *   page      GET /dashboard          at least one LandingPage owned by the user (source:'lp')
 *   loyalty   GET /loyalty/programs   at least one program with loyaltyEnabled (StampSettings.enabled)
 *   offers    GET /deals              at least one deal with status 'published'
 *   push      GET /lp/push/:slug/history  at least one PushCampaign sent on an owned page
 *   wallet    — unresolved: no owner-scoped record says "wallet configured" (see AV2-2 report)
 *   campaigns — unresolved: campaigns are sent through the same POST /lp/push/:slug and stored as the
 *               same PushCampaign rows as Push, so a campaign cannot be told apart (see AV2-2 report)
 */
(function (root) {
  var FEATURES = ['page', 'loyalty', 'offers', 'wallet', 'push', 'campaigns'];
  var UNRESOLVED = { wallet: true, campaigns: true };
  var PUSH_PAGE_CAP = 20;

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

  function deriveSetup(src) {
    src = src || {};
    var state = { page: null, loyalty: null, offers: null, wallet: null, push: null, campaigns: null };
    if (src.dashboard) state.page = pagesOf(src.dashboard).length > 0;
    if (Array.isArray(src.programs)) state.loyalty = src.programs.some(function (p) { return p && p.loyaltyEnabled === true; });
    if (Array.isArray(src.deals)) state.offers = src.deals.some(function (d) { return d && d.status === 'published'; });
    state.push = anyPushSent(src.pushHistory);
    // wallet / campaigns stay null on purpose (UNRESOLVED)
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

  // ---------- browser loaders (existing endpoints only) ----------
  function apiBase() { return root.QRAIVY_API_BASE || 'https://api.qraivy.com'; }
  function pushBase() { return root.QRAIVY_PUSH_BASE || 'https://www.qraivy.com'; }

  function getJson(url, token) {
    return root.fetch(url, { headers: { Authorization: 'Bearer ' + token } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function loadDashboard(token) { return getJson(apiBase() + '/dashboard', token).catch(function () { return null; }); }
  function loadPrograms(token) { return getJson(apiBase() + '/loyalty/programs', token).then(function (d) { return d && Array.isArray(d.programs) ? d.programs : null; }).catch(function () { return null; }); }
  function loadDeals(token) { return getJson(apiBase() + '/deals', token).then(function (d) { return d && Array.isArray(d.deals) ? d.deals : null; }).catch(function () { return null; }); }

  function loadPushHistory(token, pages) {
    var list = (pages || []).slice(0, PUSH_PAGE_CAP);
    var out = { bySlug: {}, failed: false, truncated: (pages || []).length > PUSH_PAGE_CAP };
    return Promise.all(list.map(function (p) {
      return getJson(pushBase() + '/lp/push/' + encodeURIComponent(p.slug) + '/history', token)
        .then(function (d) { out.bySlug[p.slug] = d && Array.isArray(d.campaigns) ? d.campaigns : []; })
        .catch(function () { out.failed = true; });
    })).then(function () { return out; });
  }

  // Everything the setup state needs; dashboard may be passed in when already loaded.
  function loadSetupSources(token, dashboard) {
    var dashP = dashboard !== undefined ? Promise.resolve(dashboard) : loadDashboard(token);
    return dashP.then(function (dash) {
      return Promise.all([loadPrograms(token), loadDeals(token), dash ? loadPushHistory(token, pagesOf(dash)) : Promise.resolve(null)])
        .then(function (r) { return { dashboard: dash, programs: r[0], deals: r[1], pushHistory: r[2] }; });
    });
  }

  var api = {
    FEATURES: FEATURES, UNRESOLVED: UNRESOLVED, PUSH_PAGE_CAP: PUSH_PAGE_CAP,
    computeKpis: computeKpis, pagesOf: pagesOf, deriveSetup: deriveSetup, progress: progress, newlyCompleted: newlyCompleted,
    loadDashboard: loadDashboard, loadPrograms: loadPrograms, loadDeals: loadDeals, loadPushHistory: loadPushHistory, loadSetupSources: loadSetupSources
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QraivyAdminV2Data = api;
})(typeof window !== 'undefined' ? window : globalThis);
