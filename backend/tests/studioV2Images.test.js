// ============================================================
// studioV2Images.test.js — Landing Page Studio V3, E5: images in the React
// Studio's schema version 2 documents (Hero portrait, Gallery images).
//
// The real routes on the in-memory database (helpers/studioPagesServer.js);
// Cloudinary's upload_stream is replaced in-process (nothing leaves the
// machine). Checked: an image uploaded for the owner's page (POST
// /studio/pages/:slug/images) is accepted in a v2 Save Draft of a native and
// of a converted page, replaced and removed, and reopens exactly; another
// account's images, demo images and foreign clouds are refused; the upload
// itself writes nothing to the database and never deletes anything; the
// other account cannot upload to the owner's page.
//
// Run: node tests/studioV2Images.test.js
// ============================================================
const S = require('./helpers/studioPagesServer.js'); // first: it prepares the module cache
const assert = require('assert/strict');
const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');
const L = require('../src/services/studioImageUploadLimiter');
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
let srv;
const CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const U = (p) => 'https://res.cloudinary.com/' + CLOUD + '/image/upload/' + p;
const JPEG = () => Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), crypto.randomBytes(2000)]);
const cloud = { calls: [], destroyed: 0 };
cloudinary.uploader.upload_stream = (opts, cb) => ({
  end: (buf) => {
    cloud.calls.push({ folder: opts.folder, overwrite: opts.overwrite });
    setImmediate(() => cb(null, { public_id: opts.folder + '/' + opts.public_id, version: 1731000000, format: 'jpg', resource_type: 'image', width: 2400, height: 1600, bytes: buf.length,
      secure_url: U('v1731000000/' + opts.folder + '/' + opts.public_id + '.jpg') }));
  },
});
// anything that could delete would be counted (nothing in the Studio may call it)
cloudinary.uploader.destroy = async () => { cloud.destroyed++; return { result: 'ok' }; };
Object.assign(process.env, { CLOUDINARY_API_KEY: 'test-key', CLOUDINARY_API_SECRET: 'test-secret' });

async function call(method, p, token, body) {
  const headers = Object.assign(token ? { Authorization: 'Bearer ' + token } : {}, body !== undefined ? { 'Content-Type': 'application/json' } : {});
  const r = await fetch(srv.origin + p, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  let json = null;
  try { json = await r.json(); } catch (e) { json = null; }
  return { status: r.status, body: json };
}
async function upload(slug, token) {
  const form = new FormData();
  form.append('image', new Blob([JPEG()], { type: 'image/jpeg' }), 'photo.jpg');
  const r = await fetch(srv.origin + '/studio/pages/' + slug + '/images', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: form });
  return { status: r.status, body: await r.json().catch(() => null) };
}
const hero = (portrait) => ({ id: 'n-hero-a1', type: 'hero', variant: 'poster', visible: true, content: { name: 'Anna', headline: { en: 'Hi', de: 'Hallo' }, portrait, socials: {}, marquee: { en: [], de: [] }, focusY: 50, zoom: 100, fontKey: 'fraunces', nameSize: 52, align: 'left', overlay: 'sunset', bgTone: 'default' } });
const gallery = (images) => ({ id: 'n-gallery-a1', type: 'gallery', variant: 'grid', visible: true, content: { title: 'Galerie', images } });
const doc = (blocks) => ({ schemaVersion: 2, editor: 'emergent', settings: { language: 'de' }, blocks });
let native; // the native page created for these tests
const designOf = (slug) => S.db.pageDesigns.find((d) => d.landingPageId === S.db.pages.find((p) => p.slug === slug).id);

test('setup: a native page for the owner', async () => {
  S.resetDrafts(); S.resetDesigns(); L._resetStudioUploadLimiter();
  const r = await call('POST', '/studio/drafts', 'tok_anna', { name: 'Bild Test', language: 'de', design: doc([hero('')]), requestId: crypto.randomUUID() });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  native = r.body.page.slug;
});

test('upload stores in the owner\'s own page folder, overwrite off, and writes nothing to the database', async () => {
  const writesBefore = S.designWrites.length;
  const page = S.db.pages.find((p) => p.slug === native);
  const r = await upload(native, 'tok_anna');
  assert.equal(r.status, 201, JSON.stringify(r.body));
  assert.ok(r.body.image.url.startsWith(U('')));
  assert.ok(r.body.image.url.includes('/' + S.ANNA + '/' + page.id + '/'), 'tenant + page folder');
  assert.equal(cloud.calls.at(-1).overwrite, false);
  assert.equal(S.designWrites.length, writesBefore, 'the upload changes no draft');
  assert.equal(cloud.destroyed, 0);
});

test('native page: Save Draft with an uploaded Hero image and gallery images; reopen returns them exactly', async () => {
  const a = (await upload(native, 'tok_anna')).body.image.url;
  const b = (await upload(native, 'tok_anna')).body.image.url;
  const c = (await upload(native, 'tok_anna')).body.image.url;
  const r = await call('PUT', '/studio/pages/' + native + '/design', 'tok_anna', { design: doc([hero(a), gallery([b, c])]), baseRevision: 1 });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const g = await call('GET', '/studio/pages/' + native + '/design?schema=2', 'tok_anna');
  assert.equal(g.body.design.blocks[0].content.portrait, a);
  assert.deepEqual(g.body.design.blocks[1].content.images, [b, c]);
});

test('replace and remove: a new upload replaces the Hero image; removing it saves an empty image; gallery item removed', async () => {
  const d = designOf(native).draft;
  const fresh = (await upload(native, 'tok_anna')).body.image.url;
  const replaced = await call('PUT', '/studio/pages/' + native + '/design', 'tok_anna', { design: doc([hero(fresh), gallery(d.blocks[1].content.images)]), baseRevision: 2 });
  assert.equal(replaced.status, 200, JSON.stringify(replaced.body));
  assert.equal(designOf(native).draft.blocks[0].content.portrait, fresh);
  const removed = await call('PUT', '/studio/pages/' + native + '/design', 'tok_anna', { design: doc([hero(''), gallery(d.blocks[1].content.images.slice(1))]), baseRevision: 3 });
  assert.equal(removed.status, 200, JSON.stringify(removed.body));
  assert.equal(designOf(native).draft.blocks[0].content.portrait, '');
  assert.equal(designOf(native).draft.blocks[1].content.images.length, 1);
  assert.equal(cloud.destroyed, 0, 'removing an image never deletes it from storage');
  // a picture the page held before can be put back (it is still the owner's)
  const back = await call('PUT', '/studio/pages/' + native + '/design', 'tok_anna', { design: doc([hero(d.blocks[0].content.portrait)]), baseRevision: 4 });
  assert.equal(back.status, 200, JSON.stringify(back.body));
});

test('refused (422, nothing written): another account\'s image, a demo image, a foreign cloud, a non-image URL', async () => {
  const rev = designOf(native).draftRevision;
  const before = JSON.stringify(designOf(native).draft);
  for (const [url, code] of [
    [U('v1/qraivy-studio/' + S.BEN + '/lp_ben/img-1.jpg'), 'image_not_allowed'],
    ['https://images.unsplash.com/photo-1?w=800', 'invalid_image'],
    ['https://res.cloudinary.com/another-cloud/image/upload/v1/qraivy-studio/' + S.ANNA + '/x/img.jpg', 'invalid_image'],
    ['https://example.com/a.jpg', 'invalid_image'],
  ]) {
    for (const blocks of [[hero(url)], [hero(''), gallery([url])]]) {
      const r = await call('PUT', '/studio/pages/' + native + '/design', 'tok_anna', { design: doc(blocks), baseRevision: rev });
      assert.equal(r.status, 422, url);
      assert.ok(r.body.errors.some((e) => e.code === code), url + ': ' + JSON.stringify(r.body.errors));
    }
  }
  assert.equal(JSON.stringify(designOf(native).draft), before);
});

test('another account cannot upload to the owner\'s page; signed out cannot upload; unverified cannot upload', async () => {
  const n = cloud.calls.length;
  assert.equal((await upload(native, 'tok_ben')).status, 403);
  assert.equal((await upload(native, null)).status, 401);
  assert.equal((await upload(native, 'tok_dana')).status, 403);
  assert.equal(cloud.calls.length, n, 'refused before storage was called');
});

test('converted page: an uploaded image saves in the v2 document; preservedV1 stays the original', async () => {
  S.resetDesigns();
  const url = (await upload('anna-shop', 'tok_anna')).body.image.url;
  const blocks = [hero(url), { id: 'q-s_deals01', type: 'qraivyPlaceholder', variant: 'notice', visible: true, content: { sourceType: 'dealsOffers', sourceSectionId: 's_deals01', reason: 'live_data', label: 'x' } }];
  blocks[0].id = 'q-s_hero01';
  const r = await call('PUT', '/studio/pages/anna-shop/design', 'tok_anna', { design: doc(blocks), baseRevision: 4, confirmConversion: true });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const row = S.db.pageDesigns.find((d) => d.landingPageId === 'lp_anna_shop');
  assert.equal(row.draft.blocks[0].content.portrait, url);
  assert.equal(JSON.stringify(row.draft.preservedV1), JSON.stringify(S.SHOP_DRAFT));
});

(async () => {
  srv = await S.start();
  let passed = 0, failed = 0;
  console.log('studioV2Images');
  for (const t of tests) {
    try { await t.fn(); passed++; console.log('  ok  ' + t.name); }
    catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + (e && e.message)); }
  }
  await srv.close();
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  if (failed) process.exitCode = 1;
})();
