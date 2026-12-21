// ============================================================
// walletPreviewNotice.js — "Wallet is off in this preview" (WALLET-E2E-01A)
//
// Staging only: index.js mounts it inside the APP_ENV=staging block, in front of the staging gate.
// It changes how two answers LOOK and never what is allowed:
//   1. The gate refuses /lp/wallet/apple|google/:slug and /lp/card/:slug (404 staging_scope). A browser
//      opening such an address gets a readable page with the same 404; every other caller keeps the JSON.
//      The page is only shown after the gate has refused, so it can never stand in for an open route.
//   2. Customer pages (/lp/:slug, /lp/welcome/:slug) say that Wallet is unavailable, and their Wallet
//      buttons are inactive. The click therefore no longer sets the "already welcomed" mark either.
// Reads and writes no data. Production never loads this file, and the page code itself is unchanged.
// ============================================================
const SLUG = '([A-Za-z0-9][A-Za-z0-9_-]{0,119})';
const REFUSED = new RegExp('^/lp/(?:wallet/(?:apple|google)|card)/' + SLUG + '$');
const CUSTOMER_PAGE = new RegExp('^/lp/(?:welcome/)?' + SLUG + '$');
const CID = /^[A-Za-z0-9_-]{1,120}$/;

const TEXT = {
  en: {
    label: 'Preview mode',
    inline: 'This is a test site. You can’t add a card to Apple Wallet or Google Wallet here.',
    title: 'Wallet is off in this preview',
    body: 'This is a test site. You can’t add a card to Apple Wallet or Google Wallet here.',
    saved: 'Nothing was saved.',
    back: 'Back to the page',
  },
  de: {
    label: 'Vorschau',
    inline: 'Dies ist eine Testseite. Hier kannst du keine Karte zu Apple Wallet oder Google Wallet hinzufügen.',
    title: 'Wallet ist in dieser Vorschau ausgeschaltet',
    body: 'Dies ist eine Testseite. Hier kannst du keine Karte zu Apple Wallet oder Google Wallet hinzufügen.',
    saved: 'Es wurde nichts gespeichert.',
    back: 'Zurück zur Seite',
  },
};

// ?lang=de|en wins, then the browser's first language.
function noticeLang(req) {
  const asked = req.query && req.query.lang;
  if (asked === 'de' || asked === 'en') return asked;
  return /^\s*de\b/i.test(String((req.headers && req.headers['accept-language']) || '')) ? 'de' : 'en';
}

const FONT = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';

// slug has matched SLUG and cid CID, so both are safe in the markup.
function noticePage({ lang, slug, cid }) {
  const t = TEXT[lang];
  const back = '/lp/' + slug + (cid ? '?cid=' + cid : '');
  return '<!DOCTYPE html><html lang="' + lang + '"><head><meta charset="UTF-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
    + '<meta name="robots" content="noindex"><meta name="theme-color" content="#0a0a0a"><title>' + t.title + '</title><style>'
    + '*{box-sizing:border-box;margin:0;padding:0}html{-webkit-text-size-adjust:100%}'
    + 'body{background:#0a0a0a;color:#f0ece0;font-family:' + FONT + ';min-height:100vh;min-height:100dvh;display:flex;align-items:center;justify-content:center;'
    + 'padding:calc(env(safe-area-inset-top) + 24px) 16px calc(env(safe-area-inset-bottom) + 24px)}'
    + 'main{width:100%;max-width:420px;background:#111;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:32px 24px;text-align:center}'
    + '.icon{display:flex;align-items:center;justify-content:center;width:64px;height:64px;margin:0 auto 20px;border-radius:16px;background:rgba(255,90,31,.12);color:#ff5a1f}'
    + '.icon svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
    + '.label{font-size:.875rem;font-weight:600;color:#ff7a45;margin-bottom:8px}'
    + 'h1{font-size:1.5rem;line-height:1.3;font-weight:700;margin-bottom:12px;overflow-wrap:break-word}'
    + 'p{font-size:1rem;line-height:1.5;color:#c8c8c0}p+p{margin-top:8px}'
    + 'a{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:24px;padding:12px 24px;border-radius:8px;background:#ff5a1f;color:#0a0a0a;font-size:1rem;font-weight:600;text-decoration:none}'
    + 'a:hover{background:#ff7a45}a:focus-visible{outline:3px solid #f0ece0;outline-offset:3px}'
    + '</style></head><body data-wallet-preview="off"><main>'
    + '<div class="icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7a2 2 0 0 1 2-2h10v2"/><path d="M20 12h-4a1.5 1.5 0 0 0 0 3h4"/></svg></div>'
    + '<div class="label">' + t.label + '</div><h1>' + t.title + '</h1><p>' + t.body + '</p><p>' + t.saved + '</p>'
    + '<a href="' + back + '">' + t.back + '</a></main>'
    // A Wallet button tapped before this notice existed marked the phone as enrolled although no card
    // was made. Undo that, so the welcome screen is shown again.
    + '<script>try{localStorage.removeItem("wEnr_' + slug + '")}catch(e){}</script></body></html>';
}

const CUSTOMER_CSS = '.qwp-note{box-sizing:border-box;width:100%;margin:0 0 12px;padding:12px 16px;background:#111;color:#f0ece0;border:1px solid rgba(255,255,255,.12);border-left:4px solid #ff5a1f;border-radius:8px;'
  + 'font:400 14px/1.5 ' + FONT + ';text-align:left;overflow-wrap:break-word}.qwp-note strong{display:block;font-weight:700;color:#ff7a45}'
  + '.qwp-note:focus{outline:3px solid #ff5a1f;outline-offset:2px}.qwp-off{opacity:.45!important;cursor:not-allowed!important}.lp-wallet-cta-hint{display:none!important}';

// Runs last in the page, after its own scripts have set up and shown the buttons.
function customerScript(t) {
  return '(function(){var sel=\'[onclick*="addAppleWallet"],[onclick*="addGoogleWallet"],a[href*="/lp/wallet/"]\';'
    + 'var all=document.querySelectorAll(sel);if(!all.length)return;'
    + 'var n=document.createElement("div");n.className="qwp-note";n.id="qwp-note";n.tabIndex=-1;n.setAttribute("role","note");'
    + 'var b=document.createElement("strong");b.textContent=' + JSON.stringify(t.label) + ';n.appendChild(b);n.appendChild(document.createTextNode(' + JSON.stringify(t.inline) + '));'
    + 'var at=all[0].closest(".wallet,.wallet-row,#wallet-btns,.lp-wallet-btns")||all[0];at.parentNode.insertBefore(n,at);'
    + 'function show(){n.scrollIntoView({block:"center"});n.focus({preventScroll:true});}'
    + 'window.addAppleWallet=window.addGoogleWallet=show;'
    + 'for(var i=0;i<all.length;i++){var e=all[i];e.classList.add("qwp-off");e.setAttribute("aria-disabled","true");e.setAttribute("aria-describedby","qwp-note");e.removeAttribute("onmouseover");e.removeAttribute("onmouseout");}'
    + 'document.addEventListener("click",function(ev){var c=ev.target.closest&&ev.target.closest(sel);if(c){ev.preventDefault();ev.stopImmediatePropagation();show();}},true);})();';
}

// The notice follows the language the page itself declares.
function withCustomerNotice(html) {
  const end = html.lastIndexOf('</body>');
  if (end < 0) return html;
  const t = TEXT[/<html[^>]*\blang="de/i.test(html.slice(0, 500)) ? 'de' : 'en'];
  return html.slice(0, end) + '<style>' + CUSTOMER_CSS + '</style><script>' + customerScript(t) + '</script>' + html.slice(end);
}

function walletPreviewNotice(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const refused = REFUSED.exec(req.path);
  if (refused) {
    res.vary('Accept');
    if (!/\btext\/html\b/i.test(String(req.headers.accept || ''))) return next();
    const json = res.json;
    res.json = function (body) {
      res.json = json;
      if (res.statusCode !== 404 || !body || body.code !== 'staging_scope') return json.call(res, body);
      const cid = req.query.cid;
      res.set({ 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.send(noticePage({ lang: noticeLang(req), slug: refused[1], cid: typeof cid === 'string' && CID.test(cid) ? cid : null }));
    };
    return next();
  }
  if (CUSTOMER_PAGE.test(req.path)) {
    const send = res.send;
    res.send = function (body) {
      res.send = send;
      return send.call(res, typeof body === 'string' && res.statusCode === 200 ? withCustomerNotice(body) : body);
    };
  }
  return next();
}

module.exports = { walletPreviewNotice, noticePage, withCustomerNotice, noticeLang, TEXT };
