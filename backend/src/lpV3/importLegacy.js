/**
 * lpV3/importLegacy.js — a V3 DRAFT from an existing (legacy) landing page.
 *
 * Pure and read-only: takes the LandingPage row as loaded, returns
 * { ok, draft, warnings } and writes nothing. The legacy page keeps being
 * served by renderPremiumLP until its owner publishes a V3 version.
 * Anything V3 cannot carry over safely is left out with a warning (for
 * example a logo stored as a data: image, which has to be uploaded again).
 * Pages without an owner (StadtPocket / platform pages) are not eligible.
 * Checkpoint 1: every converted row gets a row id from its place (i_btn01,
 * i_card01, i_web01, ...), so converting the same page twice gives the same draft.
 * Checkpoint 2: the business details a website import stored
 * (sections.businessInfo { address, phone, email, hours }) become a Contact
 * section and an Opening Hours section (the hours text as its note: the days
 * are entered by the owner); values V3 refuses are left out with a warning.
 */
'use strict';
const V3 = require('./core');

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

function parseSections(page) {
  try { return page && page.sections ? (typeof page.sections === 'string' ? JSON.parse(page.sections) : page.sections) || {} : {}; }
  catch (_) { return null; }
}
// Shortens owner text to a field's limit (whole characters), noting it.
function fit(value, max, field, warnings) {
  const s = typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
  const chars = Array.from(s);
  if (chars.length <= max) return s;
  warnings.push({ code: 'shortened', field, max });
  return chars.slice(0, max).join('').trim();
}
// The legacy renderer prefixes "https://" to links without a scheme.
function legacyUrl(u) {
  const s = typeof u === 'string' ? u.trim() : '';
  if (!s) return '';
  return /^https?:/i.test(s) ? s : 'https://' + s;
}
function validLink(target) {
  const probe = V3.validateDesign({ schemaVersion: 1, pages: [{ id: 'start', sections: [] }], footer: { links: [{ label: 'x', target }] } });
  return probe.ok;
}
// Checkpoint 1: a converted row's id from its list and place (1-based): i_btn01, i_card12
function rowIdFor(prefix, n) { return 'i_' + prefix + String(n).padStart(2, '0'); }
// Checkpoint 2: whether V3 accepts this Contact data (phone and email rules are core.js's own)
function validContact(data) {
  return V3.validateDesign({ schemaVersion: 1, pages: [{ id: 'start', sections: [{ id: 's_probe1', type: 'contact', data }] }] }).ok;
}
// Checkpoint 2: sections.businessInfo -> [Contact, Opening Hours] (each only when it has content)
function businessSections(info, language, warnings) {
  if (!info || typeof info !== 'object' || Array.isArray(info)) return [];
  const out = [];
  const text = (v) => (typeof v === 'string' ? v.trim() : '');
  const contact = {};
  const line1 = fit(info.address, 100, 'businessInfo.address', warnings);
  if (line1) contact.address = { line1 };
  const phone = text(info.phone);
  if (phone) { if (validContact({ phone })) contact.phone = phone; else warnings.push({ code: 'contact_phone_dropped' }); }
  const email = text(info.email);
  if (email) { if (validContact({ email })) contact.email = email; else warnings.push({ code: 'contact_email_dropped' }); }
  if (Object.keys(contact).length) {
    out.push({ id: 's_contact', type: 'contact', variant: 'card', data: Object.assign({ title: V3.starter('contact', language).data.title }, contact) });
  }
  // the note is multi-line: each line tidied, empty lines left out, the line breaks kept
  const lines = (typeof info.hours === 'string' ? info.hours : '').split(/\r\n?|\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  let note = lines.join('\n');
  if (Array.from(note).length > 300) { warnings.push({ code: 'shortened', field: 'businessInfo.hours', max: 300 }); note = Array.from(note).slice(0, 300).join('').trim(); }
  if (note) {
    out.push({ id: 's_hours', type: 'openingHours', variant: 'table', data: { title: V3.starter('openingHours', language).data.title, days: [], note } });
    warnings.push({ code: 'opening_hours_as_note' });
  }
  return out;
}
function validImage(url) {
  return V3.validateDesign({ schemaVersion: 1, header: { logo: url }, pages: [{ id: 'start', sections: [] }] }).ok;
}

function importLegacyPage(page, opts = {}) {
  if (!page || typeof page !== 'object') return { ok: false, reason: 'no_page', warnings: [] };
  if (!page.userId) return { ok: false, reason: 'not_eligible_ownerless', warnings: [] };
  const warnings = [];
  const s = parseSections(page);
  if (s === null) warnings.push({ code: 'sections_unreadable' });
  const sec = s || {};
  const language = sec.language === 'de' ? 'de' : 'en';
  const businessName = typeof page.businessName === 'string' ? page.businessName : '';

  const palette = {};
  if (HEX.test(String(page.brandColor || '').trim())) palette.brand = page.brandColor.trim().toLowerCase();
  else if (page.brandColor) warnings.push({ code: 'brand_color_not_hex' });

  let logo = (sec.logo && sec.logo.url) || page.logoUrl || '';
  if (logo && !validImage(logo)) { warnings.push({ code: /^data:/i.test(logo) ? 'logo_data_uri_reupload' : 'logo_not_cloudinary_reupload' }); logo = ''; }

  const hero = sec.hero || {};
  const sections = [];
  const legacyButtons = (Array.isArray(sec.buttons) ? sec.buttons : []).filter((b) => b && b.active !== false);
  const primary = legacyButtons.find((b) => b.style !== 'secondary');
  const heroData = {
    eyebrow: fit(hero.badge, 60, 'hero.badge', warnings),
    headline: fit(hero.title, 120, 'hero.title', warnings) || fit(businessName, 120, 'businessName', warnings) || 'Welcome',
    subheadline: fit(hero.subtitle, 300, 'hero.subtitle', warnings),
  };
  if (primary && validLink(legacyUrl(primary.url))) heroData.primary = { text: fit(primary.label, 40, 'buttons.label', warnings) || 'Open', target: legacyUrl(primary.url) };
  else if (primary) warnings.push({ code: 'button_link_dropped' });
  sections.push({ id: 's_hero', type: 'hero', variant: 'simple', data: heroData });

  const items = [];
  for (const b of legacyButtons) {
    if (b === primary) continue;
    const target = legacyUrl(b.url);
    if (!validLink(target)) { warnings.push({ code: 'button_link_dropped' }); continue; }
    items.push({ id: rowIdFor('btn', items.length + 1), label: fit(b.label, 40, 'buttons.label', warnings) || 'Link', kind: 'link', target });
  }
  if (items.length) sections.push({ id: 's_buttons', type: 'buttons', variant: 'buttons', data: { items: items.slice(0, 12) } });

  const cards = [];
  let droppedIcons = false;
  for (const l of (Array.isArray(sec.actionLinks) ? sec.actionLinks : [])) {
    if (!l || typeof l !== 'object') continue;
    const target = legacyUrl(l.url);
    if (!validLink(target)) { warnings.push({ code: 'action_link_dropped' }); continue; }
    if (l.icon) droppedIcons = true;
    cards.push({ id: rowIdFor('card', cards.length + 1), label: fit(l.label, 40, 'actionLinks.label', warnings) || 'Link', subtitle: fit(l.description, 80, 'actionLinks.description', warnings), kind: 'link', target });
  }
  if (droppedIcons) warnings.push({ code: 'emoji_icons_replaced' });
  if (cards.length) sections.push({ id: 's_cards', type: 'buttons', variant: 'cards', data: { items: cards.slice(0, 12) } });

  // Checkpoint 2: the imported business details, after the links and before the website link
  businessSections(sec.businessInfo, language, warnings).forEach((x) => sections.push(x));

  const website = legacyUrl(page.websiteUrl);
  if (website && validLink(website) && /^https:/i.test(website)) {
    sections.push({ id: 's_website', type: 'buttons', variant: 'list', data: { items: [{ id: rowIdFor('web', 1), label: language === 'de' ? 'Website' : 'Website', kind: 'website', target: website }] } });
  }

  const voice = sec.voice || {};
  if (voice.audioUrl || voice.enabled) warnings.push({ code: 'voice_welcome_later_phase' });
  if (sec.ai && sec.ai.active !== false) warnings.push({ code: 'ai_assistant_not_in_v3' });

  const draft = {
    schemaVersion: V3.SCHEMA_VERSION,
    theme: { palette, fontPair: 'modern', radius: 'md' },
    settings: { language, seo: { title: fit(businessName, 70, 'businessName', warnings), description: '' } },
    header: { logo, logoAlt: fit(businessName, 80, 'businessName', warnings), showBusinessName: true, nav: [] },
    footer: { text: '', links: [] },
    pages: [{ id: 'start', title: 'Start', sections }],
  };
  const checked = V3.validateDesign(draft, opts);
  if (!checked.ok) return { ok: false, reason: 'draft_invalid', errors: checked.errors, warnings };
  return { ok: true, draft: checked.design, warnings };
}

module.exports = { importLegacyPage };
