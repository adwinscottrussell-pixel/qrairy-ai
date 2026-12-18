/* QRAIVY Admin V2 — guided setup choices (AV2-1C).
 * Success banner:
 *   - "Step 1 complete" the first time a customer with a real first page arrives here
 *     (or with ?from=first-page, the documented Studio hand-off — never trusted alone: the page must exist);
 *   - "<Feature> is ready" when a feature turned complete since this browser last saw the setup state.
 * Then "What would you like to add next?" with the five cards; any order; completed cards stay, marked Ready. */
(function () {
  var A = window.QraivyAdminV2, D = window.QraivyAdminV2Data, G = window.QraivyGuided, R = A.routes;
  var P = window.ADMIN_V2_PAGE_T;
  function add(l, o) { P[l] = P[l] || {}; Object.keys(o).forEach(function (k) { P[l][k] = o[k]; }); }
  add('de', {
    s1ey: 'Schritt 1 abgeschlossen', s1h: 'Ihre erste QRAIVY-Seite ist bereit.', viewPage: 'Seite ansehen',
    readyEy: 'Eingerichtet', 'ready.loyalty': 'Ihr Treueprogramm ist bereit.', 'ready.offers': 'Ihr Angebot ist bereit.', 'ready.push': 'Ihre erste Push-Nachricht ist gesendet.', 'ready.wallet': 'Ihre Wallet-Karte ist eingerichtet.',
    qh: 'Was möchten Sie als Nächstes hinzufügen?', qs: 'Sie entscheiden die Reihenfolge: Wählen Sie, was für Ihr Geschäft zuerst zählt. Jedes Werkzeug finden Sie später auch im Menü.',
    head: 'Ihre QRAIVY-Einrichtung', lat: 'Später weitermachen? Ihr Fortschritt bleibt erhalten; auf der Startseite können Sie jederzeit fortsetzen.', dash: 'Zur Startseite',
    noPage: 'Die Einrichtung beginnt nach Ihrer ersten Seite.', noPageP: 'Erstellen Sie zuerst Ihre erste QRAIVY-Seite. Danach können Sie hier Treueprogramm, Angebote, Wallet, Push und Kampagnen hinzufügen.', noPageA: 'Erste Seite erstellen',
    loading: 'Wird geladen …', loadErr: 'Die Daten konnten gerade nicht geladen werden. Bitte laden Sie die Seite neu.'
  });
  add('en', {
    s1ey: 'Step 1 complete', s1h: 'Your first QRAIVY page is ready.', viewPage: 'View page',
    readyEy: 'Set up', 'ready.loyalty': 'Loyalty is ready.', 'ready.offers': 'Your offer is ready.', 'ready.push': 'Your first push notification has been sent.', 'ready.wallet': 'Your Wallet card is set up.',
    qh: 'What would you like to add next?', qs: 'You choose the order: pick what matters most to your business. You can also find every tool in the Menu later.',
    head: 'Your QRAIVY setup', lat: 'Continue later? Your progress is kept; you can resume from Home at any time.', dash: 'Go to Home',
    noPage: 'Setup starts after your first page.', noPageP: 'Create your first QRAIVY page first. Afterwards you can add Loyalty, Offers, Wallet, Push and Campaigns here.', noPageA: 'Create first page',
    loading: 'Loading …', loadErr: 'Your data could not be loaded right now. Please reload the page.'
  });

  A.render('setup');
  var main = document.getElementById('main');
  var t = A.t, ic = A.ic, esc = A.esc;
  main.innerHTML = '<p class="state-msg">' + t('loading') + '</p>';

  function banner(state, prev, pages, fromHandoff) {
    var fresh = D.newlyCompleted(prev, state).filter(function (k) { return k !== 'page'; });
    if (fresh.length && t('ready.' + fresh[0]) !== 'ready.' + fresh[0]) {
      return '<section class="success small" role="status"><span class="big">' + ic('check') + '</span><div class="grow"><div class="eyebrow">' + t('readyEy') + ' · ' + t('g.' + fresh[0]) + '</div><h1>' + t('ready.' + fresh[0]) + '</h1></div></section>';
    }
    var firstTime = !prev || prev.page !== true;
    if (state.page === true && (firstTime || fromHandoff)) {
      var p = pages[0];
      return '<section class="success" role="status"><span class="big">' + ic('check') + '</span><div class="grow"><div class="eyebrow">' + t('s1ey') + '</div><h1>' + t('s1h') + '</h1>' +
        (p ? '<p>' + esc(p.businessName || p.slug) + '</p>' : '') + '</div>' +
        (p ? '<a class="btn btn-secondary" href="' + A.previewUrl(p.slug) + '">' + ic('eye', 'sm') + t('viewPage') + '</a>' : '') + '</section>';
    }
    return '<div class="setup-head"><h1>' + t('head') + '</h1></div>';
  }

  A.ready.then(function (s) {
    s.token().then(function (tok) {
      D.loadDashboard(tok).then(function (dash) {
        if (!dash) { main.innerHTML = '<p class="state-msg err" role="alert">' + t('loadErr') + '</p>'; return; }
        A.setPlan(dash.planInfo);
        var pages = D.pagesOf(dash);
        if (!pages.length) {
          main.innerHTML = '<section class="card fcard" style="min-height:0"><h3>' + t('noPage') + '</h3><p>' + t('noPageP') + '</p>' +
            '<a class="btn btn-primary" href="' + R.createPage + '">' + ic('plus', 'sm') + t('noPageA') + '</a></section>';
          return;
        }
        D.loadSetupSources(tok, dash).then(function (src) {
          var state = D.deriveSetup(src);
          var prev = G.snapshot(s.userId);
          var p = D.progress(state);
          A.setSetupProgress({ done: p.done, total: p.total, complete: p.complete, started: true });
          var fromHandoff = new URLSearchParams(location.search).get('from') === 'first-page';
          main.innerHTML = banner(state, prev, pages, fromHandoff) +
            '<div class="steps" aria-label="' + t('g.progress') + '"><span class="lbl">' + t('g.progress') + '</span>' + G.chips(state) + '</div>' +
            '<h2 class="q-h">' + t('qh') + '</h2><p class="q-sub">' + t('qs') + '</p>' +
            '<div class="fgrid">' + G.CARDS.map(function (c) { return G.card(c, state); }).join('') + '</div>' +
            '<div class="later"><span>' + t('lat') + '</span><a class="btn btn-ghost btn-sm" href="' + R.home + '">' + t('dash') + '</a></div>';
          // Keep the last known value when a source was unavailable, so a failed request never re-announces a feature.
          var merged = {};
          D.FEATURES.forEach(function (k) { merged[k] = state[k] === null && prev ? (prev[k] === undefined ? null : prev[k]) : state[k]; });
          G.saveSnapshot(s.userId, merged);
        });
      });
    });
  });
})();
