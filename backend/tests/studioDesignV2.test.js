// ============================================================
// studioDesignV2.test.js — Landing Page Studio V3, E4: Save Draft from the
// React Studio, design schema version 2 (lpV3/coreV2.js, studioPagesController.js).
//
// Checked: the strict v2 validator (allowed block types only, unknown fields,
// demo images, links, social icons, placeholders, preservedV1, size); the
// endpoint on the in-memory database (helpers/studioPagesServer.js): owner only,
// verified email, revision compare-and-swap, the first v1 -> v2 save needs an
// explicit confirmation, preservedV1 is decided by the server from what is
// stored (a request cannot change it) and never changes on later saves, the
// legacy Studio can neither load (422 newer_schema) nor overwrite (409) a v2
// draft, the LandingPage (live page) and the draft limit are never touched,
// and a v2 draft reopens exactly as saved.
//
// Run: node tests/studioDesignV2.test.js
// ============================================================
const S = require('./helpers/studioPagesServer.js'); // first: it prepares the module cache
const assert = require('assert/strict');
const V3 = require('../src/lpV3/core');
const V2 = require('../src/lpV3/coreV2');
const { importLegacyPage } = require('../src/lpV3/importLegacy');
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
let srv;
async function req(p, token, init) {
  const headers = Object.assign(token ? { Authorization: 'Bearer ' + token } : {}, init && init.body ? { 'Content-Type': 'application/json' } : {});
  const r = await fetch(srv.origin + p, Object.assign({}, init, { headers }));
  let body = null;
  try { body = await r.json(); } catch (e) { body = null; }
  return { status: r.status, body };
}
const put = (slug, token, body) => req('/studio/pages/' + slug + '/design', token, { method: 'PUT', body: JSON.stringify(body) });
const getDesign = (slug, token, v2) => req('/studio/pages/' + slug + '/design' + (v2 ? '?schema=2' : ''), token);
const shop = () => S.db.pageDesigns.find((d) => d.landingPageId === 'lp_anna_shop');
const cafeDesign = () => S.db.pageDesigns.find((d) => d.landingPageId === 'lp_anna_cafe');
const pagesBefore = JSON.stringify(S.db.pages);

// the React Studio's document for anna-shop (hero + the Deals section as a placeholder)
const blocks = (headline = 'Neuer Titel') => [
  { id: 'q-s_hero01', type: 'hero', variant: 'poster', visible: true, order: 0,
    content: { name: { de: 'Anna Shop', en: 'Anna Shop' }, eyebrow: '', headline: { de: headline, en: headline }, bio: 'Kurz', portrait: '', focusY: 50, zoom: 100, fontKey: 'fraunces', nameSize: 52, align: 'left', overlay: 'sunset', bgTone: 'default', ctaLabel: '', ctaTarget: '', socials: {}, marquee: { en: [], de: [] } } },
  { id: 'q-s_deals01', type: 'qraivyPlaceholder', variant: 'notice', visible: true, order: 1,
    content: { sourceType: 'dealsOffers', sourceSectionId: 's_deals01', reason: 'live_data', label: { en: 'Deals / Offers', de: 'Angebote' } } },
];
const doc = (b = blocks(), extra = {}) => Object.assign({ schemaVersion: 2, editor: 'emergent', blocks: b, settings: { language: 'de' } }, extra);
const v2For = (b, preservedV1 = S.SHOP_DRAFT) => ({ schemaVersion: 2, editor: 'emergent', blocks: b, settings: { language: 'de' }, preservedV1, convertedFrom: { schemaVersion: 1, source: 'draft', revision: 4 } });

// ── the validator ──
test('validator: a QRAIVY document passes; preservedV1 is returned exactly as given; order is not stored', () => {
  const r = V2.validateDesignV2(v2For(blocks()));
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.equal(JSON.stringify(r.design.preservedV1), JSON.stringify(S.SHOP_DRAFT));
  assert.ok(r.design.blocks.every((b) => !('order' in b)));
  const h = V2.validateDesignV2(v2For([...blocks(), { id: 'h1', type: 'hours', variant: 'classic', content: { rows: [{ day: 'Mo', time: 'Geschlossen', days: '1, 2,3' }, { day: 'Di', time: '', days: '' }] } }]));
  assert.equal(h.ok, true, JSON.stringify(h.errors));
  assert.deepEqual(h.design.blocks[2].content.rows.map((r) => r.days), [[1, 2, 3], []], 'weekday text stored as numbers');
  assert.deepEqual(V2.BLOCK_TYPES, ['hero', 'gallery', 'hours', 'contact', 'linksList', 'linksGrid', 'qraivyPlaceholder']);
});

test('validator: refuses Emergent demo blocks, unknown fields, demo images, unsafe links, social icons, bad placeholders, a bad original', () => {
  const B = () => JSON.parse(JSON.stringify(blocks()));
  const cases = [
    ['demo block wallet', (b) => b.push({ id: 'w1', type: 'wallet', variant: 'classic', content: { title: 'x' } }), 'block_type_not_allowed'],
    ['demo block newsletter', (b) => b.push({ id: 'n1', type: 'newsletter', variant: 'card', content: {} }), 'block_type_not_allowed'],
    ['unknown content field', (b) => { b[0].content.evil = '<script>'; }, 'unknown_field'],
    ['unknown block field', (b) => { b[0].html = 'x'; }, 'unknown_field'],
    ['Unsplash demo image', (b) => { b[0].content.portrait = 'https://images.unsplash.com/photo-1?w=800'; }, 'invalid_image'],
    ['javascript: link', (b) => b.push({ id: 'l1', type: 'linksList', variant: 'rows', content: { links: [{ title: 'x', url: 'javascript:alert(1)' }] } }), 'invalid_link'],
    ['http link', (b) => b.push({ id: 'l1', type: 'linksList', variant: 'rows', content: { links: [{ title: 'x', url: 'http://x.example' }] } }), 'invalid_link'],
    ['hero social icon on', (b) => { b[0].content.socials = { instagram: true }; }, 'not_allowed'],
    ['unknown variant', (b) => { b[0].variant = 'giant'; }, 'not_allowed'],
    ['placeholder: unknown section', (b) => { b[1].content.sourceSectionId = 's_nope01'; }, 'unknown_source_section'],
    ['placeholder: wrong type', (b) => { b[1].content.sourceType = 'products'; }, 'source_type_mismatch'],
    ['duplicate block id', (b) => { b[1].id = b[0].id; }, 'duplicate'],
    ['bad email', (b) => b.push({ id: 'c1', type: 'contact', variant: 'classic', content: { email: 'not an email' } }), 'invalid_email'],
    ['bad weekday text', (b) => b.push({ id: 'h1', type: 'hours', variant: 'classic', content: { rows: [{ day: 'Mo', time: '09:00 — 17:00', days: '1,9' }] } }), 'invalid_days'],
    ['weekday out of range', (b) => b.push({ id: 'h1', type: 'hours', variant: 'classic', content: { rows: [{ day: 'Mo', time: '09:00 — 17:00', days: [7] }] } }), 'out_of_range'],
  ];
  for (const [name, mutate, code] of cases) {
    const b = B(); mutate(b);
    const r = V2.validateDesignV2(v2For(b));
    assert.equal(r.ok, false, name);
    assert.ok(r.errors.some((e) => e.code === code), name + ': ' + JSON.stringify(r.errors));
  }
  assert.equal(V2.validateDesignV2(v2For(blocks(), { schemaVersion: 1, pages: [] })).ok, false, 'invalid original');
  assert.equal(V2.validateDesignV2(Object.assign(v2For(blocks()), { extra: 1 })).ok, false, 'unknown root field');
  assert.equal(V2.validateDesignV2(Object.assign(v2For(blocks()), { schemaVersion: 3 })).ok, false, 'other version');
  const huge = v2For(blocks('y'.repeat(10)));
  huge.blocks[0].content.bio = 'z'.repeat(V2.LIMITS.designChars);
  assert.ok(V2.validateDesignV2(huge).errors.some((e) => e.code === 'too_large'));
  assert.ok(V2.validateDesignV2(v2For(Array.from({ length: V2.LIMITS.blocks + 1 }, (_, i) => ({ id: 'g' + i, type: 'gallery', variant: 'grid', content: {} })))).errors.some((e) => e.code === 'too_many'));
});

// ── the endpoint ──
test('save v2: signed out 401, another owner 403, unverified email 403, ownerless 404; nothing written', async () => {
  S.resetDesigns();
  assert.equal((await put('anna-shop', null, { design: doc(), baseRevision: 4, confirmConversion: true })).status, 401);
  assert.equal((await put('anna-shop', 'tok_ben', { design: doc(), baseRevision: 4, confirmConversion: true })).status, 403);
  const dana = await put('anna-shop', 'tok_dana', { design: doc(), baseRevision: 4, confirmConversion: true });
  assert.equal(dana.status, 403);
  assert.equal(dana.body.error, 'email_unverified');
  assert.equal((await put('ulm-city', 'tok_anna', { design: doc(), baseRevision: null, confirmConversion: true })).status, 404);
  assert.deepEqual(S.designWrites, []);
});

test('save v2: the first save of a v1 draft needs confirmConversion; a stale revision is a conflict; nothing written', async () => {
  S.resetDesigns();
  const a = await put('anna-shop', 'tok_anna', { design: doc(), baseRevision: 4 });
  assert.equal(a.status, 409);
  assert.equal(a.body.error, 'conversion_not_confirmed');
  const b = await put('anna-shop', 'tok_anna', { design: doc(), baseRevision: 3, confirmConversion: true });
  assert.equal(b.status, 409);
  assert.equal(b.body.error, 'revision_conflict');
  assert.equal(b.body.currentRevision, 4);
  assert.equal((await put('anna-shop', 'tok_anna', { design: doc(), baseRevision: 4, confirmConversion: 'yes' })).status, 400);
  assert.deepEqual(S.designWrites, []);
  assert.equal(shop().schemaVersion, 1);
});

test('save v2: converts with the stored v1 draft kept byte for byte (a request cannot change it), only PageDesign written', async () => {
  S.resetDesigns();
  const tampered = JSON.parse(JSON.stringify(S.SHOP_DRAFT));
  tampered.pages[0].sections[0].data.headline = 'TAMPERED';
  const r = await put('anna-shop', 'tok_anna', { design: doc(blocks(), { preservedV1: tampered, convertedFrom: { schemaVersion: 1, source: 'legacy_import', revision: null } }), baseRevision: 4, confirmConversion: true });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.revision, 5);
  assert.equal(r.body.schemaVersion, 2);
  assert.equal(r.body.converted, true);
  const row = shop();
  assert.equal(row.schemaVersion, 2);
  assert.equal(row.draftRevision, 5);
  assert.equal(JSON.stringify(row.draft.preservedV1), JSON.stringify(S.SHOP_DRAFT), 'the stored original, not the request\'s');
  assert.deepEqual(row.draft.convertedFrom, { schemaVersion: 1, source: 'draft', revision: 4 });
  assert.equal(row.draft.blocks[0].content.headline.de, 'Neuer Titel');
  assert.deepEqual(S.designWrites.map((w) => w.op), ['updateMany']);
  assert.deepEqual(S.writes, [], 'no other table written');
  assert.equal(JSON.stringify(S.db.pages), pagesBefore, 'LandingPage rows (live page, sections, status) unchanged');
});

test('reopen: GET ?schema=2 returns the saved document exactly; the legacy Studio gets 422 newer_schema', async () => {
  const g = await getDesign('anna-shop', 'tok_anna', true);
  assert.equal(g.status, 200);
  assert.equal(g.body.schemaVersion, 2);
  assert.equal(g.body.revision, 5);
  assert.deepEqual(g.body.design, shop().draft);
  const legacy = await getDesign('anna-shop', 'tok_anna', false);
  assert.equal(legacy.status, 422);
  assert.equal(legacy.body.error, 'newer_schema');
  assert.ok(!JSON.stringify(legacy.body).includes('Neuer Titel'), 'no content for the legacy client');
  assert.equal((await getDesign('anna-shop', 'tok_ben', true)).status, 403);
});

test('save v2 again: no confirmation needed, preservedV1 and convertedFrom unchanged', async () => {
  const r = await put('anna-shop', 'tok_anna', { design: doc(blocks('Zweiter Titel')), baseRevision: 5 });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.revision, 6);
  assert.equal(r.body.converted, false);
  assert.equal(JSON.stringify(shop().draft.preservedV1), JSON.stringify(S.SHOP_DRAFT));
  assert.deepEqual(shop().draft.convertedFrom, { schemaVersion: 1, source: 'draft', revision: 4 });
  assert.equal(shop().draft.blocks[0].content.headline.de, 'Zweiter Titel');
  const stale = await put('anna-shop', 'tok_anna', { design: doc(blocks('Alt')), baseRevision: 5 });
  assert.equal(stale.status, 409);
  assert.equal(shop().draft.blocks[0].content.headline.de, 'Zweiter Titel', 'a stale save never overwrites');
});

test('the legacy Studio cannot overwrite a v2 draft (v1 save -> 409 newer_schema, row unchanged)', async () => {
  const before = JSON.stringify(shop());
  const v1 = { schemaVersion: 1, settings: { language: 'de' }, pages: [{ id: 'start', title: 'Start', sections: [{ id: 's_hero01', type: 'hero', variant: 'simple', data: { headline: 'OVERWRITE' } }] }] };
  for (const base of [6, 5, null]) {
    const r = await put('anna-shop', 'tok_anna', { design: v1, baseRevision: base });
    assert.equal(r.status, 409, 'base ' + base);
    assert.equal(r.body.error, 'newer_schema');
  }
  assert.equal(JSON.stringify(shop()), before);
});

test('invalid v2 documents are refused (422) and nothing is written; v1 pages still save as v1', async () => {
  S.resetDesigns();
  for (const b of [
    [...blocks(), { id: 'w1', type: 'wallet', variant: 'classic', content: {} }],
    [blocks()[0], Object.assign({}, blocks()[1], { content: Object.assign({}, blocks()[1].content, { sourceSectionId: 's_nope01' }) })],
    [Object.assign({}, blocks()[0], { content: Object.assign({}, blocks()[0].content, { portrait: 'https://images.unsplash.com/photo-1' }) })],
  ]) {
    const r = await put('anna-shop', 'tok_anna', { design: doc(b), baseRevision: 4, confirmConversion: true });
    assert.equal(r.status, 422, JSON.stringify(r.body));
    assert.equal(r.body.error, 'design_invalid');
  }
  assert.equal((await put('anna-shop', 'tok_anna', { design: Object.assign(doc(), { html: '<b>' }), baseRevision: 4, confirmConversion: true })).status, 422);
  assert.deepEqual(S.designWrites, []);
  // v1 unchanged (backward compatible)
  const v1 = JSON.parse(JSON.stringify(S.SHOP_DRAFT)); v1.pages[0].sections[0].data.headline = 'V1 still works';
  const r = await put('anna-shop', 'tok_anna', { design: v1, baseRevision: 4 });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(shop().schemaVersion, 1);
  const g = await getDesign('anna-shop', 'tok_anna', false);
  assert.equal(g.status, 200);
  assert.equal(g.body.schemaVersion, 1);
});

test('a legacy page (no draft yet): the first v2 save keeps the in-memory import as preservedV1; LandingPage.sections unchanged', async () => {
  S.resetDesigns();
  const page = S.db.pages.find((p) => p.slug === 'anna-cafe');
  const expected = importLegacyPage(page, {}).draft;
  const g = await getDesign('anna-cafe', 'tok_anna', true);
  assert.equal(g.body.source, 'legacy_import');
  const heroId = expected.pages[0].sections.find((s) => s.type === 'hero').id;
  const b = [{ id: 'q-' + heroId, type: 'hero', variant: 'spotlight', visible: true, content: { name: 'Anna Café', headline: 'Hallo', socials: {}, marquee: { en: [], de: [] }, focusY: 50, zoom: 100, fontKey: 'sans', nameSize: 40, align: 'center', overlay: 'dim', bgTone: 'surface' } }];
  const no = await put('anna-cafe', 'tok_anna', { design: doc(b), baseRevision: null });
  assert.equal(no.status, 409);
  assert.equal(no.body.error, 'conversion_not_confirmed');
  const r = await put('anna-cafe', 'tok_anna', { design: doc(b), baseRevision: null, confirmConversion: true });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.revision, 1);
  assert.deepEqual(cafeDesign().draft.preservedV1, expected);
  assert.deepEqual(cafeDesign().draft.convertedFrom, { schemaVersion: 1, source: 'legacy_import', revision: null });
  assert.deepEqual(S.designWrites.map((w) => w.op), ['create']);
  assert.equal(JSON.stringify(S.db.pages), pagesBefore, 'live page unchanged');
  assert.ok(V3.validateDesign(cafeDesign().draft.preservedV1, {}).ok);
});

// ── E6.2: the React Studio and the server name the same block types (no drift) ──
const STUDIO_SRC = require('path').join(__dirname, '..', '..', 'studio-app', 'src');
const studioFile = (rel) => require('fs').readFileSync(require('path').join(STUDIO_SRC, rel), 'utf8');
const arrayIn = (src, name) => {
  const m = new RegExp('export const ' + name + ' = Object\\.freeze\\(\\[([^\\]]*)\\]\\)').exec(src);
  assert.ok(m, name + ' is a literal frozen list in lib/blockTypes.js');
  return m[1].split(',').map((x) => x.trim().replace(/^"|"$/g, '')).filter(Boolean);
};
test('E6.2 consistency: the server list is read from the enforced rules; the Studio offers and saves exactly those types', () => {
  // the server's list is the set of block types it actually validates (no second, hand-kept list)
  assert.deepEqual(Object.keys(V2.describeBlocks()), V2.BLOCK_TYPES);
  assert.ok(Object.isFrozen(V2.BLOCK_TYPES));
  const types = studioFile('lib/blockTypes.js');
  const native = arrayIn(types, 'NATIVE_BLOCK_TYPES');
  const placeholder = /export const PLACEHOLDER_TYPE = "([A-Za-z]+)";/.exec(types)[1];
  assert.deepEqual([...native, placeholder], V2.BLOCK_TYPES, 'Studio NATIVE_BLOCK_TYPES + placeholder === server BLOCK_TYPES');
  assert.match(types, /export const SAVE_BLOCK_TYPES = Object\.freeze\(\[\.\.\.NATIVE_BLOCK_TYPES, PLACEHOLDER_TYPE\]\);/, 'SAVE_BLOCK_TYPES derived, not hand-kept');
  // the three modules that once kept their own copies now only re-export the shared list
  for (const [rel, name] of [['lib/nativePage.js', 'NATIVE_BLOCK_TYPES'], ['lib/emergentDoc.js', 'SAVE_BLOCK_TYPES'], ['lib/qraivyAdapter.js', 'PLACEHOLDER_TYPE']]) {
    const src = studioFile(rel);
    assert.ok(new RegExp('import \\{[^}]*\\b' + name + '\\b[^}]*\\} from "\\./blockTypes"').test(src), rel + ' imports ' + name + ' from lib/blockTypes.js');
    assert.ok(!new RegExp('export const ' + name + '\\b').test(src), rel + ' keeps no own copy of ' + name);
  }
  // every block a native page can add has neutral starting content in the templates file
  const tpl = JSON.parse(studioFile('data/qraivyTemplates.json'));
  assert.deepEqual(Object.keys(tpl.blockDefaults).sort(), native.slice().sort());
});
test('E6.2 consistency: strictness kept: demo block types are still refused, the placeholder still needs an original', () => {
  for (const type of ['videos', 'shorts', 'events', 'music', 'newsletter', 'wallet', 'loyalty', 'deals', 'booking', 'concierge']) {
    assert.ok(!V2.BLOCK_TYPES.includes(type), type + ' not allowed yet');
    const r = V2.validateDesignV2(doc([{ id: 'x1', type, variant: 'classic', content: {} }]));
    assert.equal(r.ok, false);
    assert.equal(r.errors[0].code, 'block_type_not_allowed');
  }
  const p = V2.validateDesignV2(doc([blocks()[1]]));
  assert.equal(p.ok, false);
  assert.ok(p.errors.some((e) => e.code === 'placeholder_needs_original'));
  // describeBlocks is a copy: changing it changes nothing that is enforced
  const d = V2.describeBlocks(); d.hero.variants.push('giant'); d.hero.fields.push('evil');
  const r = V2.validateDesignV2(doc([Object.assign(blocks()[0], { variant: 'giant' })]));
  assert.equal(r.ok, false);
});

// ── E6.3: the Links grid (image link cards in two columns) ──
const grid = (content, variant = 'large') => ({ id: 'g1', type: 'linksGrid', variant, visible: true, content });
const OWN_PIC = 'https://res.cloudinary.com/dwqc6n7rn/image/upload/v1731000000/qraivy-studio/u1/lp1/card.jpg';
test('E6.3 Links grid: both layouts pass natively; images, https / tel / mailto links and empty cards are kept exactly', () => {
  for (const variant of ['large', 'compact']) {
    const content = { title: { en: 'Highlights', de: 'Highlights' }, links: [
      { title: { en: 'Menu', de: 'Speisekarte' }, subtitle: '', image: OWN_PIC, url: 'https://example.com/menu' },
      { title: 'Call', subtitle: 'Mo-Fr', image: '', url: 'tel:+49731123456' },
      { title: 'Mail', subtitle: '', image: '', url: 'mailto:hallo@example.de' },
      { title: { en: 'First link', de: 'Erster Link' }, subtitle: '', image: '', url: '' },
    ] };
    const r = V2.validateDesignV2(doc([grid(content, variant)]), { requireNative: true, cloudName: 'dwqc6n7rn' });
    assert.equal(r.ok, true, JSON.stringify(r.errors));
    assert.deepEqual(r.design.blocks[0].content, content);
    assert.equal(r.design.blocks[0].variant, variant);
  }
});
test('E6.3 Links grid: strict like the Links list (links, images, layouts, fields, 12 cards at most)', () => {
  const card = (x) => Object.assign({ title: 'x', subtitle: '', image: '', url: '' }, x);
  const cases = [
    ['javascript: link', { links: [card({ url: 'javascript:alert(1)' })] }, 'invalid_link', 'large'],
    ['http link', { links: [card({ url: 'http://example.com' })] }, 'invalid_link', 'large'],
    ['www without https', { links: [card({ url: 'www.example.com' })] }, 'invalid_link', 'large'],
    ['credentials in link', { links: [card({ url: 'https://u:p@example.com' })] }, 'invalid_link', 'large'],
    ['Unsplash demo image', { links: [card({ image: 'https://images.unsplash.com/photo-1?w=800' })] }, 'invalid_image', 'large'],
    ['image of another cloud', { links: [card({ image: OWN_PIC.replace('dwqc6n7rn', 'othercloud') })] }, 'invalid_image', 'large'],
    ['unknown card field', { links: [card({ html: '<b>' })] }, 'unknown_field', 'large'],
    ['unknown block field', { title: 'x', evil: 1 }, 'unknown_field', 'large'],
    ['Links list layout on a grid', { links: [] }, 'not_allowed', 'rows'],
    ['unknown layout', { links: [] }, 'not_allowed', 'giant'],
    ['13 cards', { links: Array.from({ length: 13 }, () => card({})) }, 'too_many', 'large'],
    ['title too long', { links: [card({ title: 'x'.repeat(61) })] }, 'too_long', 'large'],
  ];
  for (const [name, content, code, variant] of cases) {
    const r = V2.validateDesignV2(doc([grid(content, variant)]), { cloudName: 'dwqc6n7rn' });
    assert.equal(r.ok, false, name);
    assert.ok(r.errors.some((e) => e.code === code), name + ': ' + JSON.stringify(r.errors));
  }
  // the Links list and the Links grid follow one rule (same field names, same link and image checks)
  assert.deepEqual(V2.describeBlocks().linksGrid.fields, V2.describeBlocks().linksList.fields);
});
test('no new draft is ever created by Save Draft; the draft limit and creation log are untouched', async () => {
  assert.deepEqual(S.draftWrites, [], 'no landingPage.create / studioDraftCreation write');
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'src', 'lpV3', 'studioPagesController.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  for (const word of ['landingPage.create', 'landingPage.update', 'studioDraftCreation', 'pageDesignVersion', 'publishedVersionId']) assert.ok(!src.includes(word), 'the controller never names ' + word);
});

(async () => {
  srv = await S.start();
  let passed = 0, failed = 0;
  console.log('studioDesignV2');
  for (const t of tests) {
    try { await t.fn(); passed++; console.log('  ok  ' + t.name); }
    catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + (e && e.message)); }
  }
  await srv.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  if (failed) process.exitCode = 1;
})();
