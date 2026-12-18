/* QRAIVY Admin V2 — Home (AV2-1B calm Home + AV2-1C returning-customer setup card).
 * 1 What is happening (3 KPIs from GET /dashboard) · 2 Up next (newest page + setup) · 3 What to do (4 actions) · Your pages.
 * No Activity feed, no Wallet / Engagement numbers (no reliable source). */
(function () {
  var A = window.QraivyAdminV2, D = window.QraivyAdminV2Data, G = window.QraivyGuided, R = A.routes;
  var P = window.ADMIN_V2_PAGE_T;
  function add(l, o) { P[l] = P[l] || {}; Object.keys(o).forEach(function (k) { P[l][k] = o[k]; }); }
  add('de', {
    hi: 'Guten Tag', q1: 'Was passiert in Ihrem Geschäft?', q2: 'Als Nächstes', q3: 'Was möchten Sie tun?', q4: 'Ihre Seiten', all: 'Alle Seiten',
    k1: 'Kunden', k1s: 'Kontakte über Ihre Seiten', k2: 'Seitenaufrufe', k3: 'QR-Scans', total: 'Gesamt', view: 'Ansehen', an: 'Analytics',
    newest: 'Ihre neueste Seite', created: 'Erstellt am {date}', visits: '{n} Aufrufe', edit: 'Seite bearbeiten', open: 'Ansehen', openRow: 'Öffnen',
    first: 'Erstellen Sie Ihre erste QRAIVY-Seite', firstP: 'Mit einer Vorlage in wenigen Minuten fertig. Danach zeigt Ihnen QRAIVY, was Sie als Nächstes hinzufügen können.', firstA: 'Seite erstellen',
    a1: 'Seite erstellen', a1s: 'Mit Vorlage oder leer', a2: 'Angebot erstellen', a2s: 'Rabatt oder Aktion', a3: 'Nachricht senden', a3s: 'An Ihre Kunden', a4: 'Kunden ansehen', a4s: 'Kontakte & Segmente',
    loadErr: 'Die Daten konnten gerade nicht geladen werden. Bitte laden Sie die Seite neu.', none: 'Noch keine Seiten.', more: '+ {n} weitere'
  });
  add('en', {
    hi: 'Hello', q1: 'What is happening in your business?', q2: 'Up next', q3: 'What would you like to do?', q4: 'Your pages', all: 'All pages',
    k1: 'Customers', k1s: 'Contacts through your pages', k2: 'Page views', k3: 'QR scans', total: 'Total', view: 'View', an: 'Analytics',
    newest: 'Your newest page', created: 'Created {date}', visits: '{n} views', edit: 'Edit page', open: 'View', openRow: 'Open',
    first: 'Create your first QRAIVY page', firstP: 'Ready in a few minutes with a template. Afterwards QRAIVY shows you what you can add next.', firstA: 'Create page',
    a1: 'Create page', a1s: 'From a template or blank', a2: 'Create offer', a2s: 'Discount or promotion', a3: 'Send message', a3s: 'To your customers', a4: 'View customers', a4s: 'Contacts & segments',
    loadErr: 'Your data could not be loaded right now. Please reload the page.', none: 'No pages yet.', more: '+ {n} more'
  });

  A.render('home');
  var main = document.getElementById('main');
  var t = A.t, ic = A.ic, esc = A.esc;

  function kpis(k) {
    function cell(label, value, sub, href, link, cls) {
      return '<div class="card kpi"><div class="eyebrow">' + label + '</div><div class="v' + (cls ? ' ' + cls : '') + '">' + (value == null ? '—' : A.fmt(value)) + '</div>' +
        '<div class="s"><span>' + sub + '</span><a href="' + href + '">' + link + '</a></div></div>';
    }
    return '<section class="kpis3" aria-label="' + t('q1') + '">' +
      cell(t('k1'), k ? k.customers : null, t('k1s'), R.customers, t('view')) +
      cell(t('k2'), k ? k.pageViews : null, t('total'), R.analytics, t('an'), 'orange') +
      cell(t('k3'), k ? k.qrScans : null, t('total'), R.analytics, t('an')) + '</section>';
  }

  function thumb(sm) { return '<div class="thumb' + (sm ? ' sm' : '') + '" aria-hidden="true"><div class="ph"></div><div class="t1"></div><div class="b1"></div></div>'; }
  function nameOf(p) { return p.businessName || p.slug; }

  function cont(pages) {
    if (!pages.length) {
      return '<section class="card cont-xl">' + thumb() + '<div class="cont-body"><div class="eyebrow">' + t('q2') + '</div><h3>' + t('first') + '</h3>' +
        '<p class="meta">' + t('firstP') + '</p><div class="cont-actions"><a class="btn btn-primary" href="' + R.createPage + '">' + ic('plus', 'sm') + t('firstA') + '</a></div></div></section>';
    }
    var p = pages[0];
    return '<section class="card cont-xl">' + thumb() + '<div class="cont-body"><div class="eyebrow">' + t('newest') + '</div><h3>' + esc(nameOf(p)) + '</h3>' +
      '<div class="meta"><span>' + t('created', { date: A.fmtDate(p.createdAt) }) + '</span><span>·</span><span>' + t('visits', { n: A.fmt(p.totalVisits) }) + '</span></div>' +
      '<div class="cont-actions"><a class="btn btn-primary" href="' + A.pageUrl(p.slug) + '">' + t('edit') + ic('arrow', 'sm') + '</a>' +
      '<a class="btn btn-secondary" href="' + A.publicUrl(p.slug) + '" target="_blank" rel="noopener">' + ic('eye', 'sm') + t('open') + '</a></div></div></section>';
  }

  function actions() {
    function a(href, icon, b, s) { return '<a href="' + href + '"><span class="ic-tile">' + ic(icon) + '</span><span><b>' + b + '</b><small>' + s + '</small></span></a>'; }
    return '<section class="acts4" aria-label="' + t('q3') + '">' + a(R.createPage, 'plus', t('a1'), t('a1s')) + a(R.offers, 'offers', t('a2'), t('a2s')) +
      a(R.campaigns, 'send', t('a3'), t('a3s')) + a(R.customers, 'customers', t('a4'), t('a4s')) + '</section>';
  }

  function recent(pages) {
    if (!pages.length) return '';
    var rows = pages.slice(0, 3).map(function (p) {
      return '<div class="row">' + thumb(true) + '<div class="nm"><b>' + esc(nameOf(p)) + '</b><small>' + t('created', { date: A.fmtDate(p.createdAt) }) + '</small></div>' +
        '<span class="num">' + t('visits', { n: A.fmt(p.totalVisits) }) + '</span><a class="btn btn-secondary btn-sm" href="' + A.pageUrl(p.slug) + '">' + t('openRow') + '</a></div>';
    }).join('');
    return '<div class="sec-label"><span>' + t('q4') + '</span><a class="link" href="' + R.pages + '">' + t('all') + ic('arrow', 'sm') + '</a></div><section class="card rows">' + rows + '</section>';
  }

  function paint(dash, setupState, uid) {
    var pages = D.pagesOf(dash);
    var hi = t('hi') + (uid.firstName ? ', <em>' + esc(uid.firstName) + '</em>' : '');
    main.innerHTML =
      '<div class="hello"><h1>' + hi + '</h1></div>' +
      '<div class="sec-label"><span>' + t('q1') + '</span></div>' + kpis(D.computeKpis(dash)) +
      (dash ? '' : '<p class="state-msg err" role="alert">' + t('loadErr') + '</p>') +
      (dash ? '<div class="sec-label"><span>' + t('q2') + '</span></div>' + cont(pages) : '') + '<div id="guide-slot">' + (setupState ? G.homeCard(setupState, uid.userId) : '') + '</div>' +
      '<div class="sec-label"><span>' + t('q3') + '</span></div>' + actions() +
      recent(pages);
    bindGuide(setupState, uid);
  }

  function bindGuide(state, uid) {
    var later = document.getElementById('guide-later');
    if (later) later.addEventListener('click', function () {
      G.setLater(uid.userId, true);
      document.getElementById('guide-slot').innerHTML = G.homeCard(state, uid.userId);
      bindGuide(state, uid);
    });
    document.querySelectorAll('[data-guide-resume]').forEach(function (a) { a.addEventListener('click', function () { G.setLater(uid.userId, false); }); });
  }

  A.ready.then(function (s) {
    s.token().then(function (tok) {
      D.loadDashboard(tok).then(function (dash) {
        if (dash) A.setPlan(dash.planInfo);
        paint(dash, null, s);
        if (!dash || !D.pagesOf(dash).length) return; // guided setup starts only after the first page
        D.loadSetupSources(tok, dash).then(function (src) {
          var state = D.deriveSetup(src);
          var p = D.progress(state);
          A.setSetupProgress({ done: p.done, total: p.total, complete: p.complete, started: state.page === true });
          document.getElementById('guide-slot').innerHTML = G.homeCard(state, s.userId);
          bindGuide(state, s);
        });
      });
    });
  });
})();
