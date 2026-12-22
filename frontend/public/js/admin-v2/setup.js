/* QRAIVY Admin V2 — guided setup choices (AV2-1C).
 * Success banner:
 *   - "Step 1 complete" the first time a customer with a real first page arrives here
 *     (or with ?from=first-page, the documented Studio hand-off — never trusted alone: the page must exist);
 *   - "<Feature> is ready" when a feature turned complete since this browser last saw the setup state.
 * Then "What would you like to add next?" with the five cards; any order; completed cards stay, marked Ready.
 * AV2-4C-SETUP-01: sign-in not confirmed, data unavailable and a really empty account are three different
 * messages; on the preview sites an "Account and data" panel names the signed-in account and both data
 * sources (production, read only; the separate preview server), and no link starts the production onboarding. */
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
    loading: 'Wird geladen …', loadErr: 'Die Daten konnten gerade nicht geladen werden. Bitte laden Sie die Seite neu.',
    retry: 'Erneut versuchen',
    authH: 'Ihre Anmeldung konnte nicht bestätigt werden.', authP: 'Der QRAIVY-Server hat Ihre Anmeldung nicht angenommen. Deshalb können wir nicht sagen, ob es in Ihrem Konto Seiten gibt. Melden Sie sich bitte ab und wieder an.', authA: 'Abmelden und neu anmelden',
    unavH: 'Ihre Daten sind gerade nicht erreichbar.', unavP: 'Der QRAIVY-Server hat nicht geantwortet. Ihre Seiten sind davon nicht betroffen. Bitte versuchen Sie es gleich noch einmal.',
    emptyPvH: 'In diesem Konto gibt es noch keine Seiten.', emptyPvP: 'Die Abnahme-Vorschau liest Ihre echten QRAIVY-Daten nur. Damit in Ihrem echten Konto nichts entsteht, werden hier keine Seiten erstellt. Testseiten der Vorschau liegen getrennt auf dem Vorschau-Server und zählen nicht zur Einrichtung.',
    offEy: 'Abnahme-Vorschau', offH: 'Seiten erstellen ist in der Vorschau ausgeschaltet.', offP: 'Eine neue Seite würde in Ihrem echten QRAIVY-Konto angelegt. Diese Vorschau liest Ihre Daten nur.',
    accH: 'Konto und Daten', accWho: 'Angemeldet als', accProd: 'QRAIVY-Daten (nur lesend)', accPrev: 'Vorschau-Server (Testdaten, getrennt)',
    accNote: 'Testdaten der Vorschau werden nie mit Ihren echten Daten vermischt und zählen nicht zum Einrichtungsfortschritt.',
    'st.pages': 'Anmeldung bestätigt · {n} Seite(n)', 'st.empty': 'Anmeldung bestätigt · keine Seiten', 'st.unverified': 'Anmeldung nicht bestätigt', 'st.unavailable': 'Gerade nicht erreichbar',
    'st.prevPages': 'Anmeldung bestätigt · {n} Testseite(n): {names}', 'st.prevEmpty': 'Anmeldung bestätigt · keine Testseiten', 'st.not-enabled': 'Dieses Konto ist für den Vorschau-Server nicht freigeschaltet', 'st.loading': 'Wird geprüft …'
  });
  add('en', {
    s1ey: 'Step 1 complete', s1h: 'Your first QRAIVY page is ready.', viewPage: 'View page',
    readyEy: 'Set up', 'ready.loyalty': 'Loyalty is ready.', 'ready.offers': 'Your offer is ready.', 'ready.push': 'Your first push notification has been sent.', 'ready.wallet': 'Your Wallet card is set up.',
    qh: 'What would you like to add next?', qs: 'You choose the order: pick what matters most to your business. You can also find every tool in the Menu later.',
    head: 'Your QRAIVY setup', lat: 'Continue later? Your progress is kept; you can resume from Home at any time.', dash: 'Go to Home',
    noPage: 'Setup starts after your first page.', noPageP: 'Create your first QRAIVY page first. Afterwards you can add Loyalty, Offers, Wallet, Push and Campaigns here.', noPageA: 'Create first page',
    loading: 'Loading …', loadErr: 'Your data could not be loaded right now. Please reload the page.',
    retry: 'Try again',
    authH: 'Your sign-in could not be confirmed.', authP: 'The QRAIVY server did not accept your sign-in, so we cannot tell whether your account has pages. Please sign out and sign in again.', authA: 'Sign out and sign in again',
    unavH: 'Your data cannot be reached right now.', unavP: 'The QRAIVY server did not answer. Your pages are not affected. Please try again in a moment.',
    emptyPvH: 'This account has no pages yet.', emptyPvP: 'The acceptance preview only reads your real QRAIVY data. So that nothing is created in your real account, pages are not created here. The preview\'s test pages are kept separately on the preview server and do not count towards setup.',
    offEy: 'Acceptance preview', offH: 'Creating pages is switched off in the preview.', offP: 'A new page would be created in your real QRAIVY account. This preview only reads your data.',
    accH: 'Account and data', accWho: 'Signed in as', accProd: 'QRAIVY data (read only)', accPrev: 'Preview server (test data, separate)',
    accNote: 'The preview\'s test data is never mixed with your real data and does not count towards setup progress.',
    'st.pages': 'Sign-in confirmed · {n} page(s)', 'st.empty': 'Sign-in confirmed · no pages', 'st.unverified': 'Sign-in not confirmed', 'st.unavailable': 'Not reachable right now',
    'st.prevPages': 'Sign-in confirmed · {n} test page(s): {names}', 'st.prevEmpty': 'Sign-in confirmed · no test pages', 'st.not-enabled': 'This account is not enabled on the preview server', 'st.loading': 'Checking …'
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

  // AV2-4C-SETUP-01
  var PREVIEW = D.isAcceptancePreview() || location.hostname === 'deals-preview.qraivy.com';
  function emailOf(u) { return (u && ((u.primaryEmailAddress && u.primaryEmailAddress.emailAddress) || (u.emailAddresses && u.emailAddresses[0] && u.emailAddresses[0].emailAddress))) || ''; }
  function prodLine(res) {
    if (!res) return t('st.loading');
    if (res.state === 'pages') return t('st.pages', { n: D.pagesOf(res.dash).length });
    return t('st.' + res.state);
  }
  function prevLine(pv) {
    if (!pv) return t('st.loading');
    if (pv.state === 'pages') return t('st.prevPages', { n: pv.pages.length, names: pv.pages.slice(0, 5).map(function (p) { return esc(p.name); }).join(', ') + (pv.pages.length > 5 ? ' …' : '') });
    if (pv.state === 'empty') return t('st.prevEmpty');
    return t('st.' + pv.state);
  }
  function accountPanel(email, res, pv) {
    if (!PREVIEW) return '';
    var row = function (k, v, id) { return '<div class="acc-row"><dt>' + k + '</dt><dd' + (id ? ' id="' + id + '"' : '') + '>' + v + '</dd></div>'; };
    return '<section class="card acc-panel" aria-labelledby="acc-h"><h2 id="acc-h">' + t('accH') + '</h2><dl>' +
      row(t('accWho'), esc(email || '—')) + row(t('accProd'), prodLine(res), 'acc-prod') +
      (D.previewBase() ? row(t('accPrev'), prevLine(pv), 'acc-prev') : '') +
      '</dl><p class="acc-note">' + t('accNote') + '</p></section>';
  }
  function createOffNotice() {
    if (!PREVIEW || location.hash !== '#create-off') return '';
    return '<section class="card acc-off" role="status"><div class="eyebrow">' + t('offEy') + '</div><h2>' + t('offH') + '</h2><p>' + t('offP') + '</p></section>';
  }
  function stateCard(h, p, action) { return '<section class="card fcard acc-state" style="min-height:0"><h3>' + h + '</h3><p>' + p + '</p>' + (action || '') + '</section>'; }

  A.ready.then(function (s) {
    var email = emailOf(s.user), pv = null;
    s.token().then(function (tok) {
      // the preview server is read in parallel and only fills its own line in the panel
      var pvPromise = PREVIEW && D.previewBase() ? D.loadPreviewPages(tok) : Promise.resolve(null);
      pvPromise.then(function (r) { pv = r; var el = document.getElementById('acc-prev'); if (el) el.innerHTML = prevLine(pv); });
      D.loadDashboardResult(tok).then(function (res) {
        var dash = res.dash;
        var top = createOffNotice() + accountPanel(email, res, pv);
        if (res.state === 'unavailable') {
          main.innerHTML = top + stateCard(t('unavH'), t('unavP'), '<button type="button" class="btn btn-secondary" id="setup-retry">' + t('retry') + '</button>');
          document.getElementById('setup-retry').addEventListener('click', function () { location.reload(); });
          return;
        }
        if (res.state === 'unverified') {
          main.innerHTML = top + stateCard(t('authH'), t('authP'), '<button type="button" class="btn btn-primary" id="setup-reauth">' + t('authA') + '</button>');
          document.getElementById('setup-reauth').addEventListener('click', function () {
            var go = function () { location.href = R.login + '?redirect=' + encodeURIComponent('/admin-v2/setup.html'); };
            try { window.Clerk.signOut().then(go, go); } catch (_) { go(); }
          });
          return;
        }
        A.setPlan(dash.planInfo);
        var pages = D.pagesOf(dash);
        if (!pages.length) {
          // production keeps its first-page step; the preview sites never start the production onboarding
          main.innerHTML = top + (PREVIEW
            ? stateCard(t('emptyPvH'), t('emptyPvP'), '<a class="btn btn-ghost btn-sm" href="' + R.home + '">' + t('dash') + '</a>')
            : '<section class="card fcard" style="min-height:0"><h3>' + t('noPage') + '</h3><p>' + t('noPageP') + '</p>' +
              '<a class="btn btn-primary" href="' + R.createPage + '">' + ic('plus', 'sm') + t('noPageA') + '</a></section>');
          return;
        }
        D.loadSetupSources(tok, dash).then(function (src) {
          var state = D.deriveSetup(src);
          var prev = G.snapshot(s.userId);
          var p = D.progress(state);
          A.setSetupProgress({ done: p.done, total: p.total, complete: p.complete, started: true });
          var fromHandoff = new URLSearchParams(location.search).get('from') === 'first-page';
          main.innerHTML = createOffNotice() + banner(state, prev, pages, fromHandoff) +
            '<div class="steps" aria-label="' + t('g.progress') + '"><span class="lbl">' + t('g.progress') + '</span>' + G.chips(state) + '</div>' +
            '<h2 class="q-h">' + t('qh') + '</h2><p class="q-sub">' + t('qs') + '</p>' +
            '<div class="fgrid">' + G.CARDS.map(function (c) { return G.card(c, state); }).join('') + '</div>' +
            '<div class="later"><span>' + t('lat') + '</span><a class="btn btn-ghost btn-sm" href="' + R.home + '">' + t('dash') + '</a></div>' +
            accountPanel(email, res, pv);
          // Keep the last known value when a source was unavailable, so a failed request never re-announces a feature.
          var merged = {};
          D.FEATURES.forEach(function (k) { merged[k] = state[k] === null && prev ? (prev[k] === undefined ? null : prev[k]) : state[k]; });
          G.saveSnapshot(s.userId, merged);
        });
      });
    });
  });
})();
