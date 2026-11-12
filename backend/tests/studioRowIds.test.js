// ============================================================
// studioRowIds.test.js — Landing Page Studio V3, Checkpoint 1: optional
// stable row ids (backend/src/lpV3/core.js, its browser copy,
// frontend/public/js/studio/studio-store.js, backend/src/lpV3/importLegacy.js).
// - drafts without row ids stay valid and normalize exactly as before
//   (compared with core.js at ef93d94); no id is ever added by validation;
// - ids are optional, well formed (i_[a-z0-9]{4,16}) and unique on the page;
//   only the four row lists (Buttons, Products, Gallery, Social Media) take them;
// - ids are never rendered: the page HTML is the same with and without them;
// - the editable schema (describe) has no id field (no control for it);
// - the store gives every added row a new id, keeps it on edits and moves,
//   gives every row of a duplicated section a new one; without rowLists it
//   behaves as before; Undo removes an added row with its id;
// - legacy conversion gives deterministic, valid row ids;
// - the Example marks (studio-demo-fields.js) ignore row ids.
// Run: node tests/studioRowIds.test.js
// ============================================================
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const V3 = require('../src/lpV3/core');
const STORE = require('../../frontend/public/js/studio/studio-store.js');
const F = require('../../frontend/public/js/studio/studio-demo-fields.js');
const M = require('../../frontend/public/js/studio/onboarding-model.js');
const T = require('../../frontend/public/js/studio/onboarding-templates.js');
const OB = require('../../frontend/public/js/studio/onboarding-shell.js');
const { importLegacyPage } = require('../src/lpV3/importLegacy');
const LEGACY = require('./fixtures/legacyPages/fixtures.json');
const ALL = require('./fixtures/lpV3/allRenderedVariants.json');
const BASE = require('./fixtures/lpV3/localBusiness.json');

const ROOT = path.join(__dirname, '..', '..');
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const clone = (x) => JSON.parse(JSON.stringify(x));
const codes = (r) => r.errors.map((e) => e.code);
const ROW_ID = new RegExp(V3.ROW_ID_PATTERN);
const IMG = (n) => 'https://res.cloudinary.com/demo/image/upload/v1/studio-test/row' + n + '.png';

// core.js as it was before Checkpoint 1 (the committed Hero upload, ef93d94), for the "exactly as before" checks
function coreAt(rev) {
  let src;
  try { src = execFileSync('git', ['show', rev + ':backend/src/lpV3/core.js'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }); } catch (e) { return null; }
  const m = { exports: {} };
  new Function('module', 'exports', src)(m, m.exports);
  return m.exports;
}
const OLD = coreAt('ef93d94');

// a page with all four row lists (and an Opening Hours section, whose days take no id)
function rowsPage(withIds) {
  const id = (s) => (withIds ? { id: s } : {});
  return {
    schemaVersion: 1,
    pages: [{ id: 'start', sections: [
      { id: 's_btn001', type: 'buttons', variant: 'cards', data: { title: 'Links', items: [
        Object.assign(id('i_btn001'), { label: 'Menu', kind: 'link', target: 'https://example.com/menu' }),
        Object.assign(id('i_btn002'), { label: 'Call', kind: 'call', target: '+49 731 123456' })] } },
      { id: 's_prod01', type: 'products', variant: 'grid', data: { title: 'Products', items: [
        Object.assign(id('i_prod01'), { name: 'Bread', price: '3,50 €', image: IMG(1) }),
        Object.assign(id('i_prod02'), { name: 'Rolls', description: 'Fresh' })] } },
      { id: 's_gal001', type: 'gallery', variant: 'grid', data: { title: 'Gallery', images: [
        Object.assign(id('i_gal001'), { image: IMG(2), alt: 'Shop' }),
        Object.assign(id('i_gal002'), { image: IMG(3), alt: 'Counter', caption: 'Our counter' })] } },
      { id: 's_soc001', type: 'socialMedia', variant: 'icons', data: { links: [
        Object.assign(id('i_soc001'), { platform: 'instagram', url: 'https://instagram.com/example' })] } },
      { id: 's_hrs001', type: 'openingHours', variant: 'table', data: { days: [{ day: 'mon', ranges: [{ open: '08:00', close: '18:00' }] }] } },
    ] }],
  };
}
const rowsOf = (design, sid) => { const s = design.pages[0].sections.find((x) => x.id === sid); return s.data[V3.ROW_LISTS[s.type]]; };
const withoutRowIds = (design) => {
  const d = clone(design);
  d.pages[0].sections.forEach((s) => { const k = V3.ROW_LISTS[s.type]; if (k && s.data && Array.isArray(s.data[k])) s.data[k].forEach((r) => { delete r.id; }); });
  return d;
};

// ── core.js ──

test('the two core.js copies are byte-identical', () => {
  assert.equal(fs.readFileSync(path.join(ROOT, 'frontend/public/js/lpV3/core.js'), 'utf8'), fs.readFileSync(path.join(ROOT, 'backend/src/lpV3/core.js'), 'utf8'));
});

test('schema version 1; the row lists are Buttons, Products, Gallery and Social Media', () => {
  assert.equal(V3.SCHEMA_VERSION, 1);
  assert.deepEqual(V3.ROW_LISTS, { gallery: 'images', products: 'items', buttons: 'items', socialMedia: 'links' });
  assert.equal(V3.ROW_ID_PATTERN, '^i_[a-z0-9]{4,16}$');
});

test('drafts without row ids: valid, and normalized exactly as before Checkpoint 1 (no id is added)', () => {
  assert.ok(OLD, 'core.js at ef93d94 is readable from git');
  const designs = [BASE, ALL, rowsPage(false)];
  for (const tpl of T.list ? T.list().map((t) => t.id) : ['restaurant', 'bakery', 'beauty', 'retail', 'creator', 'services']) {
    for (const lang of ['en', 'de']) {
      const s = T.sample(V3, tpl, { lang, sections: M.SECTION_TYPES, exampleProfiles: false });
      if (s && s.ok) designs.push(s.design);
    }
  }
  assert.ok(designs.length >= 9);
  for (const d of designs) {
    const now = V3.validateDesign(clone(d)), then = OLD.validateDesign(clone(d));
    assert.ok(now.ok && then.ok, JSON.stringify(now.errors));
    assert.equal(JSON.stringify(now.design), JSON.stringify(then.design), 'normalized design unchanged');
    assert.ok(!/"id":"i_/.test(JSON.stringify(now.design)), 'no row id added');
  }
});

test('row ids are accepted on all four lists and kept in the normalized design', () => {
  const r = V3.validateDesign(rowsPage(true));
  assert.ok(r.ok, JSON.stringify(r.errors));
  assert.deepEqual(rowsOf(r.design, 's_btn001').map((x) => x.id), ['i_btn001', 'i_btn002']);
  assert.deepEqual(rowsOf(r.design, 's_prod01').map((x) => x.id), ['i_prod01', 'i_prod02']);
  assert.deepEqual(rowsOf(r.design, 's_gal001').map((x) => x.id), ['i_gal001', 'i_gal002']);
  assert.deepEqual(rowsOf(r.design, 's_soc001').map((x) => x.id), ['i_soc001']);
  // a mix: some rows with, some without an id
  const mix = rowsPage(true);
  delete mix.pages[0].sections[0].data.items[1].id;
  const m = V3.validateDesign(mix);
  assert.ok(m.ok);
  assert.deepEqual(rowsOf(m.design, 's_btn001').map((x) => x.id), ['i_btn001', undefined]);
  assert.ok(!('id' in rowsOf(m.design, 's_btn001')[1]), 'absent stays absent');
});

test('malformed row ids are refused (invalid_id), each at its own path', () => {
  for (const bad of ['', 'i_', 'i_abc', 'i_ABCD', 'x_abcd', 's_abcd1234', 'i_' + 'a'.repeat(17), 'i_ab-cd', 12345, true, {}, ['i_abcd']]) {
    const d = rowsPage(true);
    d.pages[0].sections[1].data.items[0].id = bad;
    const r = V3.validateDesign(d);
    assert.equal(r.ok, false, JSON.stringify(bad));
    assert.deepEqual(r.errors.map((e) => [e.path, e.code]), [['$.pages[0].sections[1].data.items[0].id', 'invalid_id']], JSON.stringify(bad));
  }
  // null counts as absent
  const n = rowsPage(true);
  n.pages[0].sections[1].data.items[0].id = null;
  assert.ok(V3.validateDesign(n).ok);
});

test('duplicate row ids are refused: within one list and across sections of the page', () => {
  const same = rowsPage(true);
  same.pages[0].sections[0].data.items[1].id = 'i_btn001';
  const a = V3.validateDesign(same);
  assert.equal(a.ok, false);
  assert.deepEqual(a.errors.map((e) => [e.path, e.code]), [['$.pages[0].sections[0].data.items[1].id', 'duplicate']]);
  const across = rowsPage(true);
  across.pages[0].sections[2].data.images[0].id = 'i_prod02';
  const b = V3.validateDesign(across);
  assert.equal(b.ok, false);
  assert.deepEqual(b.errors.map((e) => [e.path, e.code]), [['$.pages[0].sections[2].data.images[0].id', 'duplicate']]);
  // each validation is on its own: the same ids on another call are fine
  assert.ok(V3.validateDesign(rowsPage(true)).ok && V3.validateDesign(rowsPage(true)).ok);
});

test('only the four row lists take an id: Opening Hours days, Hero buttons, header and footer links still refuse it', () => {
  const days = rowsPage(false); days.pages[0].sections[4].data.days[0].id = 'i_day001';
  assert.ok(codes(V3.validateDesign(days)).includes('unknown_field'));
  const hero = clone(BASE); hero.pages[0].sections[0].data.primary = Object.assign({ id: 'i_hero01' }, hero.pages[0].sections[0].data.primary || { text: 'Go', target: '/' });
  assert.ok(codes(V3.validateDesign(hero)).includes('unknown_field'));
  const nav = clone(BASE); nav.header = Object.assign({}, nav.header, { nav: [{ id: 'i_nav001', label: 'Start', target: '/' }] });
  assert.ok(codes(V3.validateDesign(nav)).includes('unknown_field'));
  const sec = rowsPage(false); sec.pages[0].sections[0].rowId = 'i_abcd';
  assert.ok(codes(V3.validateDesign(sec)).includes('unknown_field'));
});

test('row ids are never rendered: the same page HTML with and without them (and as before Checkpoint 1)', () => {
  const withIds = rowsPage(true);
  for (const preview of [false, true]) {
    const a = V3.renderDesign(withIds, { businessName: 'Row Test', preview });
    const b = V3.renderDesign(withoutRowIds(withIds), { businessName: 'Row Test', preview });
    assert.ok(a.ok && b.ok);
    assert.equal(a.html, b.html, 'preview ' + preview);
    assert.ok(!/i_btn00|i_prod0|i_gal00|i_soc00/.test(a.html), 'no id in the HTML');
    if (OLD) assert.equal(OLD.renderDesign(withoutRowIds(withIds), { businessName: 'Row Test', preview }).html, b.html, 'as before (preview ' + preview + ')');
  }
  if (OLD) for (const d of [BASE, ALL]) assert.equal(V3.renderDesign(d, { businessName: 'X' }).html, OLD.renderDesign(d, { businessName: 'X' }).html);
});

test('the editable schema has no row id (no control for it); everything else in describe() is as before', () => {
  const D = V3.describe();
  for (const [type, key] of Object.entries(V3.ROW_LISTS)) assert.ok(!('id' in D.sections[type].data.fields[key].item.fields), type);
  if (OLD) assert.equal(JSON.stringify(D), JSON.stringify(OLD.describe()));
});

// ── the store ──

function make(design, extra) {
  let n = 0;
  // a fixed sequence, so the test is repeatable; ids still have to be unique
  const random = () => { n = (n * 7919 + 104729) % 1000003; return n / 1000003; };
  return STORE.createStore(Object.assign({ design: design || rowsPage(true), validate: V3.validateDesign, starter: V3.starter, maxPerPage: V3.MAX_PER_PAGE, maxSections: V3.LIMITS.sections, rowLists: V3.ROW_LISTS, random }, extra));
}
const ids = (store, sid) => (store.section(sid).data[V3.ROW_LISTS[store.section(sid).type]] || []).map((r) => r.id);
const allRowIds = (store) => store.draft().pages[0].sections.flatMap((s) => { const k = V3.ROW_LISTS[s.type]; return k && s.data && Array.isArray(s.data[k]) ? s.data[k].map((r) => r.id).filter(Boolean) : []; });

test('store: an added row gets a new, well-formed id, unique on the page, in each of the four lists', () => {
  const store = make();
  const add = [['s_btn001', ['data', 'items'], { label: 'New button', kind: 'link', target: '' }, 12],
    ['s_prod01', ['data', 'items'], { name: 'New product' }, 24],
    ['s_gal001', ['data', 'images'], { image: IMG(9) }, 24],
    ['s_soc001', ['data', 'links'], { platform: 'facebook', url: 'https://facebook.com/x' }, 8]];
  for (const [sid, p, item, max] of add) {
    const before = ids(store, sid);
    const i = store.addItem(sid, p, item, max);
    assert.equal(i, before.length, sid);
    const got = ids(store, sid)[i];
    assert.ok(ROW_ID.test(got), sid + ' ' + got);
    assert.ok(!before.includes(got));
  }
  const every = allRowIds(store);
  assert.equal(new Set(every).size, every.length, 'all unique');
  // many more: still unique (and the design valid except for the empty button target)
  for (let k = 0; k < 9; k++) store.addItem('s_btn001', ['data', 'items'], { label: 'B' + k, kind: 'link', target: 'https://example.com/' + k }, 12);
  const more = allRowIds(store);
  assert.equal(new Set(more).size, more.length);
  // the item passed in is never changed, and an id it carries is replaced by a new one
  const item = { label: 'Copy', kind: 'link', target: 'https://example.com', id: 'i_btn001' };
  const s2 = make();
  const j = s2.addItem('s_btn001', ['data', 'items'], item, 12);
  assert.notEqual(ids(s2, 's_btn001')[j], 'i_btn001');
  assert.equal(item.id, 'i_btn001');
  assert.ok(V3.validateDesign(s2.draft()).ok);
});

test('store: rows of drafts without ids get one only when added; existing rows are not changed on load or edit', () => {
  const store = make(rowsPage(false));
  assert.equal(store.dirty(), false, 'opening an older draft changes nothing');
  assert.deepEqual(ids(store, 's_btn001'), [undefined, undefined]);
  store.set('s_btn001', ['data', 'items', 0, 'label'], 'Speisekarte');
  assert.deepEqual(ids(store, 's_btn001'), [undefined, undefined], 'an edit adds no id');
  store.addItem('s_btn001', ['data', 'items'], { label: 'New', kind: 'link', target: 'https://example.com' }, 12);
  const got = ids(store, 's_btn001');
  assert.deepEqual(got.slice(0, 2), [undefined, undefined]);
  assert.ok(ROW_ID.test(got[2]));
  assert.ok(store.isValid());
});

test('store: edits and moves keep every id; remove takes the row with its id; Undo / Redo bring the ids back exactly', () => {
  const store = make();
  store.set('s_prod01', ['data', 'items', 1, 'name'], 'Brötchen');
  store.set('s_prod01', ['data', 'items', 0, 'price'], '4,00 €');
  assert.deepEqual(ids(store, 's_prod01'), ['i_prod01', 'i_prod02']);
  assert.ok(store.moveItem('s_prod01', ['data', 'items'], 0, 1));
  assert.deepEqual(ids(store, 's_prod01'), ['i_prod02', 'i_prod01']);
  assert.equal(store.section('s_prod01').data.items[0].name, 'Brötchen', 'the row moved with its id');
  assert.ok(store.moveItem('s_gal001', ['data', 'images'], 1, 0));
  assert.deepEqual(ids(store, 's_gal001'), ['i_gal002', 'i_gal001']);
  assert.ok(store.removeItem('s_btn001', ['data', 'items'], 0));
  assert.deepEqual(ids(store, 's_btn001'), ['i_btn002']);
  store.undo();
  assert.deepEqual(ids(store, 's_btn001'), ['i_btn001', 'i_btn002']);
  store.redo();
  assert.deepEqual(ids(store, 's_btn001'), ['i_btn002']);
  const added = store.addItem('s_soc001', ['data', 'links'], { platform: 'tiktok', url: 'https://tiktok.com/@x' }, 8);
  const newId = ids(store, 's_soc001')[added];
  store.undo();
  assert.deepEqual(ids(store, 's_soc001'), ['i_soc001'], 'Undo removes the added row and its id');
  store.redo();
  assert.equal(ids(store, 's_soc001')[added], newId, 'Redo brings back the same id');
  assert.ok(store.moveSection('s_gal001', -1));
  assert.deepEqual(ids(store, 's_gal001'), ['i_gal002', 'i_gal001'], 'moving a section keeps its row ids');
  assert.ok(store.isValid());
});

test('store: a duplicated section gets new ids for all its rows; the original keeps its own; the page stays valid', () => {
  for (const sid of ['s_btn001', 's_prod01', 's_gal001', 's_soc001']) {
    const store = make();
    const before = ids(store, sid);
    const copy = store.duplicateSection(sid);
    assert.ok(copy, sid + ' duplicated');
    assert.deepEqual(ids(store, sid), before, 'original unchanged');
    const got = ids(store, copy);
    assert.equal(got.length, before.length);
    got.forEach((x) => { assert.ok(ROW_ID.test(x)); assert.ok(!before.includes(x)); });
    const every = allRowIds(store);
    assert.equal(new Set(every).size, every.length, 'unique on the page');
    assert.ok(store.isValid(), JSON.stringify(store.errors()));
    // the copy's content is the original's, apart from the ids
    const strip = (rows) => rows.map((r) => { const c = Object.assign({}, r); delete c.id; return c; });
    const k = V3.ROW_LISTS[store.section(sid).type];
    assert.deepEqual(strip(store.section(copy).data[k]), strip(store.section(sid).data[k]));
  }
  // a section of an older draft (no ids): the copy's rows get ids, the original's stay without
  const old = make(rowsPage(false));
  const c = old.duplicateSection('s_btn001');
  assert.deepEqual(ids(old, 's_btn001'), [undefined, undefined]);
  assert.ok(ids(old, c).every((x) => ROW_ID.test(x)));
  assert.ok(old.isValid());
});

test('store: Opening Hours days and time ranges get no id; without rowLists nothing gets one (as before)', () => {
  const store = make(rowsPage(false));
  store.addItem('s_hrs001', ['data', 'days'], { day: 'tue', closed: true }, 7);
  assert.ok(!('id' in store.section('s_hrs001').data.days[1]));
  store.addItem('s_hrs001', ['data', 'days', 0, 'ranges'], { open: '', close: '' }, 3);
  assert.ok(!('id' in store.section('s_hrs001').data.days[0].ranges[1]));
  const plain = make(rowsPage(false), { rowLists: undefined });
  plain.addItem('s_btn001', ['data', 'items'], { label: 'New', kind: 'link', target: 'https://example.com' }, 12);
  assert.ok(!('id' in plain.section('s_btn001').data.items[2]));
  const copy = plain.duplicateSection('s_btn001');
  assert.ok(plain.section(copy).data.items.every((r) => !('id' in r)));
});

test('store: the Studio shell hands the row lists to the store', () => {
  const shell = fs.readFileSync(path.join(ROOT, 'frontend/public/js/studio/studio-shell.js'), 'utf8');
  assert.ok(/STORE\.createStore\(\{[^}]*rowLists: V3\.ROW_LISTS[^}]*\}\)/.test(shell));
});

// ── legacy conversion ──

test('legacy conversion: deterministic, valid row ids (i_btn01, i_card01, i_web01, ...), unique on the page', () => {
  const p = LEGACY.pages.find((x) => x.slug === 'fx-standard-de');
  const r = importLegacyPage(p);
  assert.ok(r.ok);
  const [, buttons, cards, website] = r.draft.pages[0].sections;
  assert.deepEqual(buttons.data.items.map((i) => i.id), ['i_btn01']);
  assert.deepEqual(cards.data.items.map((i) => i.id), ['i_card01']);
  assert.deepEqual(website.data.items.map((i) => i.id), ['i_web01']);
  for (const page of LEGACY.pages.filter((x) => x.userId)) {
    const a = importLegacyPage(page), b = importLegacyPage(page);
    assert.ok(a.ok, page.slug);
    assert.equal(JSON.stringify(a), JSON.stringify(b), page.slug + ' deterministic');
    const every = a.draft.pages[0].sections.flatMap((s) => { const k = V3.ROW_LISTS[s.type]; return k ? (s.data[k] || []).map((x) => x.id) : []; });
    every.forEach((x) => assert.ok(ROW_ID.test(x), page.slug + ' ' + x));
    assert.equal(new Set(every).size, every.length, page.slug + ' unique');
    // the page HTML is the same as without the ids
    assert.equal(V3.renderDesign(a.draft, { businessName: page.businessName }).html, V3.renderDesign(withoutRowIds(a.draft), { businessName: page.businessName }).html, page.slug);
  }
});

test('legacy conversion: a converted draft opens in the store unchanged, and new rows get ids that do not clash', () => {
  const r = importLegacyPage(LEGACY.pages.find((x) => x.slug === 'fx-standard-de'));
  const store = make(r.draft);
  assert.equal(store.dirty(), false);
  const sid = r.draft.pages[0].sections[1].id;
  store.addItem(sid, ['data', 'items'], { label: 'New', kind: 'link', target: 'https://example.com/new' }, 12);
  const every = allRowIds(store);
  assert.equal(new Set(every).size, every.length);
  assert.ok(store.isValid());
});

// ── Example marks ──

test('Example marks ignore row ids: the same marks with and without ids, for every template and language', () => {
  let checked = 0;
  for (const tpl of ['restaurant', 'bakery', 'beauty', 'retail', 'creator', 'services']) {
    for (const lang of ['en', 'de']) {
      const req = OB.draftRequest(M, V3, T, { template: tpl, palette: null, name: 'Werkstatt Lindenhof', description: '', links: [], social: 'auto', sections: M.SECTION_TYPES }, lang);
      if (!req || !req.design) continue;
      const plain = req.design;
      const withIds = clone(plain);
      let n = 0;
      withIds.pages[0].sections.forEach((s) => { const k = V3.ROW_LISTS[s.type]; if (k && s.data && Array.isArray(s.data[k])) s.data[k].forEach((row) => { row.id = 'i_t' + String(++n).padStart(4, '0'); }); });
      assert.ok(V3.validateDesign(withIds).ok, tpl + ' ' + lang);
      const a = F.exampleMap(plain, req.origin, T, V3), b = F.exampleMap(withIds, req.origin, T, V3);
      assert.deepEqual(b, a, tpl + ' ' + lang);
      // a moved row with an id is still recognised as the example row
      const moved = clone(withIds);
      const btn = moved.pages[0].sections.find((s) => s.type === 'buttons' && s.data.items && s.data.items.length > 1);
      if (btn) { btn.data.items.reverse(); assert.ok((F.exampleMap(moved, req.origin, T, V3)[btn.id] || []).length > 0, tpl + ' ' + lang + ' moved'); }
      if (Object.keys(a).length) checked++;
    }
  }
  assert.ok(checked >= 6, 'templates with example marks were compared (' + checked + ')');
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
