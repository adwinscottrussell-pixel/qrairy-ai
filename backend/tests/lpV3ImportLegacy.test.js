// ============================================================
// lpV3ImportLegacy.test.js — a V3 draft from an existing page
// (backend/src/lpV3/importLegacy.js). Read-only and pure: it never writes;
// the legacy page stays live until the owner publishes. Uses the same
// synthetic pages as the legacy-renderer guard.
// Run: node tests/lpV3ImportLegacy.test.js
// ============================================================
const assert = require('assert/strict');
const V3 = require('../src/lpV3/core');
const { importLegacyPage } = require('../src/lpV3/importLegacy');
const FIXTURES = require('./fixtures/legacyPages/fixtures.json');

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const page = (slug) => FIXTURES.pages.find((p) => p.slug === slug);
const codes = (r) => r.warnings.map((w) => w.code);

test('every page with an owner becomes a valid draft that renders safely', () => {
  for (const p of FIXTURES.pages.filter((x) => x.userId)) {
    const before = JSON.stringify(p);
    const r = importLegacyPage(p);
    assert.ok(r.ok, p.slug + ': ' + JSON.stringify(r));
    assert.ok(V3.validateDesign(r.draft).ok, p.slug);
    const out = V3.renderDesign(r.draft, { businessName: p.businessName });
    assert.ok(out.ok, p.slug);
    assert.ok(!/<script/i.test(out.html), p.slug);
    assert.equal(JSON.stringify(p), before, 'the page row is not changed');
  }
});

test('pages without an owner (StadtPocket, platform pages) are not eligible', () => {
  assert.deepEqual(importLegacyPage(page('fx-stadtpocket')), { ok: false, reason: 'not_eligible_ownerless', warnings: [] });
  assert.equal(importLegacyPage(page('fx-ownerless')).reason, 'not_eligible_ownerless');
  assert.equal(importLegacyPage(null).reason, 'no_page');
});

test('what carries over: language, brand colour, hero texts, buttons, link cards, website', () => {
  const r = importLegacyPage(page('fx-standard-de'));
  assert.equal(r.draft.settings.language, 'de');
  assert.equal(r.draft.theme.palette.brand, '#c2410c');
  const [hero, buttons, cards, website] = r.draft.pages[0].sections;
  assert.deepEqual([hero.type, hero.data.eyebrow, hero.data.headline, hero.data.subheadline], ['hero', 'Fresh daily', 'Ask us anything', 'Opening hours, menu, allergens'], 'Checkpoint 3A: aiTitle / aiSubtitle, as the live page');
  assert.deepEqual(hero.data.primary, { text: 'Order online', target: 'https://example.com/order', icon: 'none', color: '' });
  assert.deepEqual(buttons.data.items.map((i) => [i.label, i.target]), [['Call us', 'https://example.com/call']], 'legacy "https://" prefix kept; hidden button left out');
  assert.equal(cards.variant, 'cards');
  assert.deepEqual(cards.data.items.map((i) => [i.label, i.subtitle, i.target]), [['Speisekarte', 'Speisekarte', 'https://example.com/menu']], 'Checkpoint 3A: the live page\'s German label');
  assert.equal(website.data.items[0].target, 'https://example.com');
  assert.equal(r.draft.header.logo, 'https://res.cloudinary.com/demo/image/upload/v1/qraivy-fixture/logo.png');
  assert.ok(codes(r).includes('emoji_icons_replaced') && codes(r).includes('ai_assistant_not_in_v3'));
});

test('what does not carry over is reported, never copied unsafely', () => {
  assert.ok(codes(importLegacyPage(page('fx-data-logo'))).includes('logo_data_uri_reupload'));
  assert.equal(importLegacyPage(page('fx-data-logo')).draft.header.logo, '');
  assert.ok(codes(importLegacyPage(page('fx-voice-on'))).includes('voice_welcome_later_phase'));
  assert.ok(codes(importLegacyPage(page('fx-corrupt'))).includes('sections_unreadable'));
  const hostile = importLegacyPage(page('fx-escaping'));
  assert.ok(hostile.ok);
  for (const c of ['brand_color_not_hex', 'logo_not_cloudinary_reupload', 'button_link_dropped', 'action_link_dropped']) assert.ok(codes(hostile).includes(c), c);
  const html = V3.renderDesign(hostile.draft, { businessName: page('fx-escaping').businessName }).html;
  assert.ok(!/<script|<img src=x/i.test(html), 'hostile text stays text');
  assert.ok(!/(?:href|src)="\s*javascript:/i.test(html), 'no javascript: link');
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'shown escaped');
});

test('long legacy texts are shortened to the V3 limits (with a warning)', () => {
  const p = Object.assign({}, page('fx-minimal'), { sections: JSON.stringify({ hero: { title: 'T'.repeat(500), badge: 'B'.repeat(90) } }) });
  const r = importLegacyPage(p);
  assert.ok(r.ok);
  assert.equal(r.draft.pages[0].sections[0].data.headline.length, 120);
  assert.equal(r.draft.pages[0].sections[0].data.eyebrow.length, 60);
  assert.ok(codes(r).includes('shortened'));
});

test('deterministic', () => {
  assert.equal(JSON.stringify(importLegacyPage(page('fx-standard-en'))), JSON.stringify(importLegacyPage(page('fx-standard-en'))));
});

// ── Checkpoint 2: sections.businessInfo (a website import's business details) -> Contact + Opening Hours ──

const { execFileSync } = require('child_process');
const pathMod = require('path');
// importLegacy.js as it was before Checkpoint 2 (5c14a86), with today's core.js (unchanged by Checkpoint 2)
function importAt(rev) {
  let src;
  try { src = execFileSync('git', ['show', rev + ':backend/src/lpV3/importLegacy.js'], { cwd: pathMod.join(__dirname, '..', '..'), encoding: 'utf8' }); } catch (e) { return null; }
  const m = { exports: {} };
  new Function('require', 'module', 'exports', src)((id) => (id === './core' ? V3 : require(id)), m, m.exports);
  return m.exports.importLegacyPage;
}
// a legacy page with business details, as the website import stores them (lpController.js)
const withInfo = (info, extra) => Object.assign({}, page('fx-standard-de'), { sections: JSON.stringify(Object.assign(JSON.parse(page('fx-standard-de').sections), { businessInfo: info }, extra || {})) });
const secOf = (r, type) => r.draft.pages[0].sections.filter((x) => x.type === type);

test('Checkpoint 2: business details add exactly a Contact and an Opening Hours section; nothing else changes (every fixture)', () => {
  const info = { address: 'Hauptstraße 1', phone: '+49 731 123456', email: 'info@example.com', hours: 'Mo–Fr 8–18' };
  for (const p of FIXTURES.pages.filter((x) => x.userId)) {
    let sec; try { sec = JSON.parse(p.sections || '{}') || {}; } catch (e) { continue; }   // fx-corrupt has no readable sections to add to
    const plain = importLegacyPage(p);
    const withIt = importLegacyPage(Object.assign({}, p, { sections: JSON.stringify(Object.assign({}, sec, { businessInfo: info })) }));
    assert.ok(plain.ok && withIt.ok, p.slug);
    const rest = JSON.parse(JSON.stringify(withIt));
    rest.draft.pages[0].sections = rest.draft.pages[0].sections.filter((x) => x.id !== 's_contact' && x.id !== 's_hours');
    rest.warnings = rest.warnings.filter((w) => w.code !== 'opening_hours_as_note');
    assert.equal(JSON.stringify(rest), JSON.stringify(plain), p.slug);
    assert.deepEqual(withIt.draft.pages[0].sections.filter((x) => x.id === 's_contact' || x.id === 's_hours').map((x) => x.type), ['contact', 'openingHours'], p.slug);
  }
  // the website import's "nothing found" shape (every value null) and values that are no object: as without business details
  const none = importLegacyPage(page('fx-standard-de'));
  for (const odd of [{ hours: null, address: null, phone: null, email: null }, 'Hauptstraße 1', ['x'], 42, true, null]) {
    const r = importLegacyPage(withInfo(odd));
    assert.ok(r.ok);
    assert.equal(JSON.stringify(r), JSON.stringify(none), JSON.stringify(odd) + ' is ignored');
  }
});

test('Checkpoint 2: address, phone and email become a Contact section; hours an Opening Hours note; before the website link', () => {
  const r = importLegacyPage(withInfo({ address: 'Hauptstraße 1, 89073 Ulm', phone: '+49 731 123456', email: 'info@example.com', hours: 'Mo–Fr 07:00–18:00\nSa 07:00–12:00' }));
  assert.ok(r.ok, JSON.stringify(r));
  assert.deepEqual(r.draft.pages[0].sections.map((x) => x.id), ['s_hero', 's_buttons', 's_cards', 's_contact', 's_hours', 's_website']);
  const [contact] = secOf(r, 'contact'), [hours] = secOf(r, 'openingHours');
  assert.equal(contact.variant, 'card');
  assert.equal(contact.data.title, 'Kontakt', 'the page language (de)');
  assert.deepEqual(contact.data.address, { line1: 'Hauptstraße 1, 89073 Ulm', line2: '', postalCode: '', city: '', country: '' });
  assert.equal(contact.data.phone, '+49 731 123456');
  assert.equal(contact.data.email, 'info@example.com');
  assert.equal(contact.data.mapsUrl, '');
  assert.equal(hours.variant, 'table');
  assert.equal(hours.data.title, 'Öffnungszeiten');
  assert.deepEqual(hours.data.days, [], 'the days are the owner\'s to enter');
  assert.equal(hours.data.note, 'Mo–Fr 07:00–18:00\nSa 07:00–12:00', 'line breaks kept');
  assert.ok(codes(r).includes('opening_hours_as_note'));
  // Checkpoint 1 row ids unchanged
  assert.deepEqual(r.draft.pages[0].sections.filter((x) => x.type === 'buttons').map((x) => x.data.items.map((i) => i.id)), [['i_btn01'], ['i_card01'], ['i_web01']]);
  // valid, and shown on the page
  assert.ok(V3.validateDesign(r.draft).ok);
  const html = V3.renderDesign(r.draft, { businessName: 'Musterbäckerei' }).html;
  for (const t of ['Hauptstraße 1, 89073 Ulm', 'href="tel:+49731123456"', 'href="mailto:info@example.com"', 'Mo–Fr 07:00–18:00<br>Sa 07:00–12:00', '>Kontakt<', '>Öffnungszeiten<']) assert.ok(html.includes(t), t);
  // English page: English titles
  const en = Object.assign({}, page('fx-standard-en'), { sections: JSON.stringify(Object.assign(JSON.parse(page('fx-standard-en').sections), { businessInfo: { email: 'hi@example.com', hours: 'Daily 9–17' } })) });
  const e = importLegacyPage(en);
  assert.equal(secOf(e, 'contact')[0].data.title, 'Contact');
  assert.equal(secOf(e, 'openingHours')[0].data.title, 'Opening hours');
});

test('Checkpoint 2: partial details make only the sections they fill', () => {
  const only = (info) => importLegacyPage(withInfo(info));
  const email = only({ email: 'info@example.com' });
  assert.deepEqual([secOf(email, 'contact').length, secOf(email, 'openingHours').length], [1, 0]);
  assert.deepEqual(Object.keys(secOf(email, 'contact')[0].data.address).filter((k) => secOf(email, 'contact')[0].data.address[k]), [], 'no address');
  assert.ok(!codes(email).includes('opening_hours_as_note'));
  const hours = only({ hours: 'Nach Vereinbarung' });
  assert.deepEqual([secOf(hours, 'contact').length, secOf(hours, 'openingHours').length], [0, 1]);
  const addr = only({ address: '  Marktplatz   5 \n 89073 Ulm ' });
  assert.equal(secOf(addr, 'contact')[0].data.address.line1, 'Marktplatz 5 89073 Ulm', 'whitespace tidied, one line');
  const phone = only({ phone: '0731 / 12 34 56' });
  assert.equal(secOf(phone, 'contact')[0].data.phone, '0731 / 12 34 56');
  for (const r of [email, hours, addr, phone]) assert.ok(r.ok && V3.validateDesign(r.draft).ok);
});

test('Checkpoint 2: a phone or email V3 refuses is left out with a warning; nothing valid left -> no Contact section', () => {
  const r = importLegacyPage(withInfo({ address: 'Hauptstraße 1', phone: 'Tel. siehe Website', email: 'info(at)example.com' }));
  assert.ok(r.ok);
  const [c] = secOf(r, 'contact');
  assert.equal(c.data.address.line1, 'Hauptstraße 1');
  assert.equal(c.data.phone, '');
  assert.equal(c.data.email, '');
  assert.ok(codes(r).includes('contact_phone_dropped') && codes(r).includes('contact_email_dropped'));
  const none = importLegacyPage(withInfo({ phone: '12', email: 'not an email' }));
  assert.ok(none.ok);
  assert.deepEqual(secOf(none, 'contact'), []);
  assert.ok(codes(none).includes('contact_phone_dropped') && codes(none).includes('contact_email_dropped'));
  // a non-text value is simply not there (no warning, no section)
  const typed = importLegacyPage(withInfo({ phone: 731123456, email: { a: 1 }, address: ['x'], hours: 7 }));
  assert.deepEqual(secOf(typed, 'contact').concat(secOf(typed, 'openingHours')), []);
  assert.ok(!codes(typed).some((x) => /^contact_|opening_hours/.test(x)));
});

test('Checkpoint 2: long values are shortened to the V3 limits (address 100, hours note 300) with a warning', () => {
  const r = importLegacyPage(withInfo({ address: 'A'.repeat(150), hours: ('Mo 8–18\n').repeat(60) }));
  assert.ok(r.ok);
  assert.equal(Array.from(secOf(r, 'contact')[0].data.address.line1).length, 100);
  const note = secOf(r, 'openingHours')[0].data.note;
  assert.ok(Array.from(note).length <= 300 && note.startsWith('Mo 8–18\nMo 8–18'));
  const fields = r.warnings.filter((w) => w.code === 'shortened').map((w) => w.field);
  assert.ok(fields.includes('businessInfo.address') && fields.includes('businessInfo.hours'));
  assert.ok(V3.validateDesign(r.draft).ok);
});

test('Checkpoint 2: hostile business details stay text (escaped), no link is made from them', () => {
  const r = importLegacyPage(withInfo({ address: '<script>alert(1)</script> Weg 1', hours: '<img src=x onerror=alert(1)>\nSa 9–12', email: 'a@b.de"onmouseover="x', phone: '+49 731 1<b>' }));
  assert.ok(r.ok);
  const html = V3.renderDesign(r.draft, { businessName: 'X' }).html;
  assert.ok(!/<script|<img src=x/i.test(html));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt; Weg 1') && html.includes('&lt;img src=x onerror=alert(1)&gt;<br>Sa 9–12'));
  assert.ok(codes(r).includes('contact_phone_dropped') && codes(r).includes('contact_email_dropped'));
});

test('Checkpoint 2: deterministic, and the legacy page row is never changed', () => {
  const p = withInfo({ address: 'Hauptstraße 1', phone: '+49 731 123456', email: 'info@example.com', hours: 'Mo–Fr 8–18' });
  const before = JSON.stringify(p);
  assert.equal(JSON.stringify(importLegacyPage(p)), JSON.stringify(importLegacyPage(p)));
  assert.equal(JSON.stringify(p), before);
});

test('Checkpoint 2: a converted draft with business details opens in the Studio store unchanged and stays valid after edits', () => {
  const STORE = require('../../frontend/public/js/studio/studio-store.js');
  const r = importLegacyPage(withInfo({ address: 'Hauptstraße 1', email: 'info@example.com', hours: 'Mo–Fr 8–18' }));
  const store = STORE.createStore({ design: r.draft, validate: V3.validateDesign, starter: V3.starter, maxPerPage: V3.MAX_PER_PAGE, maxSections: V3.LIMITS.sections, rowLists: V3.ROW_LISTS });
  assert.equal(store.dirty(), false);
  assert.ok(store.isValid());
  store.addItem('s_hours', ['data', 'days'], { day: 'mon', ranges: [{ open: '08:00', close: '18:00' }] }, 7);
  store.set('s_contact', ['data', 'phone'], '+49 731 9999');
  assert.ok(store.isValid(), JSON.stringify(store.errors()));
});

// ── Checkpoint 3A: texts as the live page (renderPremiumLP) shows them ──

const { LEGACY_DE_LABELS } = require('../src/lpV3/importLegacy');
// a page from fx-standard-de / -en with changed sections
const variant = (slug, patch) => { const sec = JSON.parse(page(slug).sections); patch(sec); return Object.assign({}, page(slug), { sections: JSON.stringify(sec) }); };
const heroOf = (r) => r.draft.pages[0].sections[0].data;
const cardsOf = (r) => (r.draft.pages[0].sections.find((x) => x.id === 's_cards') || { data: { items: [] } }).data.items;
const buttonsOf = (r) => (r.draft.pages[0].sections.find((x) => x.id === 's_buttons') || { data: { items: [] } }).data.items;
const BEFORE_3A = importAt('b89034b');

test('Checkpoint 3A: the Hero prefers aiTitle / aiSubtitle, each on its own, with or without aiGenerated', () => {
  const both = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { title: 'Old title', subtitle: 'Old sub', aiTitle: 'AI title', aiSubtitle: 'AI sub', badge: 'Badge' }; }));
  assert.deepEqual([heroOf(both).headline, heroOf(both).subheadline, heroOf(both).eyebrow], ['AI title', 'AI sub', 'Badge']);
  const flagged = importLegacyPage(variant('fx-standard-en', (s) => { s.aiGenerated = true; s.hero = { title: 'Old', aiTitle: 'AI title' }; }));
  assert.deepEqual([heroOf(flagged).headline, heroOf(flagged).subheadline], ['AI title', '']);
  const subOnly = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { title: 'Own title', subtitle: 'Own sub', aiSubtitle: 'AI sub' }; }));
  assert.deepEqual([heroOf(subOnly).headline, heroOf(subOnly).subheadline], ['Own title', 'AI sub'], 'as renderPremiumLP: each text on its own');
  const titleOnly = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { title: 'Own title', subtitle: 'Own sub', aiTitle: 'AI title' }; }));
  assert.deepEqual([heroOf(titleOnly).headline, heroOf(titleOnly).subheadline], ['AI title', 'Own sub']);
});

test('Checkpoint 3A: German and English pages keep the Hero text as stored (no translation, no English default text)', () => {
  for (const slug of ['fx-standard-de', 'fx-standard-en']) {
    const r = importLegacyPage(variant(slug, (s) => { s.hero = { aiTitle: 'Frisch gebacken seit 1952', aiSubtitle: 'Brot und Kaffee' }; }));
    assert.deepEqual([heroOf(r).headline, heroOf(r).subheadline], ['Frisch gebacken seit 1952', 'Brot und Kaffee'], slug);
  }
  // nothing stored: the business name, not the live page's English "Welcome to …" / "Visit us …" defaults
  const empty = importLegacyPage(variant('fx-standard-de', (s) => { s.hero = {}; }));
  assert.deepEqual([heroOf(empty).headline, heroOf(empty).subheadline], ['Musterbäckerei', '']);
});

test('Checkpoint 3A: missing or malformed Hero values fall back safely', () => {
  for (const bad of [null, '', '   ', 42, ['x'], { a: 1 }, true]) {
    const r = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { aiTitle: bad, aiSubtitle: bad, title: 'Own title', subtitle: 'Own sub' }; }));
    assert.ok(r.ok, JSON.stringify(bad));
    assert.deepEqual([heroOf(r).headline, heroOf(r).subheadline], ['Own title', 'Own sub'], JSON.stringify(bad));
  }
  const long = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { aiTitle: 'A'.repeat(200), aiSubtitle: 'B'.repeat(400) }; }));
  assert.deepEqual([heroOf(long).headline.length, heroOf(long).subheadline.length], [120, 300]);
  assert.ok(long.warnings.some((w) => w.code === 'shortened' && w.field === 'hero.aiTitle') && long.warnings.some((w) => w.code === 'shortened' && w.field === 'hero.aiSubtitle'));
  const hostile = importLegacyPage(variant('fx-standard-en', (s) => { s.hero = { aiTitle: '<script>alert(1)</script>' }; }));
  const html = V3.renderDesign(hostile.draft, { businessName: 'X' }).html;
  assert.ok(!/<script>alert/.test(html) && html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('Checkpoint 3A: crawled link labels as the live page: German labels from the renderer\'s own list, others unchanged', () => {
  const links = [{ label: 'Menu', url: 'https://example.com/menu' }, { label: 'Order Online', url: 'https://example.com/shop' }, { label: 'Directions', url: 'https://maps.example.com/x' },
    { label: 'Brunch Karte', url: 'https://example.com/brunch' }, { label: 'menu', url: 'https://example.com/m2' }];
  const de = importLegacyPage(variant('fx-standard-de', (s) => { s.actionLinks = links; }));
  assert.deepEqual(cardsOf(de).map((i) => [i.label, i.target]), [['Speisekarte', 'https://example.com/menu'], ['Online bestellen', 'https://example.com/shop'],
    ['Wegbeschreibung', 'https://maps.example.com/x'], ['Brunch Karte', 'https://example.com/brunch'], ['menu', 'https://example.com/m2']], 'exact keys only, as the renderer');
  const en = importLegacyPage(variant('fx-standard-en', (s) => { s.actionLinks = links; }));
  assert.deepEqual(cardsOf(en).map((i) => i.label), ['Menu', 'Order Online', 'Directions', 'Brunch Karte', 'menu'], 'English pages: as stored');
  assert.deepEqual(cardsOf(de).map((i) => i.id), ['i_card01', 'i_card02', 'i_card03', 'i_card04', 'i_card05']);
  // the map is the renderer's (also checked against lpController.js in lpV3ImportFidelity.test.js)
  assert.equal(LEGACY_DE_LABELS.Menu, 'Speisekarte');
  assert.equal(Object.keys(LEGACY_DE_LABELS).length, 21);
});

test('Checkpoint 3A: buttons are labelled title || label; an empty label shows where the link goes, never "Link" or "Open"', () => {
  const r = importLegacyPage(variant('fx-standard-en', (s) => {
    s.buttons = [{ title: 'Jetzt bestellen', label: 'Order', url: 'https://example.com/order' }, { title: '  ', label: 'Call us', url: 'example.com/call', style: 'secondary' },
      { label: '', url: 'https://www.example.org/path?x=1', style: 'secondary' }, { url: 'mailto:info@example.com', style: 'secondary' }, { title: 42, url: 'tel:+49731123456', style: 'secondary' }];
    s.actionLinks = [{ label: '', url: 'https://shop.example.com/' }, { url: 'https://example.com/x' }];
  }));
  assert.ok(r.ok, JSON.stringify(r));
  assert.deepEqual([heroOf(r).primary.text, heroOf(r).primary.target], ['Jetzt bestellen', 'https://example.com/order']);
  assert.deepEqual(buttonsOf(r).map((i) => [i.label, i.target]), [['Call us', 'https://example.com/call'], ['example.org', 'https://www.example.org/path?x=1']]);
  // mailto: / tel: buttons: the legacy renderer prefixes "https://" (a broken link on the live page), so they stay left out, as before
  assert.equal(r.warnings.filter((w) => w.code === 'button_link_dropped').length, 2);
  assert.deepEqual(cardsOf(r).map((i) => i.label), ['shop.example.com', 'example.com']);
  const ids = r.draft.pages[0].sections.flatMap((x) => (x.type === 'buttons' ? x.data.items.map((i) => i.id) : []));
  assert.equal(new Set(ids).size, ids.length, 'row ids unique');
  assert.ok(V3.validateDesign(r.draft).ok);
});

test('Checkpoint 3A: invalid destinations are still left out with a warning; labels never rescue them', () => {
  const r = importLegacyPage(variant('fx-standard-de', (s) => { s.actionLinks = [{ label: 'Events', url: 'http://example.com/events' }, { label: 'Bad', url: 'javascript:alert(1)' }, { label: 'Menu', url: 'https://example.com/menu' }]; }));
  assert.deepEqual(cardsOf(r).map((i) => [i.id, i.label]), [['i_card01', 'Speisekarte']]);
  assert.equal(r.warnings.filter((w) => w.code === 'action_link_dropped').length, 2);
});

test('Checkpoint 3A: the feature cards (not shown by the live page) are not carried over, and nothing else is added', () => {
  const r = importLegacyPage(variant('fx-standard-de', (s) => { s.featured = [{ enabled: true, icon: 'x', title: 'Täglich frisch', description: 'Alles selbst gebacken' }]; }));
  const plain = importLegacyPage(page('fx-standard-de'));
  assert.equal(JSON.stringify(r), JSON.stringify(plain));
});

test('Checkpoint 3A: every fixture converts as at b89034b apart from the Hero texts and link labels; row ids and order unchanged; deterministic', () => {
  assert.ok(BEFORE_3A, 'importLegacy.js at b89034b is readable from git');
  const strip = (r) => {
    const c = JSON.parse(JSON.stringify(r));
    if (!c.ok) return c;
    c.warnings = c.warnings.filter((w) => !(w.code === 'shortened' && /^(hero\.|buttons\.label|actionLinks\.label)/.test(w.field)));
    c.draft.pages[0].sections.forEach((x) => {
      if (x.type === 'hero') { x.data.headline = x.data.subheadline = ''; if (x.data.primary) x.data.primary.text = ''; }
      if (x.type === 'buttons') x.data.items.forEach((i) => { i.label = ''; });
    });
    return c;
  };
  let changed = 0;
  for (const p of FIXTURES.pages) {
    const now = importLegacyPage(p), then = BEFORE_3A(p);
    assert.equal(JSON.stringify(strip(now)), JSON.stringify(strip(then)), p.slug);
    assert.equal(JSON.stringify(now), JSON.stringify(importLegacyPage(p)), p.slug + ' deterministic');
    if (JSON.stringify(now) !== JSON.stringify(then)) changed++;
  }
  assert.ok(changed > 0, 'the fixtures with aiTitle / German links do change');
});

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); passed++; console.log('PASS  ' + name); }
    catch (err) { failed++; console.log('FAIL  ' + name); console.log('      ' + String(err.stack || err.message).split('\n').slice(0, 6).join('\n      ')); }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  process.exit(failed ? 1 : 0);
})();
