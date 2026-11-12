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
  assert.deepEqual([hero.type, hero.data.eyebrow, hero.data.headline, hero.data.subheadline], ['hero', 'Fresh daily', 'Bread & coffee since 1952', 'Your neighbourhood bakery']);
  assert.deepEqual(hero.data.primary, { text: 'Order online', target: 'https://example.com/order', icon: 'none', color: '' });
  assert.deepEqual(buttons.data.items.map((i) => [i.label, i.target]), [['Call us', 'https://example.com/call']], 'legacy "https://" prefix kept; hidden button left out');
  assert.equal(cards.variant, 'cards');
  assert.deepEqual(cards.data.items.map((i) => [i.label, i.subtitle, i.target]), [['Menu', 'Speisekarte', 'https://example.com/menu']]);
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
const BEFORE = importAt('5c14a86');
// a legacy page with business details, as the website import stores them (lpController.js)
const withInfo = (info, extra) => Object.assign({}, page('fx-standard-de'), { sections: JSON.stringify(Object.assign(JSON.parse(page('fx-standard-de').sections), { businessInfo: info }, extra || {})) });
const secOf = (r, type) => r.draft.pages[0].sections.filter((x) => x.type === type);

test('Checkpoint 2: pages without business details convert exactly as before (every fixture)', () => {
  assert.ok(BEFORE, 'importLegacy.js at 5c14a86 is readable from git');
  for (const p of FIXTURES.pages) assert.equal(JSON.stringify(importLegacyPage(p)), JSON.stringify(BEFORE(p)), p.slug);
  // the website import's "nothing found" shape: every value null
  const nulls = importLegacyPage(withInfo({ hours: null, address: null, phone: null, email: null }));
  assert.equal(JSON.stringify(nulls), JSON.stringify(BEFORE(withInfo({ hours: null, address: null, phone: null, email: null }))));
  assert.deepEqual(secOf(nulls, 'contact').concat(secOf(nulls, 'openingHours')), []);
  for (const odd of ['Hauptstraße 1', ['x'], 42, true, null]) {
    const r = importLegacyPage(withInfo(odd));
    assert.ok(r.ok);
    assert.equal(JSON.stringify(r), JSON.stringify(BEFORE(withInfo(odd))), JSON.stringify(odd) + ' is ignored');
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

(async () => {
  let passed = 0, failed = 0;
  for (const { name, fn } of tests) {
    try { await fn(); passed++; console.log('PASS  ' + name); }
    catch (err) { failed++; console.log('FAIL  ' + name); console.log('      ' + String(err.stack || err.message).split('\n').slice(0, 6).join('\n      ')); }
  }
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  process.exit(failed ? 1 : 0);
})();
