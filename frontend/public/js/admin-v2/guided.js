/* QRAIVY Admin V2 — guided post-page setup (AV2-1C, owner-approved 2026-12-18).
 *
 * Starts only after the first page exists. The customer chooses the order; each green guided
 * action opens the EXISTING module setup unchanged. Completion comes only from real records
 * (js/admin-v2/data.js); wallet and campaigns stay "not tracked yet" until a reliable source exists.
 * Green = QRAIVY guides me (only here); orange stays for ordinary actions.
 *
 * Local state per signed-in user (this browser only, no backend):
 *   qraivy_av2_setup_snapshot_<userId>  last seen setup state, to announce "<feature> is ready"
 *   qraivy_av2_setup_later_<userId>     "Later" chosen on Home: the card shrinks to one line, never disappears
 */
(function () {
  var A = window.QraivyAdminV2, D = window.QraivyAdminV2Data;
  var R = A.routes;
  var PAGE_T = window.ADMIN_V2_PAGE_T = window.ADMIN_V2_PAGE_T || { de: {}, en: {} };
  function add(lang, o) { PAGE_T[lang] = PAGE_T[lang] || {}; Object.keys(o).forEach(function (k) { PAGE_T[lang][k] = o[k]; }); }
  add('de', {
    'g.page': 'Seite', 'g.loyalty': 'Treueprogramm', 'g.offers': 'Angebote', 'g.wallet': 'Wallet', 'g.push': 'Push-Nachrichten', 'g.campaigns': 'Kampagnen',
    'g.loyaltyP': 'Belohnen Sie Stammkunden mit Stempeln und Prämien.', 'g.loyaltyA': 'Treueprogramm einrichten',
    'g.offersP': 'Erstellen Sie ein Angebot oder eine Aktion für Ihre Kunden.', 'g.offersA': 'Angebot erstellen',
    'g.walletP': 'Kunden speichern Ihr Geschäft in Apple oder Google Wallet.', 'g.walletA': 'Wallet einrichten',
    'g.pushP': 'Erreichen Sie Ihre Kunden mit Neuigkeiten und Aktionen.', 'g.pushA': 'Push einrichten',
    'g.campaignsP': 'Erstellen Sie eine abgestimmte Marketing-Kampagne.', 'g.campaignsA': 'Kampagne erstellen',
    'g.todo': 'Noch nicht eingerichtet', 'g.ready': 'Bereit', 'g.unknown': 'Status wird noch nicht erfasst', 'g.unavailable': 'Status gerade nicht verfügbar',
    'g.manage': 'Verwalten', 'g.progress': 'Ihr QRAIVY',
    'g.title': 'Ihre QRAIVY-Einrichtung', 'g.count': '{done} von {total} Schritten abgeschlossen', 'g.continue': 'Einrichtung fortsetzen', 'g.later': 'Später',
    'g.lineCont': 'Fortsetzen'
  });
  add('en', {
    'g.page': 'Page', 'g.loyalty': 'Loyalty', 'g.offers': 'Offers', 'g.wallet': 'Wallet', 'g.push': 'Push notifications', 'g.campaigns': 'Campaigns',
    'g.loyaltyP': 'Reward returning customers with stamps and rewards.', 'g.loyaltyA': 'Set up Loyalty',
    'g.offersP': 'Create an offer or promotion for your customers.', 'g.offersA': 'Create an Offer',
    'g.walletP': 'Let customers save your business to Apple or Google Wallet.', 'g.walletA': 'Set up Wallet',
    'g.pushP': 'Reach your customers with updates and promotions.', 'g.pushA': 'Set up Push',
    'g.campaignsP': 'Create a coordinated marketing campaign.', 'g.campaignsA': 'Create a Campaign',
    'g.todo': 'Not set up yet', 'g.ready': 'Ready', 'g.unknown': 'Status not tracked yet', 'g.unavailable': 'Status unavailable right now',
    'g.manage': 'Manage', 'g.progress': 'Your QRAIVY',
    'g.title': 'Your QRAIVY setup', 'g.count': '{done} of {total} steps complete', 'g.continue': 'Continue setup', 'g.later': 'Later',
    'g.lineCont': 'Continue'
  });

  // Guided feature cards (after the first page). setup = where the green action leads; manage = once ready.
  var CARDS = [
    { key: 'loyalty', icon: 'loyalty', setup: R.loyaltySetup, manage: R.loyalty },
    { key: 'offers', icon: 'offers', setup: R.offers, manage: R.offers },
    { key: 'wallet', icon: 'wallet', setup: R.wallet, manage: R.wallet },
    // AV2-4C: Push is part of Campaigns & Push
    { key: 'push', icon: 'push', setup: R.campaigns + '#push', manage: R.campaigns + '#push' },
    { key: 'campaigns', icon: 'campaigns', setup: R.campaigns, manage: R.campaigns }
  ];

  function key(kind, uid) { return 'qraivy_av2_setup_' + kind + '_' + uid; }
  function readJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } }
  function snapshot(uid) { return readJson(key('snapshot', uid)); }
  function saveSnapshot(uid, state) { try { localStorage.setItem(key('snapshot', uid), JSON.stringify(state)); } catch (_) {} }
  function isLater(uid) { try { return !!localStorage.getItem(key('later', uid)); } catch (_) { return false; } }
  function setLater(uid, on) { try { on ? localStorage.setItem(key('later', uid), String(Date.now())) : localStorage.removeItem(key('later', uid)); } catch (_) {} }

  // A feature is "failed" (status unavailable) when its source was readable in principle but the request failed.
  function statusOf(state, k, failed) {
    if (state[k] === true) return 'ready';
    if (state[k] === false) return 'todo';
    return D.NULL_IS_UNTRACKED[k] ? 'unknown' : (failed ? 'unavailable' : 'unknown');
  }

  function chip(k, state, small) {
    var st = state[k] === true ? 'ok' : (state[k] === null ? 'unk' : '');
    return '<span class="stp ' + st + '"><i>' + (state[k] === true ? A.ic('check', 'sm') : '') + '</i>' + A.t('g.' + k) + (state[k] === true ? '<span class="sr-only"> ✓</span>' : '') + '</span>';
  }
  function chips(state) { return D.FEATURES.map(function (k) { return chip(k, state); }).join(''); }

  function card(c, state) {
    var st = statusOf(state, c.key, true);
    var done = st === 'ready';
    var label = { ready: A.t('g.ready'), todo: A.t('g.todo'), unknown: A.t('g.unknown'), unavailable: A.t('g.unavailable') }[st];
    return '<article class="card fcard' + (done ? ' done' : '') + '" data-feature="' + c.key + '">' +
      '<div class="top"><span class="ic-tile">' + A.ic(c.icon) + '</span><h3>' + A.t('g.' + c.key) + '</h3></div>' +
      '<p>' + A.t('g.' + c.key + 'P') + '</p>' +
      '<span class="st' + (st === 'unknown' || st === 'unavailable' ? ' unk' : '') + '"><i>' + (done ? A.ic('check', 'sm') : '') + '</i>' + label + '</span>' +
      (done ? '<a class="btn btn-secondary btn-sm" href="' + c.manage + '">' + A.t('g.manage') + '</a>'
            : '<a class="btn btn-guide" href="' + c.setup + '">' + A.t('g.' + c.key + 'A') + A.ic('arrow', 'sm') + '</a>') +
      '</article>';
  }

  function ring(p) {
    var deg = Math.round(360 * p.done / p.total);
    return '<div class="ring" style="background:conic-gradient(var(--qr-guide) 0 ' + deg + 'deg, var(--qr-surface2) ' + deg + 'deg 360deg)" aria-hidden="true"><span>' + p.done + '/' + p.total + '</span></div>';
  }

  // Home: "Your QRAIVY setup" card (or one quiet line after "Later"). Hidden before the first page and at 6/6.
  function homeCard(state, uid) {
    var p = D.progress(state);
    if (state.page !== true || p.complete) return '';
    var count = A.t('g.count', { done: p.done, total: p.total });
    if (isLater(uid)) {
      return '<section class="guide-line" id="guide-line" aria-label="' + A.t('g.title') + '">' + A.ic('setup') +
        '<span class="grow"><b>' + A.t('g.title') + '</b> · ' + count + '</span>' +
        '<a class="btn btn-ghost btn-sm" href="' + R.setup + '" data-guide-resume>' + A.t('g.lineCont') + A.ic('arrow', 'sm') + '</a></section>';
    }
    return '<section class="guide-card" id="guide-card" aria-label="' + A.t('g.title') + '">' + ring(p) +
      '<div class="grow"><b>' + A.t('g.title') + '</b><small>' + count + '</small><div class="mini">' + chips(state) + '</div></div>' +
      '<a class="btn btn-guide" href="' + R.setup + '" data-guide-resume>' + A.t('g.continue') + A.ic('arrow', 'sm') + '</a>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="guide-later">' + A.t('g.later') + '</button></section>';
  }

  window.QraivyGuided = {
    CARDS: CARDS, chips: chips, card: card, homeCard: homeCard, statusOf: statusOf,
    snapshot: snapshot, saveSnapshot: saveSnapshot, isLater: isLater, setLater: setLater
  };
})();
