/*
 * preview-campaign-guard.js — AV2-4C-SAFETY-01
 *
 * On the two preview sites only (admin-preview.qraivy.com, deals-preview.qraivy.com) the old
 * Campaigns, Push and Subscribers screens would reach the production server: a Send there would
 * notify real customers, and opening Campaigns can create stamp codes (GET /loyalty/programs).
 * Loaded first on every page that has such a screen. On these two hosts it:
 *   1. refuses every Campaigns / Push / Subscriber / Loyalty-program request before it leaves the
 *      browser (fetch, XMLHttpRequest, sendBeacon), to any server;
 *   2. replaces those screens with a bilingual notice.
 * AV2-4C: the notice's button opens Campaigns & Push, the isolated preview page (dry-run sending, no AI).
 * It sets QraivyPreviewCampaignGuard.ready only when all of this is in place. The inline fail-safe
 * right after this script on every page stops the page on these two hosts when ready is not set
 * (file missing, 404, blocked, syntax error, or an error while starting).
 * Every other host, production included: does nothing at all.
 */
(function (root) {
  var HOSTS = { 'admin-preview.qraivy.com': 'https://deals-preview.qraivy.com/campaigns.html', 'deals-preview.qraivy.com': '/campaigns.html' };
  var BLOCKED = [
    /^\/lp\/push(?:\/|$)/,              // send, device count, history
    /^\/loyalty\/campaign(?:\/|$)/,     // paid AI text generation
    /^\/loyalty\/subscribers(?:\/|$)/,  // push audience summary and details
    /^\/lp\/subscribers(?:\/|$)/,       // e-mail subscriber list
    /^\/wallet\/push(?:\/|$)/,          // manual Wallet push
    /^\/loyalty\/programs(?:\/|$)/      // program list: creates stamp codes in production
  ];
  function blocked(url) {
    var u;
    try { u = new URL(String(url), root.location.href); } catch (e) { return false; }
    var p = u.pathname.toLowerCase().replace(/\/{2,}/g, '/');
    try { p = decodeURIComponent(p).toLowerCase(); } catch (e) { /* keep the raw path */ }
    for (var i = 0; i < BLOCKED.length; i++) if (BLOCKED[i].test(p)) return true;
    return false;
  }

  var TEXT = {
    en: { label: 'Preview safety', title: 'Campaigns and Push are paused in this preview',
      body: 'This preview must not send messages to real customers. Campaigns, push notifications and subscriber lists are switched off on this screen. Use the separate Campaigns & Push preview instead.',
      saved: 'Nothing was sent or saved.', back: 'Open Campaigns & Push' },
    de: { label: 'Vorschau-Schutz', title: 'Kampagnen und Push sind in dieser Vorschau pausiert',
      body: 'Diese Vorschau darf keine Nachrichten an echte Kunden senden. Kampagnen, Push-Benachrichtigungen und Abonnentenlisten sind auf dieser Ansicht ausgeschaltet. Nutzen Sie stattdessen die eigene Vorschau für Kampagnen & Push.',
      saved: 'Es wurde nichts gesendet oder gespeichert.', back: 'Kampagnen & Push öffnen' }
  };
  function lang() {
    var l = null;
    try { l = root.localStorage.getItem('qraivy_lang'); } catch (e) { /* storage off */ }
    l = l || (root.document.documentElement.getAttribute('lang') || '') || (root.navigator.language || '');
    return /^de/i.test(l) ? 'de' : 'en';
  }

  var back = HOSTS[root.location && root.location.hostname];
  var api = { blocked: blocked, TEXT: TEXT, active: !!back };
  root.QraivyPreviewCampaignGuard = api;
  if (!back) return;

  var log = root.__PREVIEW_SAFETY_BLOCKED = [];
  function refuse(kind, method, url) {
    log.push({ kind: kind, method: String(method || 'GET').toUpperCase(), url: String(url) });
    return new TypeError('QRAIVY preview safety: this request is switched off on the preview.');
  }

  // 1. requests
  var nativeFetch = root.fetch;
  if (typeof nativeFetch === 'function') {
    root.fetch = function (input, init) {
      var url = input && typeof input === 'object' && 'url' in input ? input.url : input;
      var method = (init && init.method) || (input && typeof input === 'object' && input.method) || 'GET';
      if (blocked(url)) return Promise.reject(refuse('fetch', method, url));
      return nativeFetch.apply(this, arguments);
    };
  }
  var X = root.XMLHttpRequest && root.XMLHttpRequest.prototype;
  if (X) {
    var open = X.open, send = X.send;
    X.open = function (method, url) {
      this.__pcgBlocked = blocked(url) ? [method, url] : null;
      return open.apply(this, arguments);
    };
    X.send = function () {
      var b = this.__pcgBlocked, xhr = this;
      if (!b) return send.apply(this, arguments);
      refuse('xhr', b[0], b[1]);
      setTimeout(function () { xhr.dispatchEvent(new Event('error')); xhr.dispatchEvent(new Event('loadend')); }, 0);
    };
  }
  if (root.navigator && typeof root.navigator.sendBeacon === 'function') {
    var beacon = root.navigator.sendBeacon;
    root.navigator.sendBeacon = function (url) {
      if (blocked(url)) { refuse('beacon', 'POST', url); return false; }
      return beacon.apply(this, arguments);
    };
  }

  // 2. screens: hidden by CSS from the first paint, whatever opens them (link, ?section=, back, delayed code)
  var SCREENS = '#section-campaigns, #section-subscribers, [data-panel="push"]';
  var css = root.document.createElement('style');
  css.textContent = '#section-campaigns>:not(.pcg-notice),#section-subscribers>:not(.pcg-notice),[data-panel="push"]>:not(.pcg-notice){display:none!important}'
    + '.pcg-notice{box-sizing:border-box;max-width:560px;margin:48px auto;padding:32px 24px;background:#111;border:1px solid rgba(255,255,255,.12);border-radius:12px;color:#f0ece0;font-family:var(--qr-font-ui,Inter,system-ui,sans-serif);text-align:center}'
    + '[data-panel="push"]>.pcg-notice{margin:8px 0;padding:20px 16px}'
    + '.pcg-icon{display:flex;align-items:center;justify-content:center;width:56px;height:56px;margin:0 auto 16px;border-radius:12px;background:rgba(255,90,31,.12);color:#ff5a1f}'
    + '.pcg-icon svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
    + '.pcg-label{font-size:.875rem;font-weight:600;color:#ff7a45;margin:0 0 8px}'
    + '.pcg-title{font-family:var(--qr-font-display,"Space Grotesk",Inter,sans-serif);font-size:1.5rem;line-height:1.3;font-weight:700;margin:0 0 12px;overflow-wrap:break-word}'
    + '[data-panel="push"] .pcg-title{font-size:1.125rem}'
    + '.pcg-notice p{font-size:1rem;line-height:1.5;color:#c8c8c0;margin:0}.pcg-notice p+p{margin-top:8px}'
    + '.pcg-back{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:24px;padding:12px 24px;border-radius:8px;background:#ff5a1f;color:#0a0a0a;font-size:1rem;font-weight:600;text-decoration:none}'
    + '.pcg-back:hover{background:#ff7a45}.pcg-back:focus-visible{outline:3px solid #f0ece0;outline-offset:3px}'
    + '@media(max-width:480px){.pcg-notice{margin:24px 16px;padding:24px 16px}}';
  (root.document.head || root.document.documentElement).appendChild(css);

  function fill(n) {
    var l = lang(), t = TEXT[l];
    if (n.getAttribute('data-lang') === l) return;
    n.setAttribute('data-lang', l); n.setAttribute('lang', l);
    n.textContent = '';
    var add = function (tag, cls, text) { var e = root.document.createElement(tag); e.className = cls; if (text) e.textContent = text; n.appendChild(e); return e; };
    add('div', 'pcg-icon').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>';
    add('p', 'pcg-label', t.label); add('h2', 'pcg-title', t.title); add('p', 'pcg-body', t.body); add('p', 'pcg-saved', t.saved);
    var a = add('a', 'pcg-back', t.back); a.href = back;
  }
  function apply() {
    var list = root.document.querySelectorAll(SCREENS);
    for (var i = 0; i < list.length; i++) {
      var s = list[i], n = s.querySelector(':scope > .pcg-notice');
      if (!n) { n = root.document.createElement('section'); n.className = 'pcg-notice'; n.setAttribute('role', 'note'); n.setAttribute('data-preview-safety', 'campaigns'); s.insertBefore(n, s.firstChild); }
      fill(n);
    }
  }
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', apply); else apply();
  // the page's own language switch: follow it
  root.document.addEventListener('click', function () { setTimeout(apply, 0); }, true);
  root.addEventListener('storage', apply);
  root.addEventListener('pageshow', apply);
  api.ready = true;
})(window);
