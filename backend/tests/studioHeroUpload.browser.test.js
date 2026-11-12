// ============================================================
// studioHeroUpload.browser.test.js — Landing Page Studio V3, Image Phase 2:
// Hero image Upload / Replace / Remove in a real browser.
//
// The real Studio files against the real Studio routes, including the real
// upload endpoint POST /studio/pages/:slug/images (helpers/studioPagesServer.js:
// in memory; only PageDesign may be written). Cloudinary's upload_stream is
// replaced in this process (nothing leaves the machine), and can be held open
// to look at the "Uploading …" state. Checked: no upload without an owner page
// or on the Simple layout; one upload at a time (no double submit); a
// successful upload puts the Studio-owned address into the local design only
// (no save, no draft write: Unsaved changes, Undo); Save Draft persists it and
// the server accepts it (ownership rule); Replace uploads a new, separate asset
// (never overwrite, nothing deleted); Remove changes the design only; every
// failure keeps the current image and shows a fixed message (no server text);
// the preview shows the image with the Overlay shade and readability guard,
// and the Split layout.
//
// Run: node tests/studioHeroUpload.browser.test.js
// ============================================================
const S = require('./helpers/studioPagesServer.js'); // first: it prepares the module cache
const assert = require('assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { v2: cloudinary } = require('cloudinary');
const L = require('../src/services/studioImageUploadLimiter');
let puppeteer = null;
try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = null; }
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));

const tests = [];
const test = (name, fn) => tests.push({ name, fn });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
let browser, srv;
const CLOUD = 'test-cloud';

// ── Cloudinary stand-in: records every call; `hold` keeps the next upload open until released ──
const cloud = { calls: [], destroyed: [], next: 'ok', hold: null };
cloudinary.uploader.upload_stream = (opts, cb) => ({
  end: (buf) => {
    cloud.calls.push({ opts, bytes: buf.length });
    const answer = () => {
      if (cloud.next === 'error') return cb(new Error('Cloudinary internal: api_secret mismatch'));
      return cb(null, { public_id: opts.folder + '/' + opts.public_id, version: 1731000000, format: 'png', resource_type: 'image', width: 2400, height: 1600, bytes: buf.length,
        secure_url: 'https://res.cloudinary.com/' + CLOUD + '/image/upload/v1731000000/' + opts.folder + '/' + opts.public_id + '.png' });
    };
    if (cloud.hold) cloud.hold.then(answer); else setImmediate(answer);
  },
});
for (const k of ['destroy', 'delete_resources']) cloudinary.uploader[k] = (...a) => { cloud.destroyed.push(k); return Promise.resolve({}); };
function storage(on) {
  process.env.CLOUDINARY_CLOUD_NAME = CLOUD;
  if (on) Object.assign(process.env, { CLOUDINARY_API_KEY: 'k', CLOUDINARY_API_SECRET: 's' });
  else { delete process.env.CLOUDINARY_API_KEY; delete process.env.CLOUDINARY_API_SECRET; }
}
function fresh() { cloud.calls.length = 0; cloud.destroyed.length = 0; cloud.next = 'ok'; cloud.hold = null; L._resetStudioUploadLimiter(); storage(true); S.resetDesigns(); }

// small test files (the server checks the first bytes; Cloudinary is the stand-in)
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'qraivy-hero-'));
const PNG_HEADER = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const file = (name, buf) => { const p = path.join(DIR, name); fs.writeFileSync(p, buf); return p; };
const PNG_A = file('hero-a.png', Buffer.concat([PNG_HEADER, Buffer.alloc(200, 1)]));
const PNG_B = file('hero-b.png', Buffer.concat([PNG_HEADER, Buffer.alloc(300, 2)]));
const GIF = file('anim.gif', Buffer.concat([Buffer.from('GIF89a'), Buffer.alloc(50)]));
const BIG = file('big.png', Buffer.concat([PNG_HEADER, Buffer.alloc(5 * 1024 * 1024 + 10)]));

async function open({ token = 'tok_anna', query = '?slug=anna-shop', lang = 'en' } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.evaluateOnNewDocument((tok, l) => {
    if (window.top !== window) return;
    try { localStorage.setItem('qraivy_lang', l); localStorage.setItem('qraivy.studio.templates', 'collapsed'); localStorage.removeItem('qraivy.studio.panels'); } catch (e) {}
    if (tok !== null) window.Clerk = { session: { id: 'sess_' + tok, getToken: function () { return Promise.resolve(tok); } }, addListener: function () {}, signOut: function () { return new Promise(function () {}); } };
  }, token, lang);
  const log = { errors: [], external: [] };
  page.on('pageerror', (e) => log.errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.setRequestInterception(true);
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (FONT_HOSTS.includes(u.host)) return r.respond({ status: 200, contentType: 'text/css', body: '' });
    if (/^https?:$/.test(u.protocol) && u.origin !== srv.origin) { log.external.push(r.url()); return r.abort(); }
    return r.continue();
  });
  const before = S.apiLog.length;
  await page.goto(srv.origin + '/studio.html' + query, { waitUntil: 'networkidle0' });
  if (await page.evaluate(() => { const b = document.querySelector('button[data-device="desktop"]'); if (!b || !b.offsetParent || b.getAttribute('aria-checked') === 'true') return false; b.click(); return true; })) {
    const h = await page.$('#st-canvas iframe[data-device="desktop"]'); const f = h && await h.contentFrame();
    if (f) await f.waitForSelector('[data-v3-id]', { timeout: 5000 }).catch(() => {});
    await sleep(150);
  }
  await until(async () => ['loaded', 'signin', 'empty', 'notfound', 'error'].includes(await page.$eval('#st-page-status', (n) => n.getAttribute('data-state'))), 'page bar settled');
  return { page, log, api: () => S.apiLog.slice(before).map((c) => c.method + ' ' + c.path) };
}
async function until(fn, what, ms = 6000) {
  const end = Date.now() + ms;
  for (;;) { const v = await fn().catch(() => null); if (v) return v; if (Date.now() > end) throw new Error('timed out: ' + what); await sleep(50); }
}
const F = '#st-fields [data-path="data.backgroundImage"]';
const srcdoc = (page) => page.$eval('#st-canvas iframe[data-device="desktop"]', (f) => f.srcdoc);
async function heroTab(page, tab) {
  await page.click('#st-tab-sections');
  await page.click('#st-outline [data-id="s_hero01"]');
  await page.click('[data-insp="' + tab + '"]');
}
async function layout(page, v) {
  await heroTab(page, 'style');
  await page.select('#st-fields [data-path="variant"] select', v);
  await heroTab(page, 'content');
}
const control = (page) => page.evaluate((sel) => {
  const box = document.querySelector(sel);
  const b = box.querySelector('[data-action="upload-image"]'), rm = box.querySelector('[data-action="remove-image"]'), st = box.querySelector('[data-role="upload-status"]');
  return { text: b.textContent, disabled: b.disabled, busy: b.getAttribute('aria-busy'), remove: !rm.disabled, info: box.querySelector('[data-hint="upload"]').textContent,
    status: st.hidden ? '' : st.textContent, state: st.getAttribute('data-state'), urlFields: box.querySelectorAll('input:not([type="file"])').length };
}, F);
const heroImage = (page) => page.evaluate(() => (window.QraivyStudio.editor.draft().pages[0].sections[0].data || {}).backgroundImage || '');
const pick = async (page, p) => { const input = await page.$(F + ' input[type="file"]'); await input.uploadFile(p); };
const uploadsSent = (api) => api().filter((c) => c.startsWith('POST /studio/pages/') && c.endsWith('/images'));
const saved = () => S.db.pageDesigns.find((d) => d.landingPageId === 'lp_anna_shop');

test('no upload on the sample page (signed out): the button says why; nothing is sent', async () => {
  fresh();
  const { page, api } = await open({ token: null, query: '' });
  await heroTab(page, 'content');
  const c = await control(page);
  assert.equal(c.disabled, true);
  assert.equal(c.info, 'Open one of your pages to upload an image.');
  assert.equal(c.urlFields, 0, 'no field to type or paste an image address');
  assert.deepEqual(uploadsSent(api), []);
  assert.equal(cloud.calls.length, 0);
  await page.close();
});

test('Simple layout: no upload (it shows no image), with the reason; Overlay enables "Upload image" (JPEG, PNG or WebP, up to 5 MB)', async () => {
  fresh();
  const { page, log } = await open();
  await heroTab(page, 'content');
  let c = await control(page);
  assert.deepEqual([c.text, c.disabled, c.remove], ['Upload image', true, false]);
  assert.equal(c.info, 'Choose the Overlay or Split layout (Style) to show an image.');
  await layout(page, 'overlay');
  c = await control(page);
  assert.deepEqual([c.text, c.disabled, c.info], ['Upload image', false, 'JPEG, PNG or WebP, up to 5 MB.']);
  assert.deepEqual(log.errors, []);
  await page.close();
});

test('upload: "Uploading …" and no second submission while it runs; then the Studio-owned address enters the LOCAL design only (no save, no draft write) and the preview shows it with the Overlay shade and guard', async () => {
  fresh();
  const { page, api, log } = await open();
  await layout(page, 'overlay');
  const storedBefore = JSON.stringify(saved());
  let release; cloud.hold = new Promise((r) => { release = r; });
  await pick(page, PNG_A);
  await until(async () => (await control(page)).busy === 'true', 'busy');
  let c = await control(page);
  assert.deepEqual([c.text, c.disabled, c.remove, c.status, c.state], ['Uploading …', true, false, 'Uploading …', 'busy']);
  // a second click and a second chosen file while it runs: ignored
  await page.$eval(F + ' [data-action="upload-image"]', (b) => { b.disabled = false; b.click(); b.disabled = true; });
  await pick(page, PNG_B);
  await sleep(300);
  release();
  await until(async () => (await heroImage(page)).includes('/qraivy-studio/user_anna/lp_anna_shop/img-'), 'address in the design');
  assert.equal(uploadsSent(api).length, 1, 'exactly one upload request');
  assert.equal(cloud.calls.length, 1);
  const url = await heroImage(page);
  assert.match(url, /^https:\/\/res\.cloudinary\.com\/test-cloud\/image\/upload\/c_limit,h_1600,w_1600\/v1731000000\/qraivy-studio\/user_anna\/lp_anna_shop\/img-\d{13}-[0-9a-f]{8}\.png$/);
  c = await control(page);
  assert.deepEqual([c.text, c.disabled, c.remove, c.status, c.state], ['Replace image', false, true, 'Image uploaded. Save Draft to keep it on your page.', 'uploaded']);
  // local only: Unsaved changes, nothing written, no PUT
  assert.equal(JSON.stringify(saved()), storedBefore, 'the stored draft is unchanged');
  assert.deepEqual(api().filter((x) => x.startsWith('PUT ')), []);
  assert.equal(await page.$eval('#st-save-btn', (b) => b.disabled), false, 'Save Draft is available');
  // the preview: the image behind the text, the darkening layer and the readability guard (Phase light-theme fixes)
  await until(async () => (await srcdoc(page)).includes(url), 'preview shows the image');
  const doc = await srcdoc(page);
  assert.ok(doc.includes('class="v3-hero-img"') && doc.includes('class="v3-hero-shade"'), 'overlay image and shade');
  assert.ok(doc.includes('class="v3-hero-guard"'), 'readability guard kept');
  // Undo brings the earlier state back; Redo the image again
  await page.click('#st-undo-btn');
  await until(async () => (await heroImage(page)) === '', 'undo');
  await page.click('#st-redo-btn');
  await until(async () => (await heroImage(page)) === url, 'redo');
  assert.deepEqual(log.errors, []);
  await page.close();
});

test('Save Draft persists the uploaded Hero address (accepted by the server ownership rule); a reload shows it', async () => {
  fresh();
  const { page, api } = await open();
  await layout(page, 'overlay');
  await pick(page, PNG_A);
  await until(async () => (await heroImage(page)).includes('/img-'), 'uploaded');
  const url = await heroImage(page);
  await page.click('#st-save-btn');
  await until(async () => saved().draftRevision === 5, 'saved as revision 5');
  assert.equal(saved().draft.pages[0].sections[0].data.backgroundImage, url);
  assert.equal(saved().draft.pages[0].sections[0].variant, 'overlay');
  assert.equal(api().filter((x) => x.startsWith('PUT ')).length, 1);
  await page.reload({ waitUntil: 'networkidle0' });
  await until(async () => (await heroImage(page)) === url, 'reopened with the image');
  await page.close();
});

test('Replace: a NEW asset with its own id (never overwrite, nothing deleted); the design points at the new one; Remove changes the design only', async () => {
  fresh();
  const { page } = await open();
  await layout(page, 'overlay');
  await pick(page, PNG_A);
  await until(async () => (await heroImage(page)).includes('/img-'), 'first');
  const first = await heroImage(page);
  await pick(page, PNG_B);
  await until(async () => { const u = await heroImage(page); return u.includes('/img-') && u !== first; }, 'replaced');
  const second = await heroImage(page);
  assert.equal(cloud.calls.length, 2);
  assert.notEqual(cloud.calls[0].opts.public_id, cloud.calls[1].opts.public_id);
  assert.ok(cloud.calls.every((x) => x.opts.overwrite === false && x.opts.folder === 'qraivy-studio/user_anna/lp_anna_shop'));
  assert.deepEqual(cloud.destroyed, [], 'the old asset is not deleted');
  assert.ok((await srcdoc(page)).includes(second) && !(await srcdoc(page)).includes(first));
  await page.click(F + ' [data-action="remove-image"]');
  await until(async () => (await heroImage(page)) === '', 'removed');
  assert.ok(!(await srcdoc(page)).includes('class="v3-hero-img"'));
  const c = await control(page);
  assert.deepEqual([c.text, c.remove, c.status], ['Upload image', false, '']);
  assert.deepEqual(cloud.destroyed, [], 'removing deletes nothing in storage');
  await page.close();
});

test('failures keep the current image and the design: 502 storage, 503 unavailable, 429 limit, wrong type and over 5 MB (refused before sending); fixed messages only', async () => {
  fresh();
  const { page, api } = await open();
  await layout(page, 'overlay');
  await pick(page, PNG_A);
  await until(async () => (await heroImage(page)).includes('/img-'), 'a current image');
  const current = await heroImage(page);
  const check = async (msg, state) => {
    await until(async () => (await control(page)).state === state, state);
    const c = await control(page);
    assert.equal(c.status, msg, state);
    assert.ok(!/cloudinary|secret|internal/i.test(c.status));
    assert.equal(await heroImage(page), current, state + ': image unchanged');
    assert.equal(c.disabled, false, state + ': can try again');
  };
  cloud.next = 'error';
  await pick(page, PNG_B);
  await check('The image could not be uploaded. Please try again.', 'failed');
  cloud.next = 'ok';
  storage(false);
  await pick(page, PNG_B);
  await check('Image upload is not available right now. Please try again later.', 'unavailable');
  storage(true);
  // use up the rest of the hourly quota (earlier attempts in this test already count)
  for (let r = L.reserveStudioUploadSlot(S.ANNA); r.ok; r = L.reserveStudioUploadSlot(S.ANNA)) r.slot.commit();
  await pick(page, PNG_B);
  await check('Too many uploads right now. Please try again in 60 min.', 'limit');
  L._resetStudioUploadLimiter();
  const sentBefore = uploadsSent(api).length;
  await pick(page, GIF);
  await check('Only JPEG, PNG and WebP images can be used.', 'unsupported');
  await pick(page, BIG);
  await check('This image is larger than 5 MB. Please choose a smaller one.', 'too_large');
  assert.equal(uploadsSent(api).length, sentBefore, 'wrong type and too large: no request at all');
  await page.close();
});

test('Split layout shows the uploaded image beside the text; switching to Simple hides it in the preview and blocks new uploads (stored image still removable)', async () => {
  fresh();
  const { page } = await open();
  await layout(page, 'split');
  await pick(page, PNG_A);
  await until(async () => (await heroImage(page)).includes('/img-'), 'uploaded');
  const url = await heroImage(page);
  await until(async () => (await srcdoc(page)).includes(url), 'split preview');
  assert.ok((await srcdoc(page)).includes('class="v3-hero-media"'));
  await layout(page, 'simple');
  await until(async () => !(await srcdoc(page)).includes(url), 'simple shows no image');
  const c = await control(page);
  assert.deepEqual([c.disabled, c.remove, c.text], [true, true, 'Replace image']);
  await page.close();
});

test('German texts; Products, Gallery and Text keep their "later" image controls (no upload there)', async () => {
  fresh();
  const { page } = await open({ lang: 'de' });
  await layout(page, 'overlay');
  const c = await control(page);
  assert.deepEqual([c.text, c.info], ['Bild hochladen', 'JPEG, PNG oder WebP, bis 5 MB.']);
  const uploadButtons = await page.$$eval('[data-action="upload-image"]', (n) => n.length);
  assert.equal(uploadButtons, 1, 'only the Hero image control');
  await page.close();
});

(async () => {
  if (!puppeteer || !CHROME) { console.log('studioHeroUpload: SKIPPED (no puppeteer-core or Chrome)'); return; }
  srv = await S.start();
  browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  let passed = 0, failed = 0;
  console.log('studioHeroUpload');
  for (const t of tests) {
    try { await t.fn(); passed++; console.log('  ok  ' + t.name); }
    catch (e) { failed++; console.error('  FAIL ' + t.name + '\n       ' + (e && e.message)); }
  }
  await browser.close();
  await srv.close();
  fs.rmSync(DIR, { recursive: true, force: true });
  console.log('\n' + passed + ' passed, ' + failed + ' failed (' + tests.length + ' total)');
  if (failed) process.exitCode = 1;
})();
