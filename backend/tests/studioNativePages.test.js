// ============================================================
// studioNativePages.test.js — Landing Page Studio V3, E4B: native Studio V3
// pages (POST /studio/drafts with a schema version 2 document; lpV3/coreV2.js,
// studioDraftsController.js, studioPagesController.js).
//
// The real routes, requireAuth and requireVerifiedEmail on the in-memory
// database of helpers/studioPagesServer.js. Checked: every template the React
// Studio offers (studio-app/src/data/qraivyTemplates.json) passes the server's
// validator as a native page; a native page is created exactly like any draft
// (one draft LandingPage, its PageDesign with schemaVersion 2 and no
// preservedV1 / convertedFrom, one creation log row; owner = session); the
// same verified email, 3-draft limit, 5-per-24-hours limit and requestId
// replay; refused: an original or convertedFrom smuggled in, placeholders,
// demo images, language mismatch, mixed origins; a native page saves and
// reopens without ever gaining an original; converted pages stay separate.
//
// Run: node tests/studioNativePages.test.js
// ============================================================
const S = require('./helpers/studioPagesServer.js'); // first: it prepares the module cache
const assert = require('assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const V2 = require('../src/lpV3/coreV2');
const { LIMITS } = require('../src/lpV3/draftPolicy');
const { imageScope } = require('../src/data/studioImages');
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
let srv;
async function call(method, p, token, body) {
  const headers = Object.assign(token ? { Authorization: 'Bearer ' + token } : {}, body !== undefined ? { 'Content-Type': 'application/json' } : {});
  const r = await fetch(srv.origin + p, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  let json = null;
  try { json = await r.json(); } catch (e) { json = null; }
  return { status: r.status, body: json };
}
const TEMPLATES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'studio-app', 'src', 'data', 'qraivyTemplates.json'), 'utf8'));
// the test server's cloud (helpers/studioPagesServer.js); the Studio fills {cloud} from config/connection.js
const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const withName = (v, name) => (v === '{name}' ? name : typeof v === 'string' && v.includes('{cloud}') ? v.split('{cloud}').join(CLOUD) : Array.isArray(v) ? v.map((x) => withName(x, name)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, withName(x, name)])) : v);
// the document the React Studio builds for a template (lib/nativePage.js buildNativeDocument)
function nativeDoc(templateId, name = 'Bäckerei Test', language = 'de') {
  const t = TEMPLATES.templates.find((x) => x.id === templateId);
  return { schemaVersion: 2, editor: 'emergent', settings: { language }, blocks: t.blocks.map((b, i) => ({ id: 'n-' + b.type + '-t' + i, type: b.type, variant: b.variant, visible: true, content: withName(JSON.parse(JSON.stringify(b.content)), name) })) };
}
const body = (design, extra = {}) => Object.assign({ name: 'Bäckerei Test', language: 'de', kind: 'business', design, origin: { source: 'studio-v3', template: 'blank', language: 'de' }, requestId: crypto.randomUUID() }, extra);
const create = (token, b) => call('POST', '/studio/drafts', token, b);
const newRows = () => S.db.pages.filter((p) => String(p.id).startsWith('lp_new_'));
const designOf = (page) => S.db.pageDesigns.find((d) => d.landingPageId === page.id);

test('every template and every new-block default passes the server validator as a NATIVE page (new-page image rule)', () => {
  for (const t of TEMPLATES.templates) {
    const r = V2.validateDesignV2(nativeDoc(t.id), { cloudName: CLOUD, images: imageScope(S.ANNA), requireNative: true });
    assert.equal(r.ok, true, t.id + ': ' + JSON.stringify(r.errors));
    assert.equal(r.native, true);
    assert.ok(!('preservedV1' in r.design) && !('convertedFrom' in r.design));
  }
  const defaults = Object.entries(TEMPLATES.blockDefaults).map(([type, d], i) => ({ id: 'n-d' + i, type, variant: d.variant, visible: true, content: withName(d.content, 'X') }));
  const r = V2.validateDesignV2({ schemaVersion: 2, editor: 'emergent', settings: { language: 'en' }, blocks: defaults }, { cloudName: CLOUD, images: imageScope(S.ANNA), requireNative: true });
  // a template image in any other cloud is refused (so {cloud} must be the environment's own)
  const other = JSON.parse(JSON.stringify(nativeDoc('creator')).split(CLOUD).join('another-cloud'));
  assert.ok(V2.validateDesignV2(other, { cloudName: CLOUD, images: imageScope(S.ANNA), requireNative: true }).errors.some((e) => e.code === 'invalid_image'));
  assert.equal(r.ok, true, JSON.stringify(r.errors));
  assert.ok(!/unsplash|nova|sonnenkreis|nachtmahl/i.test(JSON.stringify(TEMPLATES)), 'no demo content in templates');
});

test('create: a native page is one draft LandingPage + PageDesign v2 (no original) + one log row; owner = session', async () => {
  S.resetDrafts();
  const r = await create('tok_anna', body(nativeDoc('local-business'), { origin: { source: 'studio-v3', template: 'local-business', language: 'de' } }));
  assert.equal(r.status, 201, JSON.stringify(r.body));
  assert.equal(r.body.created, true);
  assert.equal(r.body.revision, 1);
  assert.equal(r.body.design.schemaVersion, 2);
  const [page] = newRows();
  assert.equal(page.userId, S.ANNA);
  assert.equal(page.status, 'draft');
  assert.equal(page.sections, null);
  assert.equal(page.businessName, 'Bäckerei Test');
  const d = designOf(page);
  assert.equal(d.schemaVersion, 2);
  assert.equal(d.draftRevision, 1);
  assert.ok(!('preservedV1' in d.draft) && !('convertedFrom' in d.draft), 'native: no original');
  assert.deepEqual(d.origin, { source: 'studio-v3', template: 'local-business', language: 'de' });
  // exactly D1's writes (the log also drops its own rows older than 7 days, as for every draft)
  assert.deepEqual(S.draftWrites.map((w) => w.op).sort(), ['landingPage.create', 'pageDesign.create', 'studioDraftCreation.create', 'studioDraftCreation.deleteMany'].sort());
});

test('reopen and save: GET ?schema=2 returns it; the legacy Studio gets 422; saves never add an original (even if the request sends one)', async () => {
  const [page] = newRows();
  const g = await call('GET', '/studio/pages/' + page.slug + '/design?schema=2', 'tok_anna');
  assert.equal(g.status, 200);
  assert.equal(g.body.schemaVersion, 2);
  assert.deepEqual(g.body.design, designOf(page).draft);
  const legacy = await call('GET', '/studio/pages/' + page.slug + '/design', 'tok_anna');
  assert.equal(legacy.status, 422);
  assert.equal(legacy.body.error, 'newer_schema');
  const edited = JSON.parse(JSON.stringify(g.body.design));
  edited.blocks[0].content.headline = { de: 'Frisch gebacken', en: 'Freshly baked' };
  edited.blocks.push({ id: 'n-gallery-x1', type: 'gallery', variant: 'grid', visible: true, content: { title: 'Galerie', images: [] } });
  const smuggle = Object.assign({}, edited, { preservedV1: S.SHOP_DRAFT, convertedFrom: { schemaVersion: 1, source: 'draft', revision: 4 } });
  const s = await call('PUT', '/studio/pages/' + page.slug + '/design', 'tok_anna', { design: smuggle, baseRevision: 1 });
  assert.equal(s.status, 200, JSON.stringify(s.body));
  assert.equal(s.body.revision, 2);
  assert.equal(s.body.converted, false, 'a native page never needs the conversion confirmation');
  const d = designOf(page);
  assert.ok(!('preservedV1' in d.draft) && !('convertedFrom' in d.draft), 'the request\'s original is ignored');
  assert.equal(d.draft.blocks[0].content.headline.de, 'Frisch gebacken');
  assert.equal(d.draft.blocks.length, 5);
  const ph = JSON.parse(JSON.stringify(edited));
  ph.blocks.push({ id: 'p1', type: 'qraivyPlaceholder', variant: 'notice', visible: true, content: { sourceType: 'text', sourceSectionId: 's_x00001', reason: 'no_equivalent', label: 'x' } });
  const bad = await call('PUT', '/studio/pages/' + page.slug + '/design', 'tok_anna', { design: ph, baseRevision: 2 });
  assert.equal(bad.status, 422);
  assert.ok(bad.body.errors.some((e) => e.code === 'placeholder_needs_original'));
  assert.equal((await call('PUT', '/studio/pages/' + page.slug + '/design', 'tok_anna', { design: edited, baseRevision: 1 })).status, 409, 'stale revision');
  assert.equal(JSON.stringify(S.db.pages.find((p) => p.id === page.id).sections), 'null', 'the LandingPage is never written by a save');
});

test('create refusals (422/400) write nothing: original or convertedFrom smuggled, placeholder, demo image, language, mixed origins, unknown fields', async () => {
  S.resetDrafts();
  const D = () => nativeDoc('blank');
  const cases = [
    [body(Object.assign(D(), { preservedV1: S.SHOP_DRAFT, convertedFrom: { schemaVersion: 1, source: 'draft', revision: 1 } })), 422, 'not_allowed'],
    [body(Object.assign(D(), { preservedV1: S.SHOP_DRAFT })), 422, 'required'],
    [body((() => { const d = D(); d.blocks.push({ id: 'p1', type: 'qraivyPlaceholder', variant: 'notice', content: { sourceType: 'text', sourceSectionId: 's_x00001', reason: 'no_equivalent' } }); return d; })()), 422, 'placeholder_needs_original'],
    [body((() => { const d = D(); d.blocks[0].content.portrait = 'https://images.unsplash.com/photo-1?w=800'; return d; })()), 422, 'invalid_image'],
    [body((() => { const d = D(); d.blocks[0].content.portrait = 'https://res.cloudinary.com/' + CLOUD + '/image/upload/qraivy-studio/user_ben/x.jpg'; return d; })()), 422, 'image_not_allowed'],
    [body((() => { const d = D(); d.blocks.push({ id: 'w1', type: 'wallet', variant: 'classic', content: {} }); return d; })()), 422, 'block_type_not_allowed'],
    [body(Object.assign(D(), { settings: { language: 'en' } })), 422, 'language_mismatch'],
    [body(Object.assign(D(), { html: '<b>' })), 422, 'unknown_field'],
  ];
  for (const [b, status, code] of cases) {
    const r = await create('tok_anna', b);
    assert.equal(r.status, status, code + ': ' + JSON.stringify(r.body));
    assert.ok(JSON.stringify(r.body.errors || []).includes(code), code + ': ' + JSON.stringify(r.body));
  }
  // origins never mixed: onboarding belongs to a v1 design, studio-v3 to a v2 design
  assert.equal((await create('tok_anna', body(D(), { origin: { source: 'onboarding', template: 'bakery' } }))).status, 400);
  assert.equal((await create('tok_anna', body(D(), { origin: { source: 'studio-v3', palette: 'warm' } }))).status, 400);
  assert.equal((await create('tok_anna', body(D(), { origin: { source: 'studio-v3', exampleSectionIds: ['s_abcd01'] } }))).status, 400);
  const v1 = { schemaVersion: 1, settings: { language: 'de' }, pages: [{ id: 'start', title: 'Start', sections: [{ id: 's_hero01', type: 'hero', variant: 'simple', data: { headline: 'x' } }] }] };
  assert.equal((await create('tok_anna', body(v1, { origin: { source: 'studio-v3' } }))).status, 400);
  assert.deepEqual(newRows(), []);
  assert.deepEqual(S.draftWrites, []);
});

test('the same verified email and limits apply: 401, unverified 403, 3 unpublished drafts (409), 5 creations / 24 h (429)', async () => {
  S.resetDrafts();
  assert.equal((await create(null, body(nativeDoc('blank')))).status, 401);
  const dana = await create('tok_dana', body(nativeDoc('blank')));
  assert.equal(dana.status, 403);
  assert.equal(dana.body.error, 'email_unverified');
  // Anna already has one unpublished draft (anna-draft): two native pages reach the limit of 3
  const active = () => S.db.pages.filter((p) => p.userId === S.ANNA && p.status === 'draft').length;
  assert.equal(active(), 1);
  assert.equal((await create('tok_anna', body(nativeDoc('blank')))).status, 201);
  assert.equal((await create('tok_anna', body(nativeDoc('creator'), { kind: 'creator', origin: { source: 'studio-v3', template: 'creator' } }))).status, 201);
  assert.equal(active(), LIMITS.activeDrafts);
  const lim = await create('tok_anna', body(nativeDoc('local-business')));
  assert.equal(lim.status, 409);
  assert.equal(lim.body.error, 'draft_limit');
  assert.equal(newRows().length, 2);
  // rate limit: 5 creations in 24 hours (deleted drafts still count)
  S.resetDrafts();
  for (let i = 0; i < LIMITS.creationsPerWindow; i++) S.db.draftLog.push({ id: 'log' + i, userId: S.BEN, landingPageId: null, requestId: null, requestHash: 'x', createdAt: new Date(Date.now() - 1000 * (i + 1)) });
  const rl = await create('tok_ben', body(nativeDoc('blank')));
  assert.equal(rl.status, 429);
  assert.equal(rl.body.error, 'draft_rate_limit');
});

test('requestId replay: the same decision returns the same page; other content under the same id is a conflict', async () => {
  S.resetDrafts();
  const b = body(nativeDoc('blank'));
  const a = await create('tok_anna', b);
  assert.equal(a.status, 201);
  const again = await create('tok_anna', b);
  assert.equal(again.status, 200);
  assert.equal(again.body.created, false);
  assert.equal(again.body.page.slug, a.body.page.slug);
  assert.equal(newRows().length, 1, 'never a second page');
  const other = await create('tok_anna', Object.assign({}, b, { design: nativeDoc('creator') }));
  assert.equal(other.status, 409);
  assert.equal(other.body.error, 'request_id_conflict');
});

test('converted pages stay separate: a v1 draft still needs the confirmed conversion and keeps its original', async () => {
  S.resetDesigns();
  const doc = { schemaVersion: 2, editor: 'emergent', settings: { language: 'de' }, blocks: [{ id: 'q-s_hero01', type: 'hero', variant: 'poster', visible: true, content: { headline: 'x', socials: {} } }] };
  const no = await call('PUT', '/studio/pages/anna-shop/design', 'tok_anna', { design: doc, baseRevision: 4 });
  assert.equal(no.status, 409);
  assert.equal(no.body.error, 'conversion_not_confirmed');
  const ok = await call('PUT', '/studio/pages/anna-shop/design', 'tok_anna', { design: doc, baseRevision: 4, confirmConversion: true });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const row = S.db.pageDesigns.find((d) => d.landingPageId === 'lp_anna_shop');
  assert.equal(JSON.stringify(row.draft.preservedV1), JSON.stringify(S.SHOP_DRAFT));
  // a converted document can never drop its original either: the validator requires both or neither
  assert.equal(V2.validateDesignV2(Object.assign({}, row.draft, { convertedFrom: undefined })).ok, false);
});

// E6.3: the Links grid on a native page: created, saved with both layouts' content and reopened exactly
test('E6.3 Links grid: a native page saves a Links grid and reopens it exactly (both layouts)', async () => {
  const c = await create('tok_carl', body(nativeDoc('blank', 'Grid Test'), { name: 'Grid Test' }));
  assert.equal(c.status, 201, JSON.stringify(c.body));
  const slug = c.body.page.slug;
  let rev = c.body.revision;
  const hero = nativeDoc('blank', 'Grid Test').blocks[0];
  for (const variant of ['large', 'compact']) {
    const grid = { id: 'n-linksGrid-1', type: 'linksGrid', variant, visible: true, content: { title: { en: 'Highlights', de: 'Highlights' }, links: [
      { title: { en: 'Website', de: 'Website' }, subtitle: '', image: '', url: 'https://example.com/' },
      { title: 'Anrufen', subtitle: 'Mo-Fr', image: '', url: 'tel:+49731123456' },
      { title: { en: 'Third', de: 'Dritte' }, subtitle: '', image: '', url: '' },
    ] } };
    const saved = await call('PUT', '/studio/pages/' + slug + '/design', 'tok_carl', { design: { schemaVersion: 2, editor: 'emergent', blocks: [hero, grid], settings: { language: 'de' } }, baseRevision: rev });
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    rev = saved.body.revision;
    const again = await call('GET', '/studio/pages/' + slug + '/design?schema=2', 'tok_carl');
    assert.equal(again.status, 200);
    assert.deepEqual(again.body.design.blocks.map((b) => [b.type, b.variant]), [['hero', hero.variant], ['linksGrid', variant]]);
    assert.deepEqual(again.body.design.blocks[1].content, grid.content);
    assert.ok(!('preservedV1' in again.body.design), 'still a native page');
  }
});

(async () => {
  srv = await S.start();
  let passed = 0, failed = 0;
  console.log('studioNativePages');
  for (const t of tests) {
    try { await t.fn(); passed++; console.log('  ok  ' + t.name); }
    catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + (e && e.message)); }
  }
  await srv.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  if (failed) process.exitCode = 1;
})();
