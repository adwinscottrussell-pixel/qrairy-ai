/* QRAIVY Admin V2 — Marketing hub (AV2-1B, owner-approved).
 * Customer goals (Anbieten / Binden / Erreichen) over the separate existing modules.
 * Status lines only from real records (AV2-2.1: loyalty from the read-only stamp settings, Wallet from the
 * saved Wallet banner, temporary rule). Campaigns shows no status (no distinct source). */
(function () {
  var A = window.QraivyAdminV2, D = window.QraivyAdminV2Data, R = A.routes;
  var P = window.ADMIN_V2_PAGE_T = window.ADMIN_V2_PAGE_T || { de: {}, en: {} };
  function add(l, o) { P[l] = P[l] || {}; Object.keys(o).forEach(function (k) { P[l][k] = o[k]; }); }
  add('de', {
    h: 'Marketing', sub: 'Neue Kunden gewinnen und Stammkunden zurückholen. Wählen Sie, was Sie erreichen möchten.',
    g1: 'Anbieten', g1s: 'Etwas Besonderes zeigen', g2: 'Binden', g2s: 'Stammkunden belohnen', g3: 'Erreichen', g3s: 'Kunden informieren',
    offT: 'Angebot erstellen', offP: 'Ein Rabatt oder eine Aktion, die auf Ihren Seiten erscheint.', offA: 'Angebote öffnen',
    offN1: '1 veröffentlichtes Angebot', offN: '{n} veröffentlichte Angebote', off0: 'Noch kein Angebot veröffentlicht',
    loyT: 'Kunden belohnen', loyP: 'Eine digitale Stempelkarte: Wer oft kommt, bekommt eine Belohnung.', loyA: 'Programm einrichten', manage: 'Verwalten',
    loyN1: '1 Programm aktiv', loyN: '{n} Programme aktiv', loy0: 'Noch kein Treueprogramm aktiv',
    walT: 'Wallet verwalten', walP: 'Ihre Karte im Apple- oder Google-Wallet Ihrer Kunden, immer dabei.', walA: 'Wallet öffnen', walOk: 'Wallet-Banner gespeichert', walUnk: 'Status wird noch nicht erfasst',
    pushT: 'Neuigkeit senden', pushP: 'Eine Push-Nachricht an die Kunden einer Ihrer Seiten.', pushA: 'Push öffnen', pushPage: 'Seite für die Push-Nachricht',
    pushLast: 'Zuletzt gesendet am {date}', push0: 'Noch keine Nachricht gesendet', pushNoPage: 'Erstellen Sie zuerst eine Seite.',
    campT: 'Kampagne erstellen', campP: 'Eine KI-unterstützte Kampagne, versendet als Push-Nachricht.', campA: 'Kampagnen öffnen',
    unavailable: 'Status gerade nicht verfügbar',
    flowH: 'So greift alles ineinander', f1: 'Ein Angebot wird per Push oder Kampagne bekannt gemacht.', f2: 'Das Treueprogramm erscheint als Karte im Wallet.', f3: 'Kampagnen nutzen Push als Versandweg.'
  });
  add('en', {
    h: 'Marketing', sub: 'Win new customers and bring regulars back. Choose what you want to achieve.',
    g1: 'Offer', g1s: 'Show something special', g2: 'Retain', g2s: 'Reward regular customers', g3: 'Reach', g3s: 'Keep customers informed',
    offT: 'Create an offer', offP: 'A discount or promotion that appears on your pages.', offA: 'Open Offers',
    offN1: '1 published offer', offN: '{n} published offers', off0: 'No offer published yet',
    loyT: 'Reward customers', loyP: 'A digital stamp card: customers who come often earn a reward.', loyA: 'Set up a program', manage: 'Manage',
    loyN1: '1 program active', loyN: '{n} programs active', loy0: 'No loyalty program active yet',
    walT: 'Manage Wallet', walP: 'Your card in your customers’ Apple or Google Wallet, always with them.', walA: 'Open Wallet', walOk: 'Wallet banner saved', walUnk: 'Status not tracked yet',
    pushT: 'Send an update', pushP: 'A push notification to the customers of one of your pages.', pushA: 'Open Push', pushPage: 'Page for the push notification',
    pushLast: 'Last sent {date}', push0: 'No message sent yet', pushNoPage: 'Create a page first.',
    campT: 'Create a campaign', campP: 'An AI-assisted campaign, delivered as a push notification.', campA: 'Open Campaigns',
    unavailable: 'Status unavailable right now',
    flowH: 'How it fits together', f1: 'An offer is announced by push or a campaign.', f2: 'The loyalty program appears as a Wallet card.', f3: 'Campaigns use push as their delivery channel.'
  });

  A.render('marketing');
  var main = document.getElementById('main');
  var t = A.t, ic = A.ic, esc = A.esc;

  function status(text, on) { return text == null ? '' : '<div class="status' + (on ? '' : ' off') + '"><i></i>' + text + '</div>'; }
  function gcard(o) {
    return '<article class="card gcard"' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="top"><span class="ic-tile">' + ic(o.icon) + '</span><div><div class="mod">' + t('nav.' + o.mod) + '</div><h3>' + o.title + '</h3><p>' + o.desc + '</p></div></div>' +
      (o.status || '') + '<div class="acts">' + o.acts + '</div></article>';
  }
  function col(h, s, cards) { return '<div class="goal-col"><div class="goal-h"><b>' + h + '</b><span>' + s + '</span></div>' + cards + '</div>'; }

  function paint(d) {
    var pages = d.dashboard ? D.pagesOf(d.dashboard) : [];
    var offStatus = d.deals ? (function () { var n = d.deals.filter(function (x) { return x.status === 'published'; }).length; return status(n === 0 ? t('off0') : (n === 1 ? t('offN1') : t('offN', { n: n })), n > 0); })() : (d.loaded ? status(t('unavailable'), false) : '');
    var loyN = D.loyaltyEnabledCount(d.stamps);
    var loyStatus = loyN !== null && (loyN > 0 || !(d.stamps.failed || d.stamps.truncated)) ? status(loyN === 0 ? t('loy0') : (loyN === 1 ? t('loyN1') : t('loyN', { n: loyN })), loyN > 0) : (d.loaded && pages.length ? status(t('unavailable'), false) : '');
    var walState = D.walletConfigured(d.pageRecords);
    var walStatus = !d.loaded || !pages.length ? '' : (walState === true ? status(t('walOk'), true) : status(t('walUnk'), false));
    var pushStatus = '';
    if (d.push) {
      var last = null;
      Object.keys(d.push.bySlug).forEach(function (s) { (d.push.bySlug[s] || []).forEach(function (c) { if (c.createdAt && (!last || new Date(c.createdAt) > new Date(last))) last = c.createdAt; }); });
      pushStatus = last ? status(t('pushLast', { date: A.fmtDate(last) }), true) : (d.push.failed || d.push.truncated ? status(t('unavailable'), false) : status(t('push0'), false));
    } else if (d.loaded && d.dashboard && !pages.length) pushStatus = status(t('pushNoPage'), false);

    var pushActs = pages.length
      ? '<label class="sr-only" for="push-page">' + t('pushPage') + '</label><select class="select" id="push-page">' + pages.map(function (p) { return '<option value="' + esc(p.slug) + '">' + esc(p.businessName || p.slug) + '</option>'; }).join('') + '</select>' +
        '<a class="btn btn-primary" id="push-open" href="' + A.pushUrl(pages[0].slug) + '">' + t('pushA') + '</a>'
      : '<a class="btn btn-primary" href="' + R.createPage + '">' + ic('plus', 'sm') + t('nav.pages') + '</a>';

    main.innerHTML =
      '<div class="hub-head"><h1>' + t('h') + '</h1><p>' + t('sub') + '</p></div>' +
      '<div class="goals">' +
        col(t('g1'), t('g1s'), gcard({ icon: 'offers', mod: 'offers', title: t('offT'), desc: t('offP'), status: offStatus, acts: '<a class="btn btn-primary" href="' + R.offers + '">' + t('offA') + '</a>' })) +
        col(t('g2'), t('g2s'),
          gcard({ icon: 'loyalty', mod: 'loyalty', title: t('loyT'), desc: t('loyP'), status: loyStatus, acts: '<a class="btn btn-primary" href="' + R.loyaltySetup + '">' + t('loyA') + '</a><a class="btn btn-ghost" href="' + R.loyalty + '">' + t('manage') + '</a>' }) +
          gcard({ icon: 'wallet', mod: 'wallet', title: t('walT'), desc: t('walP'), status: walStatus, acts: '<a class="btn btn-primary" href="' + R.wallet + '">' + t('walA') + '</a>' })) +
        col(t('g3'), t('g3s'),
          gcard({ id: 'push', icon: 'push', mod: 'push', title: t('pushT'), desc: t('pushP'), status: pushStatus, acts: pushActs }) +
          gcard({ icon: 'campaigns', mod: 'campaigns', title: t('campT'), desc: t('campP'), acts: '<a class="btn btn-primary" href="' + R.campaigns + '">' + t('campA') + '</a>' })) +
      '</div>' +
      '<section class="card flow"><h2>' + t('flowH') + '</h2><div class="flow-row">' +
        '<div class="flow-item"><div class="chips"><span class="chip">' + ic('offers') + t('nav.offers') + '</span>→<span class="chip">' + ic('push') + t('nav.push') + '</span></div>' + t('f1') + '</div>' +
        '<div class="flow-item"><div class="chips"><span class="chip">' + ic('loyalty') + t('nav.loyalty') + '</span>→<span class="chip">' + ic('wallet') + t('nav.wallet') + '</span></div>' + t('f2') + '</div>' +
        '<div class="flow-item"><div class="chips"><span class="chip">' + ic('campaigns') + t('nav.campaigns') + '</span>→<span class="chip">' + ic('push') + t('nav.push') + '</span></div>' + t('f3') + '</div>' +
      '</div></section>';

    var sel = document.getElementById('push-page');
    if (sel) sel.addEventListener('change', function () { document.getElementById('push-open').href = A.pushUrl(sel.value); });
    if (location.hash === '#push') { var el = document.getElementById('push'); if (el) el.scrollIntoView({ block: 'start' }); }
  }

  paint({ loaded: false });
  A.ready.then(function (s) {
    s.token().then(function (tok) {
      D.loadDashboard(tok).then(function (dash) {
        if (dash) A.setPlan(dash.planInfo);
        var pages = dash ? D.pagesOf(dash) : [];
        D.loadSetupSources(tok, dash).then(function (src) {
          paint({ loaded: true, dashboard: dash, deals: src.deals, stamps: src.stamps, pageRecords: src.pageRecords, push: src.pushHistory });
          if (pages.length) {
            var state = D.deriveSetup(src);
            var p = D.progress(state);
            A.setSetupProgress({ done: p.done, total: p.total, complete: p.complete, started: true });
          }
        });
      });
    });
  });
})();
