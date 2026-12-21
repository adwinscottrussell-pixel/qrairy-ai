// QRAIVY Loyalty page (loyalty.html, AV2-4A): programs, rewards, staff PIN, customers.
//
// The part between BEGIN and END is the Loyalty code of dashboard.html with exactly the edits listed
// in backend/tests/helpers/loyaltyPort.js; tests/loyaltyPage.test.js fails on any other difference.
// This page's own code (server choice, texts, sign-in) is outside that part.

// ── Which server this page may talk to ──
// Only from js/deals-routing.js (default deny): production on www.qraivy.com, the isolated preview
// server on deals-preview, a local test server on localhost, none anywhere else. There is no fallback:
// if the preview server is unavailable the page shows an error. A blocked address gets one no request
// can leave through (not even a relative one).
var LY_ROUTING = window.QRAIVY_DEALS_ROUTING || { mode: 'unknown-host', blocked: true, api: '' };
var API_BASE = LY_ROUTING.blocked ? 'about:blank#qraivy-api-blocked' : LY_ROUTING.api;
// The server always writes stamp, redeem and card links with the live address. They are shown only on
// the live site; a preview must never send a customer to it.
var LY_LINKS_LIVE = LY_ROUTING.mode === 'production';

// ── BEGIN: Loyalty code of dashboard.html (tests/helpers/loyaltyPort.js) ──
function _lyFixAddBtn() { var b=document.getElementById("ly-add-prog-btn"); if(b) b.href="loyalty-setup.html?lang="+(localStorage.getItem("qraivy_lang")||"en"); }
function loadLoyaltyDashboard() {
  try {
    if (window.Clerk && window.Clerk.session) {
      window.Clerk.session.getToken().then(function(t) {
        _lyFixAddBtn(); _doLoadLoyalty(t ? { "Authorization": "Bearer " + t } : {});
      });
      return;
    }
  } catch(_) {}
  _doLoadLoyalty({});
}

function _doLoadLoyalty(headers) {
  var list = document.getElementById("ly-pages-list");
  if (!list) return;
  list.innerHTML = "<div class=\"state-loading\">" + _lyT("loy_loading") + "</div>";
  fetch(API_BASE + "/loyalty/programs?_=" + Date.now(), { headers: headers })
    .then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function(data) {
      var programs = (data && data.programs) || [];
      window._lyLast = programs;
      _lyRender(list, programs);
    })
    .catch(function() {
      list.innerHTML = "<div class=\"empty-state compact\"><div class=\"empty-title\">" + _lyT("loy_error") + "</div></div>";
    });
}

// Text for the current language (dashboard _t via window.qraivyT)
function _lyT(k) { return window.qraivyT ? window.qraivyT(k) : k; }

function _lyRender(list, programs) {
  if (!programs.length) {
    list.innerHTML = "<div class=\"empty-state\"><div class=\"empty-icon\">🎟</div><div class=\"empty-title\">" + _lyT("loy_empty") + "</div><a class=\"empty-cta\" href=\"loyalty-setup.html\">" + _lyT("loy_setup_cta") + "</a></div>";
    return;
  }
  list.innerHTML = "";
  programs.forEach(function(p) { list.appendChild(_lyBuildCard(p)); });
}

// Language switch: re-render visible cards from the last response (no refetch)
window._lyRerender = function() {
  var sec = document.getElementById("section-loyalty");
  var list = document.getElementById("ly-pages-list");
  if (!sec || sec.style.display === "none" || !list || !window._lyLast) return;
  _lyRender(list, window._lyLast);
};

// Convert hex color to rgba string
function _lyRgba(hex, alpha) {
  hex = (hex || "#ff5a1f").replace("#", "");
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  var r = parseInt(hex.substring(0,2), 16);
  var g = parseInt(hex.substring(2,4), 16);
  var b = parseInt(hex.substring(4,6), 16);
  if (isNaN(r)||isNaN(g)||isNaN(b)) { r=255; g=90; b=31; }
  return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
}

// Visual card preview — mirrors the customer loyalty card
function _lyCardPreview(p, color) {
  var _lang = localStorage.getItem("qraivy_lang") || "en";
  color = color || p.color || "#ff5a1f";
  var goal = p.stampGoal || 10;
  var circles = "";
  for (var i = 0; i < goal; i++) {
    if (i < p.currentStamps) {
      circles += "<div class='ly-stamp' style='background:" + _lyRgba(color,0.85) + ";border-color:" + color + ";'>✓</div>";
    } else {
      circles += "<div class='ly-stamp'></div>";
    }
  }
  return "<div id='ly-preview-" + p.id + "' class='ly-preview' style='border:1px solid " + _lyRgba(color,0.3) + ";'>" +
    "<div style='position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg," + color + ",transparent);'></div>" +
    "<div class='ly-preview-name'>" + _lyEsc(p.businessName || p.slug) + "</div>" +
    "<div class='ly-preview-sub'>" + (_lang==="de" ? "Sammle " + goal + " Stempel — erhalte " : "Collect " + goal + " stamps — get a ") + _lyEsc(p.rewardText || _lyT("loy_free_item")) + "</div>" +
    "<div class='ly-stamps'>" + circles + "</div>" +
    "<div class='ly-preview-foot'>" +
      "<div>" + _lyT("loy_progress").replace("{c}", p.currentStamps).replace("{n}", goal) + "</div>" +
      (!LY_LINKS_LIVE ? "" : "<a href='https://qraivy.com/lp/card/" + _lyEsc(p.slug) + "' target='_blank' style='color:" + color + ";'>"+ (_lang==="de"?"Karte ansehen":"View card") +" ↗</a>") +
    "</div>" +
  "</div>";
}

function _lyBuildCard(p) {
  var _lang = localStorage.getItem("qraivy_lang") || "en";
  // Store program data for live color preview
  if (!window._lyPrograms) window._lyPrograms = {};
  window._lyPrograms[p.id] = p;

  var el = document.createElement("div");
  el.id = "ly-card-" + p.id;
  var pct = p.stampGoal ? Math.min(100, Math.round(p.currentStamps / p.stampGoal * 100)) : 0;
  var color = p.color || "#ff5a1f";
  var badgeClass, badgeTxt;
  if (!p.hasLoyaltyConfig) {
    badgeClass = "badge-ai";
    badgeTxt = "<span data-i18n='loy_not_setup'>" + _lyT("loy_not_setup") + "</span>";
  } else if (p.status === "active") {
    badgeClass = "badge-success";
    badgeTxt = "<span data-i18n='loy_active'>" + _lyT("loy_active") + "</span>";
  } else {
    badgeClass = "badge-free";
    badgeTxt = "<span data-i18n='loy_paused'>" + _lyT("loy_paused") + "</span>";
  }
  el.className = "panel";
  var goalOpts = [5,8,10,12,15].map(function(n) {
    return "<option value=\"" + n + "\"" + (n === p.stampGoal ? " selected" : "") + ">" + _lyT("loy_stamps_n").replace("{n}", n) + "</option>";
  }).join("");

  var h = "";
  // Header
  h += "<div class=\"panel-hdr\">";
  h +=   "<div>";
  h +=     "<div class=\"panel-title\">" + _lyEsc(p.businessName || p.slug) + "</div>";
  h +=     "<div class=\"ly-card-sub\">";
  h +=       p.hasLoyaltyConfig ? _lyT("loy_reward_after").replace("{n}", p.stampGoal).replace("{reward}", function() { return _lyEsc(p.rewardText || _lyT("loy_free_item")); }) : _lyT("loy_not_configured");
  h +=     "</div>";
  h +=   "</div>";
  h +=   "<span class=\"badge " + badgeClass + "\">" + badgeTxt + "</span>";
  h += "</div>";
  h += "<div class=\"panel-body\">";

  if (p.hasLoyaltyConfig) {
    // Visual card preview (uses program color)
    h += _lyCardPreview(p, color);
    // Stats
    h += "<div class=\"ly-stats\">";
    h += _lyStat(_lang==="de"?"Aktuell":"Current", p.currentStamps, color);
    h += _lyStat(_lang==="de"?"Gesamt":"All-time", p.totalStampsIssued, "#f0f4f8");
    h += _lyStat(_lang==="de"?"Eingelöst":"Redeemed", p.rewardsRedeemed, "#f0f4f8");
    h += "</div>";
    // Progress bar
    h += "<div class=\"ly-progress\">";
    h += "<div style=\"background:" + color + ";width:" + pct + "%;\"></div></div>";
    // QR + NFC URL + actions
    h += "<div class=\"ly-url-row\">";
    h +=   "<div class=\"ly-qr\">";
    if (LY_LINKS_LIVE && p.nfcUrl) {
      h += "<img src=\"https://api.qrserver.com/v1/create-qr-code/?size=68x68&data=" + encodeURIComponent(p.nfcUrl) + "\" style=\"width:68px;height:68px;\">";
    }
    h +=   "</div>";
    h +=   "<div class=\"ly-url-body\">";
    h +=     "<div class=\"ly-url-text\">" + (LY_LINKS_LIVE ? _lyEsc(p.nfcUrl || "—") : "<span class=\"ly-note\">" + _lyT("loy_preview_links") + "</span>") + "</div>";
    h +=     "<div class=\"ly-actions\">";
    if (LY_LINKS_LIVE) h += "<button id=\"ly-copybtn-" + p.id + "\" data-url=\"" + _lyEsc(p.nfcUrl || "") + "\" data-id=\"" + p.id + "\" onclick=\"window.copyLoyaltyUrl(this)\" class=\"btn-outline ly-btn\">" + (_lang==="de"?"NFC-URL kopieren":"Copy NFC URL") + "</button>";
    h +=       "<button data-id=\"" + p.id + "\" onclick=\"window.toggleLoyaltyEdit(this)\" class=\"btn-ghost ly-btn\" title=\"" + _lyT("loy_edit_prog") + "\">" + (_lang==="de"?"&#9881; Bearbeiten":"&#9881; Edit") + "</button>";
    h +=     "</div>";
    h +=   "</div>";
    h += "</div>";
    // Second physical NFC tag — staff tap a customer's phone on this to redeem their reward
    if (LY_LINKS_LIVE && p.redeemUrl) {
      h += "<div class=\"ly-url-row\">";
      h +=   "<div class=\"ly-qr\">";
      h +=     "<img src=\"https://api.qrserver.com/v1/create-qr-code/?size=68x68&data=" + encodeURIComponent(p.redeemUrl) + "\" style=\"width:68px;height:68px;\">";
      h +=   "</div>";
      h +=   "<div class=\"ly-url-body\">";
      h +=     "<div class=\"ly-url-text\">" + _lyEsc(p.redeemUrl) + "</div>";
      h +=     "<button data-url=\"" + _lyEsc(p.redeemUrl) + "\" onclick=\"window.copyLoyaltyUrl(this)\" class=\"btn-outline ly-btn ly-redeem\" style=\"width:100%;\">" + (_lang==="de"?"🎁 Einlöse-URL kopieren":"🎁 Copy Redeem URL") + "</button>";
      h +=   "</div>";
      h += "</div>";
    }
    // Staff stamp scanner — links to the camera-based scanner page
    h += "<a href=\"stamp-scanner.html?slug=" + encodeURIComponent(p.slug) + "\" class=\"btn-outline ly-btn ly-scan\">📷 " + (_lang==="de"?"Kunden-Pass scannen & stempeln":"Scan customer pass to stamp") + "</a>";
    // Inline edit panel
    h += "<div id=\"ly-edit-" + p.id + "\" class=\"ly-edit\" style=\"display:none;\">";
    h +=   "<div class=\"ly-edit-title\">" + _lyT("loy_edit_prog") + "</div>";
    h +=   "<div class=\"ly-edit-row\">";
    h +=     "<input id=\"ly-er-" + p.id + "\" value=\"" + _lyEsc(p.rewardText || "") + "\" placeholder=\"" + _lyT("loy_reward_ph") + "\" class=\"ly-input\" />";
    h +=     "<select id=\"ly-eg-" + p.id + "\" class=\"ly-input\">" + goalOpts + "</select>";
    h +=   "</div>";
    h +=   "<div style=\"margin-bottom:12px;\"><label>" + _lyT("loy_pin_label") + "</label>";
    h +=   "<div class=\"ly-edit-row\" style=\"margin-bottom:0;\">";
    h +=     "<input id=\"ly-pin-" + p.id + "\" type=\"number\" min=\"1000\" max=\"999999\" placeholder=\"" + _lyT("loy_pin_ph") + "\" class=\"ly-input\" />";
    h +=     "<button data-id=\"" + p.id + "\" data-slug=\"" + _lyEsc(p.slug) + "\" onclick=\"window.saveStaffPin(this)\" class=\"btn-outline ly-btn\" style=\"white-space:nowrap;\">" + _lyT("loy_set_pin") + "</button>";
    h +=   "</div><span id=\"ly-pin-status-" + p.id + "\" class=\"ly-ok\">" + _lyT("loy_pin_saved") + "</span></div>";
    h +=   "<div class=\"ly-actions\" style=\"align-items:center;\">";
    h +=     "<button data-id=\"" + p.id + "\" onclick=\"window.saveLoyaltyEdit(this)\" class=\"btn-primary ly-btn\" style=\"flex:0 0 auto;min-width:0;\">" + _lyT("loy_save") + "</button>";
    h +=     "<button data-id=\"" + p.id + "\" data-status=\"" + (p.status || "active") + "\" onclick=\"window.toggleLoyaltyStatus(this)\" class=\"btn-outline ly-btn\" style=\"flex:0 0 auto;min-width:0;\">" + (p.status === "active" ? "<span data-i18n='loy_pause'>" + _lyT("loy_pause") + "</span>" : "<span data-i18n='loy_activate'>" + _lyT("loy_activate") + "</span>") + "</button>";
    h +=     "<span id=\"ly-saved-" + p.id + "\" class=\"ly-ok\">" + _lyT("loy_saved") + "</span>";
    h +=   "</div>";
    h += "</div>";
  } else {
    h += "<div class=\"ly-unconfigured\">";
    h +=   "<a href=\"loyalty-setup.html\" class=\"btn-primary ly-btn\">" + (_lang==="de"?"+ Treueprogramm aktivieren":"+ Enable loyalty for this page") + "</a>";
    h += "</div>";
  }

  // STEP3_CUST_LIST: customer list section
  if (p.hasLoyaltyConfig) {
    h += "<div class=\"ly-cust\">";
    h += "<button data-id=\"" + p.id + "\" onclick=\"window.loadCustList(this)\"" +
         " class=\"btn-ghost ly-btn ly-cust-toggle\">" +
         "&#128101; " + (_lang==="de"?"Kunden":"Customers") + "</button>";
    h += "<div id=\"cust-list-" + p.id + "\" style=\"display:none;\"></div>";
    h += "</div>";
  }
  h += "</div>";
  el.innerHTML = h;
  return el;
}

function _lyStat(label, val, color) {
  return "<div class=\"kpi-card\">" +
    "<div class=\"kpi-val\" style=\"color:" + color + ";\">" + val + "</div>" +
    "<div class=\"kpi-lbl\">" + label + "</div>" +
  "</div>";
}

function _lyEsc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

window.saveStaffPin = async function(btn) {
  var id = btn.dataset.id;
  var slug = btn.dataset.slug;
  var input = document.getElementById('ly-pin-' + id);
  var status = document.getElementById('ly-pin-status-' + id);
  var pin = (input && input.value || '').trim();
  if(!pin || pin.length < 4) { alert(_lyT('loy_pin_short')); return; }
  btn.disabled = true;
  try {
    var tok = await window.Clerk.session.getToken();
    var res = await fetch(API_BASE + '/lp/staff-pin/' + encodeURIComponent(slug), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok },
      body: JSON.stringify({ pin: pin })
    });
    var d = await res.json();
    if(res.ok && d.ok) {
      if(status) { status.style.display='inline'; setTimeout(function(){ status.style.display='none'; }, 2500); }
      if(input) input.value = '';
    } else {
      alert((window.QRAIVY_LANGUAGE !== 'de' && d.error) || _lyT('loy_pin_failed'));
    }
  } catch(e) { alert(window.QRAIVY_LANGUAGE === 'de' ? _lyT('loy_pin_failed') : 'Error: ' + e.message); }
  btn.disabled = false;
};

window.copyLoyaltyUrl = function(btn) {
  var url = btn.dataset.url;
  if (!url) return;
  navigator.clipboard.writeText(url).then(function() {
    var orig = btn.textContent;
    btn.textContent = _lyT("loy_copied");
    btn.style.color = "#22c55e";
    btn.style.borderColor = "rgba(34,197,94,0.3)";
    setTimeout(function() { btn.textContent = orig; btn.style.color = ""; btn.style.borderColor = ""; }, 2000);
  }).catch(function() {});
};

window.toggleLoyaltyEdit = function(btn) {
  var id = btn.dataset.id;
  var panel = document.getElementById("ly-edit-" + id);
  if (panel) panel.style.display = panel.style.display === "none" ? "" : "none";
};

window.saveLoyaltyEdit = function(btn) {
  var id = btn.dataset.id;
  var reward = (document.getElementById("ly-er-" + id) || {}).value || "";
  var goal = parseInt((document.getElementById("ly-eg-" + id) || {}).value || 10);
  try {
    window.Clerk.session.getToken().then(function(t) {
      var body = { rewardName: reward, goal: goal };
      fetch(API_BASE + "/loyalty/programs/" + id, {
        method: "PUT",
        headers: { "Authorization": "Bearer " + t, "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function(r) { return r.json(); }).then(function(d) {
        if (d.program) {
          if (window._lyPrograms) window._lyPrograms[id] = d.program;
          var saved = document.getElementById("ly-saved-" + id);
          if (saved) { saved.style.display = "inline"; setTimeout(function() { saved.style.display = "none"; }, 2000); }
          var card = document.getElementById("ly-card-" + id);
          if (card) card.replaceWith(_lyBuildCard(d.program));
        }
      }).catch(function() {});
    });
  } catch(e) {}
};

window.toggleLoyaltyStatus = function(btn) {
  var id = btn.dataset.id;
  var cur = btn.dataset.status;
  var newStatus = cur === "active" ? "paused" : "active";
  try {
    window.Clerk.session.getToken().then(function(t) {
      fetch(API_BASE + "/loyalty/programs/" + id + "/status", {
        method: "PATCH",
        headers: { "Authorization": "Bearer " + t, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      }).then(function(r) { return r.json(); }).then(function(d) {
        if (d.program) {
          var card = document.getElementById("ly-card-" + id);
          if (card) card.replaceWith(_lyBuildCard(d.program));
        }
      }).catch(function() {});
    });
  } catch(e) {}
};

window.loadCustList = function(btn) {
  var id = btn.dataset.id;
  var container = document.getElementById("cust-list-" + id);
  if (!container) return;
  // Toggle off
  if (container.style.display !== "none") {
    container.style.display = "none";
    btn.innerHTML = "<span data-i18n='loy_customers'>" + _lyT("loy_customers") + "</span>";
    return;
  }
  btn.innerHTML = "&#128101; " + _lyT("loy_loading");
  try {
    window.Clerk.session.getToken().then(function(t) {
      fetch(API_BASE + "/loyalty/programs/" + id + "/customers", {
        headers: { "Authorization": "Bearer " + t }
      }).then(function(r) { return r.json(); }).then(function(d) {
        var custs = d.customers || [];
        btn.innerHTML = "&#128101; " + _lyT(custs.length === 1 ? "loy_cust_1" : "loy_cust_n").replace("{n}", custs.length);
        if (!custs.length) {
          container.innerHTML = "<div class=\"state-empty\">" + _lyT("loy_cust_none") + "</div>";
          container.style.display = "block";
          return;
        }
        var rows = "";
        custs.forEach(function(c) {
          var icon = c.hasWallet ? "&#128179;" : "&#128100;";
          var reward = c.rewardReady ? " <span style=\"color:#22c55e;\">&#10003; " + _lyT("loy_ready") + "</span>" : "";
          var when = c.lastStampAt ? new Date(c.lastStampAt).toLocaleDateString(window.QRAIVY_LANGUAGE === "de" ? "de-DE" : undefined) : "—";
          var prog = c.stampCount + "/" + c.goal;
          rows += "<tr>" +
            "<td><span style=\"font-size:.85rem;margin-right:8px;\">" + icon + "</span>" + _lyEsc(c.maskedId) + "</td>" +
            "<td><span style=\"color:var(--dashboard-accent);font-weight:700;\">" + prog + "</span>" + reward + "</td>" +
            "<td>" + when + "</td>" +
          "</tr>";
        });
        container.innerHTML =
          "<div class=\"data-table-wrap\"><table class=\"data-table\">" +
          "<thead><tr><th>" + _lyT("loy_col_customer") + "</th><th>" + _lyT("loy_col_stamps") + "</th><th>" + _lyT("loy_col_date") + "</th></tr></thead>" +
          "<tbody>" + rows + "</tbody></table></div>";
        container.style.display = "block";
      }).catch(function() { btn.innerHTML = _lyT("loy_customers"); });
    });
  } catch(e) { btn.innerHTML = _lyT("loy_customers"); }
};
// ── END: Loyalty code of dashboard.html ──

// ── Texts (same as dashboard.html, plus this page's own) ──
(function () {
  var T = {
    en: {
      loy_title: '🎟 Loyalty Programs', loy_add_prog: '+ Add program',
      loy_gdpr: 'Anonymous stamp tracking — GDPR compliant',
      loy_not_setup: 'not set up', loy_active: '● active', loy_paused: '⏸ paused',
      loy_edit_prog: 'Edit program',
      loy_save: 'Save', loy_pause: 'Pause', loy_activate: 'Activate',
      loy_copy_nfc: 'Copy NFC URL', loy_redeem: '🎁 Redeem', loy_customers: '👥 Customers',
      loy_enable: '+ Enable loyalty for this page', loy_loading: 'Loading…',
      loy_empty: 'No loyalty programs yet.',
      loy_setup_cta: 'Set one up →', loy_not_configured: 'Loyalty not configured',
      loy_reward_after: '{reward} after {n} stamps', loy_free_item: 'Free item', loy_stamps_n: '{n} stamps',
      loy_progress: '{c} of {n} stamps collected', loy_error: 'Error loading loyalty data.',
      loy_reward_ph: 'Reward name', loy_pin_label: 'Staff PIN (4-6 digits)', loy_pin_ph: 'e.g. 1234',
      loy_set_pin: 'Set PIN', loy_pin_saved: '✓ PIN saved', loy_saved: '✓ Saved',
      loy_col_customer: 'CUSTOMER', loy_col_stamps: 'STAMPS', loy_col_date: 'DATE',
      loy_pin_short: 'PIN must be at least 4 digits.', loy_pin_failed: 'Failed to save PIN', loy_copied: '✓ Copied!',
      loy_cust_1: '{n} customer', loy_cust_n: '{n} customers', loy_cust_none: 'No customers yet', loy_ready: 'Ready',
      loy_preview_links: 'Stamp, redeem and card links are switched off in this preview because they open the live site.',
      loy_blocked: 'Loyalty is not available at this address. Nothing was loaded or changed.',
      loy_blocked_link: 'Open the Loyalty preview'
    },
    de: {
      loy_title: '🎟 Treueprogramme', loy_add_prog: '+ Programm hinzufügen',
      loy_gdpr: 'Anonymes Stempel-Tracking — DSGVO-konform',
      loy_not_setup: 'nicht eingerichtet', loy_active: '● aktiv', loy_paused: '⏸ pausiert',
      loy_edit_prog: 'Programm bearbeiten',
      loy_save: 'Speichern', loy_pause: 'Pausieren', loy_activate: 'Aktivieren',
      loy_copy_nfc: 'NFC-URL kopieren', loy_redeem: '🎁 Einlösen', loy_customers: '👥 Kunden',
      loy_enable: '+ Treue für diese Seite aktivieren', loy_loading: 'Wird geladen…',
      loy_empty: 'Noch keine Treueprogramme.',
      loy_setup_cta: 'Jetzt einrichten →', loy_not_configured: 'Treueprogramm nicht eingerichtet',
      loy_reward_after: '{reward} nach {n} Stempeln', loy_free_item: 'Gratis-Artikel', loy_stamps_n: '{n} Stempel',
      loy_progress: '{c} von {n} Stempeln gesammelt', loy_error: 'Treuedaten konnten nicht geladen werden.',
      loy_reward_ph: 'Name der Belohnung', loy_pin_label: 'Mitarbeiter-PIN (4–6 Ziffern)', loy_pin_ph: 'z. B. 1234',
      loy_set_pin: 'PIN festlegen', loy_pin_saved: '✓ PIN gespeichert', loy_saved: '✓ Gespeichert',
      loy_col_customer: 'KUNDE', loy_col_stamps: 'STEMPEL', loy_col_date: 'DATUM',
      loy_pin_short: 'Die PIN muss mindestens 4 Ziffern haben.', loy_pin_failed: 'Die PIN konnte nicht gespeichert werden.', loy_copied: '✓ Kopiert!',
      loy_cust_1: '{n} Kunde', loy_cust_n: '{n} Kunden', loy_cust_none: 'Noch keine Kunden', loy_ready: 'Bereit',
      loy_preview_links: 'Stempel-, Einlöse- und Karten-Links sind in dieser Vorschau ausgeschaltet, weil sie die Live-Website öffnen.',
      loy_blocked: 'Treueprogramme sind unter dieser Adresse nicht verfügbar. Es wurde nichts geladen oder geändert.',
      loy_blocked_link: 'Treueprogramm-Vorschau öffnen'
    }
  };
  var lang = window.QRAIVY_LANGUAGE === 'de' ? 'de' : 'en';
  window.qraivyT = function (key) { return T[lang][key] !== undefined ? T[lang][key] : (T.en[key] !== undefined ? T.en[key] : key); };

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (T[lang][k] !== undefined) el.textContent = T[lang][k];
    });
    if (!LY_ROUTING.blocked) return;
    var add = document.getElementById('ly-add-prog-btn'); if (add) add.style.display = 'none';
    var box = document.getElementById('ly-routing-notice');
    var a = document.createElement('a');
    a.href = 'https://deals-preview.qraivy.com/loyalty.html';
    a.textContent = window.qraivyT('loy_blocked_link');
    box.textContent = window.qraivyT('loy_blocked') + ' ';
    box.appendChild(a);
    box.hidden = false;
  });
})();

// ── Sign-in gate (navigation, account menu and sign-out: js/admin-v2/shell.js) ──
// Nothing is requested before there is a signed-in owner, and nothing at all on a blocked address.
async function initLoyalty() {
  if (LY_ROUTING.blocked) return;
  await window.Clerk.load();
  await new Promise(function (r) { setTimeout(r, 400); });
  if (!window.Clerk.user) { window.location.href = 'login.html?redirect=loyalty.html'; return; }
  loadLoyaltyDashboard();
}
