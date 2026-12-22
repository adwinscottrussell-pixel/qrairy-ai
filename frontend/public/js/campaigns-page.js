// QRAIVY Campaigns & Push (campaigns.html, AV2-4C-B): one page for AI campaigns and push messages,
// under the shared Admin V2 navigation (Marketing › Campaigns & Push).
//
// Server: only from js/deals-routing.js (default deny), as Loyalty and Offers:
//   deals-preview  the isolated preview server. Send is a DRY RUN there (it counts recipients and
//                  sends nothing) and Generate is fixed sample text (no AI). Both are checked: the
//                  page shows a result only when the server confirms dryRun / aiUsed:false.
//   local          a local test server (same preview rules).
//   production     read-only here: pages, audience and history. Sending and generating stay off on
//                  this page until CAMPAIGN-SEND-01 / CAMPAIGN-AI-01 are released.
//   anything else  no request at all; a notice links to the preview.
// Requests: GET /deals/pages, GET /loyalty/subscribers/summary, GET /lp/push/:slug/history, and the preview
// server's own addresses POST /preview/campaigns/sample-text and POST /preview/campaigns/:slug/dry-run
// (AV2-4C-FINAL-01: production has no such route, so they can never reach production's send or generate).
// Nothing else.
(function () {
  var A = window.QraivyAdminV2;
  var ROUTING = window.QRAIVY_DEALS_ROUTING || { mode: 'unknown-host', blocked: true, api: '' };
  var API = ROUTING.blocked ? '' : ROUTING.api;
  var SIMULATED = ROUTING.mode === 'deals-preview' || ROUTING.mode === 'local';
  var PREVIEW_PAGE = 'https://deals-preview.qraivy.com/campaigns.html';
  var LANG = A.lang === 'de' ? 'de' : 'en';
  var TITLE_MAX = 45, MESSAGE_MAX = 120;

  var T = {
    de: {
      h: 'Kampagnen & Push', sub: 'Schreiben Sie eine Nachricht an die Kunden einer Ihrer Seiten, selbst oder mit Textvorschlag.',
      simNote: 'Vorschau: Der Versand wird nur simuliert. QRAIVY zählt die Empfänger, sendet aber nichts an Kunden.',
      liveNote: 'Senden und Textvorschläge sind auf dieser Seite noch nicht freigegeben. Sie sehen Ihre Seiten, Empfänger und den Verlauf.',
      blocked: 'Kampagnen & Push sind unter dieser Adresse nicht verfügbar.', blockedLink: 'Zur Vorschau von Kampagnen & Push',
      loadErr: 'Ihre Seiten konnten nicht geladen werden. Bitte laden Sie die Seite neu.', retry: 'Neu laden',
      noPages: 'Sie haben noch keine Seite.', noPagesP: 'Erstellen Sie zuerst eine Seite. Danach können Sie hier ihre Kunden erreichen.',
      step1: 'Seite und Empfänger', pageL: 'Seite', aud: 'Erfasste Anmeldungen: {e} E-Mail · {w} Web-Push · {d} Wallet. Die genaue Empfängerzahl sehen Sie vor dem Senden.', audNone: 'Für diese Seite hat sich noch niemand angemeldet.', audUnk: 'Die Empfängerzahlen sind gerade nicht verfügbar.',
      step2: 'Art der Nachricht', modeL: 'Art der Nachricht', modeCamp: 'Kampagne mit Textvorschlag', modePush: 'Eigene Push-Nachricht',
      typeL: 'Ziel der Kampagne', boost: 'Mehr Besuche', boostP: 'Textidee: ein Angebot für ruhige Zeiten.', engage: 'Kunden zurückholen', engageP: 'Textidee: Kunden wieder einladen.', reward: 'An Prämie erinnern', rewardP: 'Textidee: an die Prämie erinnern.',
      goalNote: 'Das Ziel ändert nur den Textvorschlag. Die Nachricht geht an alle Anmeldungen der gewählten Seite; bestimmte Kundengruppen werden noch nicht ausgewählt.',
      goalL: 'Worum geht es?', goalPh: 'z. B. Mehr Gäste am Dienstagabend', offerL: 'Angebot oder Detail', optional: 'optional', offerPh: 'z. B. 10 % auf alle Getränke',
      toneL: 'Tonfall', friendly: 'Freundlich', premium: 'Hochwertig', urgent: 'Dringend', playful: 'Locker',
      gen: 'Textvorschlag erstellen', genBusy: 'Wird erstellt …', genSim: 'Vorschau: fester Beispieltext, keine KI.', genDone: 'Textvorschlag eingefügt. Sie können ihn ändern.', genNeedType: 'Wählen Sie zuerst ein Ziel.', genNeedGoal: 'Beschreiben Sie kurz, worum es geht.',
      step3: 'Nachricht', titleL: 'Titel', msgL: 'Nachricht', linkL: 'Link', linkHint: 'Leer lassen, um Ihre Seite zu öffnen.', linkErr: 'Bitte eine vollständige https-Adresse eingeben.',
      count: '{n} von {max} Zeichen', over: '{n} Zeichen zu viel', needText: 'Titel und Nachricht sind nötig.',
      prevL: 'Vorschau auf dem Handy', prevApp: 'QRAIVY', prevNow: 'jetzt', prevTitle: 'Ihr Titel', prevMsg: 'Ihre Nachricht erscheint hier.',
      check: 'Empfänger prüfen', checking: 'Wird geprüft …',
      sumH: 'Vor dem Senden', sumP: 'Diese Nachricht würde erreichen:', chEmail: 'E-Mail', chWeb: 'Web-Push', chWallet: 'Wallet', total: 'Kanal-Empfänger gesamt', chNote: 'Gezählt wird je Kanal: Eine Person mit E-Mail und Web-Push zählt zweimal. Die Nachricht geht an alle Anmeldungen der Seite.', stale: 'Seite oder Nachricht wurden während der Prüfung geändert. Bitte prüfen Sie die Empfänger erneut.', excl: '{n} abgemeldete E-Mail-Adresse(n) werden nicht angeschrieben.',
      sumZero: 'Diese Seite hat noch keine Empfänger. Es würde niemand erreicht.',
      send: 'Versand simulieren', sending: 'Wird simuliert …', edit: 'Bearbeiten',
      resOk: 'Simuliert: {n} Kanal-Empfänger wären erreicht worden. Es wurde nichts gesendet.',
      err: 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal.', errAuth: 'Bitte melden Sie sich erneut an.', errPage: 'Diese Seite gehört nicht zu Ihrem Konto.', errSafety: 'Aus Sicherheitsgründen wurde nichts angezeigt: Der Server hat den Probelauf nicht bestätigt.',
      histH: 'Verlauf', histReal: 'Gesendete Nachrichten', histNone: 'Von dieser Seite wurde noch keine Nachricht gesendet.', histErr: 'Der Verlauf ist gerade nicht verfügbar.',
      histSim: 'In dieser Sitzung simuliert', histSimNone: 'Noch nichts simuliert.', simTag: 'Simuliert', recips: '{n} gesendet', chRecips: '{n} Kanal-Empfänger'
    },
    en: {
      h: 'Campaigns & Push', sub: 'Write to the customers of one of your pages, yourself or with a suggested text.',
      simNote: 'Preview: sending is simulated. QRAIVY counts the recipients but sends nothing to customers.',
      liveNote: 'Sending and suggested texts are not released on this page yet. You can see your pages, recipients and history.',
      blocked: 'Campaigns & Push is not available at this address.', blockedLink: 'Go to the Campaigns & Push preview',
      loadErr: 'Your pages could not be loaded. Please reload the page.', retry: 'Reload',
      noPages: 'You do not have a page yet.', noPagesP: 'Create a page first. Afterwards you can reach its customers here.',
      step1: 'Page and recipients', pageL: 'Page', aud: 'Sign-ups recorded: {e} e-mail · {w} web push · {d} Wallet. You see the exact number of recipients before sending.', audNone: 'Nobody has signed up for this page yet.', audUnk: 'Recipient numbers are not available right now.',
      step2: 'Kind of message', modeL: 'Kind of message', modeCamp: 'Campaign with suggested text', modePush: 'Your own push message',
      typeL: 'Campaign goal', boost: 'More visits', boostP: 'Text idea: an offer for quiet times.', engage: 'Win customers back', engageP: 'Text idea: invite customers back.', reward: 'Reward reminder', rewardP: 'Text idea: a reminder of the reward.',
      goalNote: 'The goal only changes the suggested text. The message goes to everyone who signed up on the chosen page; specific customer groups are not selected yet.',
      goalL: 'What is it about?', goalPh: 'e.g. More guests on Tuesday evenings', offerL: 'Offer or detail', optional: 'optional', offerPh: 'e.g. 10% off all drinks',
      toneL: 'Tone', friendly: 'Friendly', premium: 'Premium', urgent: 'Urgent', playful: 'Playful',
      gen: 'Suggest a text', genBusy: 'Creating …', genSim: 'Preview: fixed sample text, no AI.', genDone: 'Suggested text added. You can change it.', genNeedType: 'Choose a goal first.', genNeedGoal: 'Briefly describe what it is about.',
      step3: 'Message', titleL: 'Title', msgL: 'Message', linkL: 'Link', linkHint: 'Leave empty to open your page.', linkErr: 'Please enter a full https address.',
      count: '{n} of {max} characters', over: '{n} characters too many', needText: 'A title and a message are needed.',
      prevL: 'Phone preview', prevApp: 'QRAIVY', prevNow: 'now', prevTitle: 'Your title', prevMsg: 'Your message appears here.',
      check: 'Check recipients', checking: 'Checking …',
      sumH: 'Before sending', sumP: 'This message would reach:', chEmail: 'E-mail', chWeb: 'Web push', chWallet: 'Wallet', total: 'Channel recipients in total', chNote: 'Counted per channel: one person with e-mail and web push counts twice. The message goes to everyone who signed up on the page.', stale: 'The page or the message changed during the check. Please check the recipients again.', excl: '{n} unsubscribed e-mail address(es) will not be contacted.',
      sumZero: 'This page has no recipients yet. Nobody would be reached.',
      send: 'Simulate sending', sending: 'Simulating …', edit: 'Edit',
      resOk: 'Simulated: {n} channel recipient(s) would have been reached. Nothing was sent.',
      err: 'That did not work. Please try again.', errAuth: 'Please sign in again.', errPage: 'This page does not belong to your account.', errSafety: 'For safety, nothing was shown: the server did not confirm the dry run.',
      histH: 'History', histReal: 'Sent messages', histNone: 'No message has been sent from this page yet.', histErr: 'The history is not available right now.',
      histSim: 'Simulated in this session', histSimNone: 'Nothing simulated yet.', simTag: 'Simulated', recips: '{n} sent', chRecips: '{n} channel recipient(s)'
    }
  };
  function t(k, v) { var s = T[LANG][k]; if (s === undefined) s = k; if (v) Object.keys(v).forEach(function (x) { s = s.split('{' + x + '}').join(v[x]); }); return s; }
  var esc = A.esc, ic = A.ic, fmt = A.fmt;
  function fmtTime(d) { try { return new Date(d).toLocaleString(LANG === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } }
  function $(id) { return document.getElementById(id); }

  // ver: raised by every change of page or message; a recipient check or simulated send whose page or message
  // changed while it ran is discarded (AV2-4C-FINAL-01), so a summary always belongs to what is on screen.
  var S = { token: null, pages: [], summary: null, slug: null, mode: 'campaign', type: null, tone: 'friendly', simulated: [], busy: false, ver: 0 };

  function req(method, path, body) {
    if (!API) return Promise.reject(new Error('blocked'));
    // Hard rule: only the preview or a local test server may receive a send or generate request.
    if (method !== 'GET' && !SIMULATED) return Promise.reject(new Error('not released'));
    return S.token().then(function (tok) {
      var o = { method: method, headers: { Authorization: 'Bearer ' + tok } };
      if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
      return fetch(API + path, o).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; e.body = b; throw e; } return b; });
      });
    });
  }
  function errText(e) { return e && e.status === 401 ? t('errAuth') : (e && (e.status === 403 || e.status === 404) ? t('errPage') : t('err')); }

  // ── layout ──
  function shell() {
    var types = ['boost', 'engage', 'reward'].map(function (k) {
      return '<label class="qds-radio qds-radio--tile qds-surface qds-surface--default qds-surface--interactive qds-surface--padding-sm cp-type">' +
        '<input class="qds-radio__control" type="radio" name="cp-type" value="' + k + '">' +
        '<span class="qds-radio__tile-content"><span class="qds-radio__label">' + t(k) + '</span><span class="cp-type-p">' + t(k + 'P') + '</span></span></label>';
    }).join('');
    var tones = ['friendly', 'premium', 'urgent', 'playful'].map(function (k) {
      return '<label class="cp-pill"><input type="radio" name="cp-tone" value="' + k + '"' + (k === 'friendly' ? ' checked' : '') + '><span>' + t(k) + '</span></label>';
    }).join('');
    var opts = S.pages.map(function (p) { return '<option value="' + esc(p.slug) + '">' + esc(pageName(p)) + '</option>'; }).join('');
    return '' +
      '<header class="cp-head"><h1>' + t('h') + '</h1><p>' + t('sub') + '</p></header>' +
      '<p class="cp-note" role="note">' + ic('help', 'sm') + '<span>' + (SIMULATED ? t('simNote') : t('liveNote')) + '</span></p>' +
      '<div class="cp-grid">' +
        '<div class="cp-col">' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card" aria-labelledby="cp-s1"><h2 id="cp-s1"><span class="cp-num">1</span>' + t('step1') + '</h2>' +
            '<div class="qds-field"><label class="qds-field__label" for="cp-page">' + t('pageL') + '</label>' +
              '<div class="qds-select qds-select--md"><select class="qds-select__control" id="cp-page">' + opts + '</select>' +
              '<svg class="qds-select__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></div>' +
              '<p class="qds-field__message" id="cp-aud" aria-live="polite"></p></div>' +
          '</section>' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card" aria-labelledby="cp-s2"><h2 id="cp-s2"><span class="cp-num">2</span>' + t('step2') + '</h2>' +
            '<div class="cp-seg" role="radiogroup" aria-label="' + t('modeL') + '">' +
              '<label class="cp-seg-opt"><input type="radio" name="cp-mode" value="campaign"' + (S.mode === 'campaign' ? ' checked' : '') + '><span>' + ic('campaigns', 'sm') + t('modeCamp') + '</span></label>' +
              '<label class="cp-seg-opt"><input type="radio" name="cp-mode" value="push"' + (S.mode === 'push' ? ' checked' : '') + '><span>' + ic('push', 'sm') + t('modePush') + '</span></label>' +
            '</div>' +
            '<div id="cp-campaign"' + (S.mode === 'push' ? ' hidden' : '') + '>' +
              '<div class="qds-field"><span class="qds-field__label" id="cp-type-l">' + t('typeL') + '</span><div class="qds-radio-group cp-types" role="radiogroup" aria-labelledby="cp-type-l" aria-describedby="cp-goal-note">' + types + '</div><p class="qds-field__description cp-note" id="cp-goal-note">' + t('goalNote') + '</p></div>' +
              '<div class="qds-field"><label class="qds-field__label" for="cp-goal">' + t('goalL') + '</label><div class="qds-input qds-input--md"><input class="qds-input__control" id="cp-goal" maxlength="200" placeholder="' + esc(t('goalPh')) + '"></div></div>' +
              '<div class="qds-field"><label class="qds-field__label" for="cp-offer">' + t('offerL') + ' <span class="qds-field__optional">' + t('optional') + '</span></label><div class="qds-input qds-input--md"><input class="qds-input__control" id="cp-offer" maxlength="200" placeholder="' + esc(t('offerPh')) + '"></div></div>' +
              '<div class="qds-field"><span class="qds-field__label" id="cp-tone-l">' + t('toneL') + '</span><div class="cp-pills" role="radiogroup" aria-labelledby="cp-tone-l">' + tones + '</div></div>' +
              '<button type="button" class="qds-btn qds-btn--md qds-btn--secondary cp-gen" id="cp-gen"' + (SIMULATED ? '' : ' disabled') + '>' + ic('campaigns', 'sm') + '<span>' + t('gen') + '</span></button>' +
              '<p class="cp-hint">' + (SIMULATED ? t('genSim') : '') + '</p>' +
              '<p class="cp-msg" id="cp-gen-msg" role="status"></p>' +
            '</div>' +
          '</section>' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card" aria-labelledby="cp-s3"><h2 id="cp-s3"><span class="cp-num">3</span>' + t('step3') + '</h2>' +
            field('cp-title', t('titleL'), TITLE_MAX, false) +
            field('cp-body', t('msgL'), MESSAGE_MAX, true) +
            '<div class="qds-field"><label class="qds-field__label" for="cp-link">' + t('linkL') + ' <span class="qds-field__optional">' + t('optional') + '</span></label>' +
              '<div class="qds-input qds-input--md" id="cp-link-box"><input class="qds-input__control" id="cp-link" type="url" inputmode="url" placeholder="https://" aria-describedby="cp-link-h"></div>' +
              '<p class="qds-field__description" id="cp-link-h">' + t('linkHint') + '</p></div>' +
          '</section>' +
        '</div>' +
        '<aside class="cp-col cp-side">' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card" aria-labelledby="cp-pv"><h2 id="cp-pv">' + t('prevL') + '</h2>' +
            '<div class="cp-phone" aria-hidden="true"><div class="cp-notif"><div class="cp-notif-top"><span class="cp-notif-dot">Q</span><span class="cp-notif-app">' + t('prevApp') + '</span><span class="cp-notif-ts">' + t('prevNow') + '</span></div>' +
              '<div class="cp-notif-t" id="cp-pv-t">' + t('prevTitle') + '</div><div class="cp-notif-b" id="cp-pv-b">' + t('prevMsg') + '</div></div></div>' +
          '</section>' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card cp-sendcard" aria-labelledby="cp-send-h"><h2 id="cp-send-h" class="sr-only">' + t('sumH') + '</h2>' +
            '<div id="cp-summary" hidden></div>' +
            '<p class="cp-msg" id="cp-send-msg" role="status"></p>' +
            '<div class="cp-sendbar"><button type="button" class="qds-btn qds-btn--lg qds-btn--primary qds-btn--full" id="cp-check"' + (SIMULATED ? '' : ' disabled') + '>' + t('check') + '</button></div>' +
          '</section>' +
          '<section class="qds-surface qds-surface--default qds-surface--padding-md cp-card" aria-labelledby="cp-hist-h"><h2 id="cp-hist-h">' + t('histH') + '</h2>' +
            '<h3>' + t('histSim') + '</h3><ul class="cp-hist" id="cp-hist-sim"></ul>' +
            '<h3>' + t('histReal') + '</h3><ul class="cp-hist" id="cp-hist-real" aria-live="polite"></ul>' +
          '</section>' +
        '</aside>' +
      '</div>';
  }
  // The page list has businessName only; the subscriber summary also knows the page's name.
  function pageName(p) {
    var row = S.summary && (S.summary.pages || []).filter(function (r) { return r.slug === p.slug; })[0];
    return p.businessName || (row && row.name) || p.slug;
  }
  function field(id, label, max, area) {
    var ctl = area
      ? '<div class="qds-textarea" id="' + id + '-box"><textarea class="qds-textarea__control" id="' + id + '" rows="3" aria-describedby="' + id + '-c"></textarea></div>'
      : '<div class="qds-input qds-input--md" id="' + id + '-box"><input class="qds-input__control" id="' + id + '" aria-describedby="' + id + '-c"></div>';
    return '<div class="qds-field"><label class="qds-field__label" for="' + id + '">' + label + '</label>' + ctl +
      '<p class="qds-field__counter" id="' + id + '-c" data-max="' + max + '">' + t('count', { n: 0, max: max }) + '</p></div>';
  }

  // ── behaviour ──
  function counter(id) {
    var el = $(id), c = $(id + '-c'), max = +c.getAttribute('data-max'), n = el.value.length, over = n > max;
    c.textContent = over ? t('over', { n: n - max }) : t('count', { n: n, max: max });
    c.classList.toggle('qds-field__counter--over', over);
    $(id + '-box').classList.toggle(id === 'cp-body' ? 'qds-textarea--error' : 'qds-input--error', over);
    el.setAttribute('aria-invalid', over ? 'true' : 'false');
    // announce only near and over the limit, not on every key
    c.setAttribute('aria-live', n >= max - 5 ? 'polite' : 'off');
  }
  function preview() {
    $('cp-pv-t').textContent = $('cp-title').value.trim() || t('prevTitle');
    $('cp-pv-b').textContent = $('cp-body').value.trim() || t('prevMsg');
  }
  function invalidateSummary() { S.ver++; var s = $('cp-summary'); if (s && !s.hidden) { s.hidden = true; s.innerHTML = ''; $('cp-check').hidden = false; } }
  function same(ctx) { return ctx.ver === S.ver && ctx.slug === S.slug; }
  function setMsg(id, text, kind) { var m = $(id); m.textContent = text || ''; m.className = 'cp-msg' + (kind ? ' cp-msg--' + kind : ''); m.setAttribute('role', kind === 'err' ? 'alert' : 'status'); }
  function message() {
    var title = $('cp-title').value.trim(), body = $('cp-body').value.trim(), link = $('cp-link').value.trim();
    if (!title || !body) return { error: t('needText'), focus: !title ? 'cp-title' : 'cp-body' };
    if (title.length > TITLE_MAX) return { error: t('over', { n: title.length - TITLE_MAX }), focus: 'cp-title' };
    if (body.length > MESSAGE_MAX) return { error: t('over', { n: body.length - MESSAGE_MAX }), focus: 'cp-body' };
    if (link) { var u = null; try { u = new URL(link); } catch (_) { u = null; } if (!u || u.protocol !== 'https:') return { error: t('linkErr'), focus: 'cp-link' }; }
    return { title: title, message: body, linkUrl: link || undefined };
  }
  function audience() {
    var el = $('cp-aud'); if (!el) return;
    if (!S.summary) { el.textContent = t('audUnk'); return; }
    var row = (S.summary.pages || []).filter(function (p) { return p.slug === S.slug; })[0];
    el.textContent = row ? t('aud', { e: fmt(row.emailCount), w: fmt(row.webPushCount), d: fmt(row.walletCount) }) : t('audNone');
  }
  function loadHistory() {
    var ul = $('cp-hist-real'); ul.innerHTML = '';
    req('GET', '/lp/push/' + encodeURIComponent(S.slug) + '/history').then(function (b) {
      var list = Array.isArray(b.campaigns) ? b.campaigns : [];
      ul.innerHTML = list.length ? list.map(function (c) {
        return '<li><b>' + esc(c.title) + '</b><span>' + esc(c.message) + '</span><small>' + esc(fmtTime(c.createdAt)) + ' · ' + esc(t('recips', { n: fmt(c.sent) })) + '</small></li>';
      }).join('') : '<li class="cp-empty">' + t('histNone') + '</li>';
    }).catch(function () { ul.innerHTML = '<li class="cp-empty">' + t('histErr') + '</li>'; });
  }
  function simList() {
    var ul = $('cp-hist-sim'), mine = S.simulated.filter(function (s) { return s.slug === S.slug; });
    ul.innerHTML = mine.length ? mine.map(function (s) {
      return '<li><b>' + esc(s.title) + '</b><span>' + esc(s.message) + '</span><small><span class="qds-badge qds-badge--neutral">' + t('simTag') + '</span> ' + esc(fmtTime(s.at)) + ' · ' + esc(t('chRecips', { n: fmt(s.total) })) + '</small></li>';
    }).join('') : '<li class="cp-empty">' + t('histSimNone') + '</li>';
  }
  function selectPage(slug) {
    S.slug = slug; audience(); loadHistory(); simList(); invalidateSummary(); setMsg('cp-send-msg', '');
    try { var u = new URL(location.href); u.searchParams.set('page', slug); window.history.replaceState(null, '', u.pathname + u.search + location.hash); } catch (_) {}
  }
  function setMode(mode) {
    S.mode = mode; $('cp-campaign').hidden = mode !== 'campaign';
    try { window.history.replaceState(null, '', location.pathname + location.search + (mode === 'push' ? '#push' : '')); } catch (_) {}
  }

  function generate() {
    if (!SIMULATED || S.busy) return;
    var type = (document.querySelector('input[name="cp-type"]:checked') || {}).value;
    var goal = $('cp-goal').value.trim();
    if (!type) { setMsg('cp-gen-msg', t('genNeedType'), 'err'); var f = document.querySelector('input[name="cp-type"]'); if (f) f.focus(); return; }
    if (!goal) { setMsg('cp-gen-msg', t('genNeedGoal'), 'err'); $('cp-goal').focus(); return; }
    var btn = $('cp-gen'); S.busy = true; btn.disabled = true; btn.querySelector('span').textContent = t('genBusy'); setMsg('cp-gen-msg', '');
    var page = S.pages.filter(function (p) { return p.slug === S.slug; })[0] || {};
    var biz = page.slug ? pageName(page) : '';
    req('POST', '/preview/campaigns/sample-text', { type: type, goal: goal, offer: $('cp-offer').value.trim() || undefined, tone: (document.querySelector('input[name="cp-tone"]:checked') || {}).value, bizName: biz || undefined, lang: LANG })
      .then(function (b) {
        if (!b || b.preview !== true || b.aiUsed !== false) throw Object.assign(new Error('unconfirmed'), { safety: true });
        $('cp-title').value = String(b.title || '').slice(0, TITLE_MAX); $('cp-body').value = String(b.body || '').slice(0, MESSAGE_MAX);
        counter('cp-title'); counter('cp-body'); preview(); invalidateSummary();
        setMsg('cp-gen-msg', t('genDone'), 'ok');
      })
      .catch(function (e) { setMsg('cp-gen-msg', e && e.safety ? t('errSafety') : errText(e), 'err'); })
      .then(function () { S.busy = false; btn.disabled = false; btn.querySelector('span').textContent = t('gen'); });
  }

  // Both steps call the preview dry run; the page shows a result only if the server confirms it sent nothing.
  function dryRun(slug, m) {
    return req('POST', '/preview/campaigns/' + encodeURIComponent(slug) + '/dry-run', m).then(function (b) {
      if (!b || b.dryRun !== true || b.sentAnything !== false || !b.wouldReach) throw Object.assign(new Error('unconfirmed'), { safety: true });
      return b;
    });
  }
  function check() {
    if (!SIMULATED || S.busy) return;
    var m = message(); if (m.error) { setMsg('cp-send-msg', m.error, 'err'); $(m.focus).focus(); return; }
    var btn = $('cp-check'); S.busy = true; btn.disabled = true; btn.textContent = t('checking'); setMsg('cp-send-msg', '');
    var ctx = { ver: S.ver, slug: S.slug, m: m };
    dryRun(ctx.slug, m).then(function (b) {
      if (!same(ctx)) { setMsg('cp-send-msg', t('stale'), 'err'); return; }
      var w = b.wouldReach, ex = (b.excluded && b.excluded.emailUnsubscribed) || 0, s = $('cp-summary');
      s.innerHTML = '<h3 id="cp-sum-h" tabindex="-1">' + t('sumH') + '</h3><p>' + (w.total ? t('sumP') : t('sumZero')) + '</p>' +
        '<dl class="cp-sum">' + row(t('chEmail'), w.email) + row(t('chWeb'), w.webPush) + row(t('chWallet'), w.wallet) + '<div class="cp-sum-total"><dt>' + t('total') + '</dt><dd>' + fmt(w.total) + '</dd></div></dl><p class="cp-hint" id="cp-ch-note">' + t('chNote') + '</p>' +
        (ex ? '<p class="cp-hint">' + t('excl', { n: fmt(ex) }) + '</p>' : '') +
        '<div class="cp-sum-acts"><button type="button" class="qds-btn qds-btn--lg qds-btn--primary qds-btn--full" id="cp-send">' + t('send') + '</button>' +
        '<button type="button" class="qds-btn qds-btn--md qds-btn--secondary qds-btn--full" id="cp-edit">' + t('edit') + '</button></div>';
      s.hidden = false; btn.hidden = true; $('cp-sum-h').focus();
      $('cp-send').addEventListener('click', function () { send(ctx); });
      $('cp-edit').addEventListener('click', function () { invalidateSummary(); $('cp-title').focus(); });
    }).catch(function (e) { setMsg('cp-send-msg', e && e.safety ? t('errSafety') : errText(e), 'err'); })
      .then(function () { S.busy = false; btn.disabled = false; btn.textContent = t('check'); });
  }
  function row(label, n) { return '<div><dt>' + label + '</dt><dd>' + fmt(n) + '</dd></div>'; }
  function send(ctx) {
    if (!SIMULATED || S.busy) return;
    if (!same(ctx)) { invalidateSummary(); setMsg('cp-send-msg', t('stale'), 'err'); return; }
    var m = ctx.m, btn = $('cp-send'); S.busy = true; btn.disabled = true; btn.textContent = t('sending');
    dryRun(ctx.slug, m).then(function (b) {
      if (!same(ctx)) { invalidateSummary(); setMsg('cp-send-msg', t('stale'), 'err'); return; }
      S.simulated.unshift({ slug: ctx.slug, title: m.title, message: m.message, total: b.wouldReach.total, at: new Date() });
      invalidateSummary(); simList();
      setMsg('cp-send-msg', t('resOk', { n: fmt(b.wouldReach.total) }), 'ok');
      $('cp-check').focus();
    }).catch(function (e) { setMsg('cp-send-msg', e && e.safety ? t('errSafety') : errText(e), 'err'); btn.disabled = false; btn.textContent = t('send'); })
      .then(function () { S.busy = false; });
  }

  function bind() {
    $('cp-page').addEventListener('change', function (e) { selectPage(e.target.value); });
    document.querySelectorAll('input[name="cp-mode"]').forEach(function (r) { r.addEventListener('change', function () { setMode(r.value); }); });
    ['cp-title', 'cp-body'].forEach(function (id) { $(id).addEventListener('input', function () { counter(id); preview(); invalidateSummary(); }); counter(id); });
    $('cp-link').addEventListener('input', function () { invalidateSummary(); $('cp-link-box').classList.remove('qds-input--error'); });
    $('cp-gen').addEventListener('click', generate);
    $('cp-check').addEventListener('click', check);
    // the whole 44 px field box focuses its input, not only the text line
    document.querySelectorAll('#section-cp .qds-input').forEach(function (b) { b.addEventListener('mousedown', function (e) { var c = b.querySelector('.qds-input__control'); if (c && e.target !== c) { e.preventDefault(); c.focus(); } }); });
  }

  function blockedNotice(root) {
    root.innerHTML = '<header class="cp-head"><h1>' + t('h') + '</h1></header><div class="cp-routing" role="alert"></div>';
    var box = root.querySelector('.cp-routing'), a = document.createElement('a');
    box.textContent = t('blocked') + ' '; a.href = PREVIEW_PAGE; a.textContent = t('blockedLink'); box.appendChild(a);
  }

  // ── start: nothing is requested before there is a signed-in owner, and nothing at all on a blocked address ──
  window.initCampaigns = function () {
    var root = $('cp-root'), main = $('section-cp');
    if (ROUTING.blocked) { blockedNotice(root); main.setAttribute('aria-busy', 'false'); return; }
    window.Clerk.load().then(function () {
      if (!window.Clerk.user) { window.location.href = 'login.html?redirect=' + encodeURIComponent('campaigns.html' + location.search + location.hash); return; }
      S.token = function () { return window.Clerk.session.getToken(); };
      var qs = new URLSearchParams(location.search);
      if (location.hash === '#push') S.mode = 'push';
      Promise.all([req('GET', '/deals/pages'), req('GET', '/loyalty/subscribers/summary').catch(function () { return null; })]).then(function (r) {
        S.pages = (r[0] && Array.isArray(r[0].pages) ? r[0].pages : []).filter(function (p) { return p && p.slug; });
        S.summary = r[1];
        main.setAttribute('aria-busy', 'false');
        if (!S.pages.length) { root.innerHTML = '<header class="cp-head"><h1>' + t('h') + '</h1></header><section class="qds-surface qds-surface--default qds-surface--padding-md cp-card"><h2>' + t('noPages') + '</h2><p>' + t('noPagesP') + '</p></section>'; return; }
        root.innerHTML = shell(); bind();
        var want = qs.get('page'), has = S.pages.some(function (p) { return p.slug === want; });
        var slug = has ? want : S.pages[0].slug; $('cp-page').value = slug; selectPage(slug);
      }).catch(function (e) {
        main.setAttribute('aria-busy', 'false');
        root.innerHTML = '<header class="cp-head"><h1>' + t('h') + '</h1></header><p class="cp-msg cp-msg--err" role="alert">' + (e && e.status === 401 ? t('errAuth') : t('loadErr')) + '</p>' +
          '<button type="button" class="qds-btn qds-btn--md qds-btn--secondary" onclick="location.reload()">' + t('retry') + '</button>';
      });
    });
  };
})();
