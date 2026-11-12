/*
 * studio-pages-data.js — Landing Page Studio V3: the signed-in owner's own
 * landing pages (Phase A: read; Phase B: Save Draft).
 *
 * It sends exactly these requests, all to the Studio owner endpoints
 * (backend/src/lpV3/studioPagesRoutes.js: requireAuth, ownership
 * LandingPage.userId checked by the server):
 *   GET /studio/pages               the owner's pages
 *   GET /studio/pages/<slug>/design one page as a V3 design (its saved draft,
 *                                   or the legacy page converted in memory)
 *   PUT /studio/pages/<slug>/design save the Studio draft { design,
 *                                   baseRevision }; never publishes, never
 *                                   changes the live page
 *   DELETE /studio/pages/<slug>     Delete draft: the owner's own UNPUBLISHED
 *     [?revision=N]                 draft (the server refuses anything live or
 *                                   published, and a draft saved since N)
 *   POST /studio/pages/<slug>/images Image Phase 2: store one image for the
 *                                   owner's page (multipart "image"); the
 *                                   draft is NOT changed by it
 * Nothing else is ever created or changed. Only the Studio shell calls this
 * file, never the sandboxed preview frames. The token is the signed-in Clerk
 * session's, handed in by the shell. Without an API address nothing is sent.
 *
 * In Node: module.exports (for the tests). In the Studio:
 * window.QraivyStudioPages.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root);
  else root.QraivyStudioPages = factory(root);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  var LIST = '/studio/pages';
  var SLUG = /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
  // an API origin: https, or a local test server; no path, no query
  var API = /^(?:https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+|http:\/\/(?:127\.0\.0\.1|localhost))(?::[0-9]{1,5})?$/;
  var TIMEOUT_MS = 15000;

  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function text(v, max) { return typeof v === 'string' && v.length <= max ? v : ''; }
  function designPath(slug) { return LIST + '/' + encodeURIComponent(slug) + '/design'; }
  function pagePath(slug) { return LIST + '/' + encodeURIComponent(slug); }
  // Delete draft: only one page's own address, never the list or a design path
  function deletable(path) { var m = /^\/studio\/pages\/([^/]+)$/.exec(path); return !!m && SLUG.test(decodeURIComponent(m[1])); }
  function allowed(path) {
    if (path === LIST) return true;
    var m = /^\/studio\/pages\/([^/]+)\/design$/.exec(path);
    return !!m && SLUG.test(decodeURIComponent(m[1]));
  }
  function Failure(state, info) { this.state = state; this.info = info || null; }
  function revisionOf(v) { return typeof v === 'number' && v === Math.floor(v) && v >= 1 ? v : null; }
  // Image Phase 2: the one upload address and what an upload may be (the server checks both again)
  var MAX_IMAGE_BYTES = 5 * 1024 * 1024, IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'], UPLOAD_TIMEOUT_MS = 60000;
  function imagesPath(slug) { return LIST + '/' + encodeURIComponent(slug) + '/images'; }
  // the address an upload answered with: an https Cloudinary image address, or '' (nothing else enters the design)
  var UPLOADED = /^https:\/\/res\.cloudinary\.com\/[A-Za-z0-9_-]+\/image\/upload\/[A-Za-z0-9_,:.\/-]+\.(?:jpe?g|png|webp)$/;
  function uploadedUrl(v) { return typeof v === 'string' && v.length <= 500 && UPLOADED.test(v) ? v : ''; }
  function dimension(v) { return typeof v === 'number' && v === Math.floor(v) && v > 0 && v <= 20000 ? v : null; }
  function retryOf(v, res) {
    var n = typeof v === 'number' ? v : Number(res && res.headers && typeof res.headers.get === 'function' ? res.headers.get('Retry-After') : NaN);
    return n >= 1 && n <= 86400 ? Math.ceil(n) : null;
  }
  function dateOf(v) { return typeof v === 'string' && v.length <= 40 && !isNaN(Date.parse(v)) ? v : null; }
  // D2.3b-1: where an onboarding draft came from (the server's checked PageDesign.origin), checked again here: only
  // the known fields, each in its known form; anything else is null. Plain data for the Studio: never shown as HTML.
  var CHOICE_ID = /^[a-z][a-z0-9-]{0,31}$/, SECTION_ID = /^s_[a-z0-9]{4,16}$/, MAX_EXAMPLE_IDS = 40;
  function origin(v) {
    if (!isObj(v) || v.source !== 'onboarding') return null;
    var o = { source: 'onboarding' };
    if (typeof v.template === 'string' && CHOICE_ID.test(v.template)) o.template = v.template;
    if (typeof v.palette === 'string' && CHOICE_ID.test(v.palette)) o.palette = v.palette;
    if (v.language === 'en' || v.language === 'de') o.language = v.language;
    if (Array.isArray(v.exampleSectionIds) && v.exampleSectionIds.length <= MAX_EXAMPLE_IDS) {
      var ids = v.exampleSectionIds.filter(function (x, i, a) { return typeof x === 'string' && SECTION_ID.test(x) && a.indexOf(x) === i; });
      o.exampleSectionIds = ids;
    }
    return o;
  }
  function page(p) {
    if (!isObj(p) || typeof p.slug !== 'string' || !SLUG.test(p.slug)) return null;
    return { slug: p.slug, name: text(p.name, 120) || p.slug, live: p.live === true, kind: p.kind === 'creator' ? 'creator' : 'business', hasDraft: p.hasDraft === true };
  }

  // createPagesData({ api, getToken, fetch })
  function createPagesData(o) {
    var api = typeof o.api === 'string' && API.test(o.api) ? o.api : '';
    var doFetch = typeof o.fetch === 'function' ? o.fetch : typeof root.fetch === 'function' ? root.fetch.bind(root) : null;

    function connected() { return !!(api && doFetch && typeof o.getToken === 'function'); }

    // GET to either path; PUT (with a JSON body) only to a design path
    // request(path[, body][, del]): GET; PUT with a body; DELETE (del: { query }) only to one page's own address
    function request(path, body, del) {
      if (del ? (body !== undefined || !deletable(path)) : (!allowed(path) || (body !== undefined && path === LIST))) return Promise.reject(new Failure('error'));
      return Promise.resolve().then(function () { return o.getToken(); }).then(function (token) {
        if (typeof token !== 'string' || !token) throw new Failure('signin');
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctl ? setTimeout(function () { ctl.abort(); }, TIMEOUT_MS) : null;
        var init = { method: 'GET', headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer' };
        if (body !== undefined) { init.method = 'PUT'; init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
        if (del) init.method = 'DELETE';
        if (ctl) init.signal = ctl.signal;
        return doFetch(api + path + (del && del.query ? del.query : ''), init).then(function (res) {
          clearTimeout(timer);
          if (res.status === 401) throw new Failure('signin');
          if (res.status === 403) throw new Failure('forbidden');
          if (res.status === 404) throw new Failure('notfound');
          if (res.status === 409 || res.status === 422) {
            return res.json().catch(function () { return null; }).then(function (r) { throw new Failure(res.status === 409 ? 'conflict' : 'invalid', r); });
          }
          if (!res.ok) throw new Failure('error');
          return res.json().catch(function () { throw new Failure('error'); });
        }, function () { clearTimeout(timer); throw new Failure('error'); });
      });
    }
    function get(path) { return request(path); }
    // a refused save or a 409 / 422 on a GET: the states load() knows
    function fail(e) { var st = e instanceof Failure ? e.state : 'error'; return { state: st === 'conflict' || st === 'invalid' ? 'error' : st }; }

    // list() -> { state: 'ready' | 'empty' | 'signin' | 'error' | 'notfound', pages }
    // ('notfound': this API has no Studio endpoints). Never rejects.
    function list() {
      if (!connected()) return Promise.resolve({ state: 'off', pages: [] });
      return get(LIST).then(function (r) {
        if (!isObj(r) || !Array.isArray(r.pages)) throw new Failure('error');
        var pages = r.pages.slice(0, 200).map(page).filter(Boolean);
        return { state: pages.length ? 'ready' : 'empty', pages: pages };
      }).catch(function (e) { var f = fail(e); f.pages = []; return f; });
    }
    // load(slug) -> { state: 'loaded', page, design, source, revision, savedAt, warnings, origin (D2.3b-1: object or null) } or
    // { state: 'signin' | 'forbidden' | 'notfound' | 'error' }. Never rejects.
    function load(slug) {
      if (!connected() || typeof slug !== 'string' || !SLUG.test(slug)) return Promise.resolve({ state: 'error' });
      return get(designPath(slug)).then(function (r) {
        var p = isObj(r) ? page(r.page) : null;
        if (!p || !isObj(r.design) || (r.source !== 'draft' && r.source !== 'legacy_import')) throw new Failure('error');
        var warnings = Array.isArray(r.warnings) ? r.warnings.filter(isObj).map(function (w) { return text(w.code, 60); }).filter(Boolean) : [];
        var revision = r.source === 'draft' ? revisionOf(r.revision) : null;
        if (r.source === 'draft' && !revision) throw new Failure('error');
        return { state: 'loaded', page: p, design: r.design, source: r.source, revision: revision, savedAt: dateOf(r.savedAt), warnings: warnings,
          origin: r.source === 'draft' ? origin(r.origin) : null };
      }).catch(fail);
    }
    // save(slug, design, baseRevision) -> { state: 'saved', revision, savedAt } or
    // { state: 'conflict', currentRevision } (a newer version is saved: nothing
    // was overwritten) | 'invalid' (errors) | 'signin' | 'forbidden' |
    // 'notfound' | 'error'. baseRevision: the revision the editor holds (null:
    // no draft yet). Never rejects.
    function save(slug, design, baseRevision) {
      if (!connected() || typeof slug !== 'string' || !SLUG.test(slug) || !isObj(design)) return Promise.resolve({ state: 'error' });
      var base = baseRevision === null ? null : revisionOf(baseRevision);
      if (baseRevision !== null && !base) return Promise.resolve({ state: 'error' });
      return request(designPath(slug), { design: design, baseRevision: base }).then(function (r) {
        var revision = isObj(r) ? revisionOf(r.revision) : null;
        if (!revision) throw new Failure('error');
        return { state: 'saved', revision: revision, savedAt: dateOf(r.savedAt) };
      }).catch(function (e) {
        if (!(e instanceof Failure)) return { state: 'error' };
        var info = isObj(e.info) ? e.info : {};
        if (e.state === 'conflict') return { state: 'conflict', currentRevision: revisionOf(info.currentRevision), savedAt: dateOf(info.savedAt) };
        if (e.state === 'invalid') return { state: 'invalid', errors: Array.isArray(info.errors) ? info.errors.filter(isObj).slice(0, 100).map(function (x) { return { path: text(x.path, 200), code: text(x.code, 60) }; }) : [] };
        return { state: e.state };
      });
    }

    // remove(slug, revision) -> { state: 'deleted' } or { state: 'conflict', currentRevision } (saved since: nothing deleted) |
    // 'not_draft' (a live page: never deleted here) | 'signin' | 'forbidden' | 'notfound' | 'error'. revision: the
    // revision the Studio shows (null: none). Never rejects.
    function remove(slug, revision) {
      if (!connected() || typeof slug !== 'string' || !SLUG.test(slug)) return Promise.resolve({ state: 'error' });
      var rev = revision === null || revision === undefined ? null : revisionOf(revision);
      if (revision !== null && revision !== undefined && !rev) return Promise.resolve({ state: 'error' });
      return request(pagePath(slug), undefined, { query: rev ? '?revision=' + rev : '' }).then(function (r) {
        if (!isObj(r) || r.ok !== true || r.deleted !== slug) throw new Failure('error');
        return { state: 'deleted' };
      }).catch(function (e) {
        if (!(e instanceof Failure)) return { state: 'error' };
        var info = isObj(e.info) ? e.info : {};
        if (e.state === 'conflict' && info.error === 'revision_conflict') return { state: 'conflict', currentRevision: revisionOf(info.currentRevision) };
        if (e.state === 'conflict' && info.error === 'not_a_draft') return { state: 'not_draft' };
        return { state: e.state === 'conflict' || e.state === 'invalid' ? 'error' : e.state };
      });
    }

    // Image Phase 2: uploadImage(slug, file) -> { state: 'uploaded', image: { url, width, height } } or
    // { state: 'too_large' | 'unsupported' | 'limit' (retryAfter seconds) | 'unavailable' | 'failed' | 'unverified' |
    // 'signin' | 'forbidden' | 'notfound' | 'error' }. Never rejects. POST /studio/pages/<slug>/images only
    // (backend lpV3/studioImagesController.js: owner, verified email, limit, JPEG/PNG/WebP up to 5 MB, checked there
    // again). It only STORES the picture: the draft is not changed; the editor puts the address into the design and
    // the next Save Draft keeps it. The server's messages are never shown: each answer becomes one of these states.
    function uploadImage(slug, file) {
      if (!connected() || typeof slug !== 'string' || !SLUG.test(slug) || !file || typeof file.size !== 'number') return Promise.resolve({ state: 'error' });
      var type = String(file.type || '').toLowerCase();
      if (IMAGE_TYPES.indexOf(type === 'image/jpg' ? 'image/jpeg' : type) === -1 || !file.size) return Promise.resolve({ state: 'unsupported' });
      if (file.size > MAX_IMAGE_BYTES) return Promise.resolve({ state: 'too_large' });
      var FD = root.FormData;
      if (typeof FD !== 'function') return Promise.resolve({ state: 'error' });
      return Promise.resolve().then(function () { return o.getToken(); }).then(function (token) {
        if (typeof token !== 'string' || !token) return { state: 'signin' };
        var form = new FD();
        form.append('image', file, typeof file.name === 'string' && file.name ? file.name : 'image');
        var ctl = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = ctl ? setTimeout(function () { ctl.abort(); }, UPLOAD_TIMEOUT_MS) : null;
        // no Content-Type: the browser sets the multipart boundary itself
        var init = { method: 'POST', headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }, body: form, credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer' };
        if (ctl) init.signal = ctl.signal;
        return doFetch(api + imagesPath(slug), init).then(function (res) {
          clearTimeout(timer);
          return res.json().catch(function () { return null; }).then(function (b) {
            var body = isObj(b) ? b : {};
            if (res.status === 201) {
              var im = isObj(body.image) ? body.image : {};
              var url = uploadedUrl(im.url);
              if (!url) return { state: 'error' };
              return { state: 'uploaded', image: { url: url, width: dimension(im.width), height: dimension(im.height) } };
            }
            if (res.status === 401) return { state: 'signin' };
            if (res.status === 403) return { state: body.error === 'email_unverified' ? 'unverified' : 'forbidden' };
            if (res.status === 404) return { state: 'notfound' };
            if (res.status === 413) return { state: 'too_large' };
            if (res.status === 415) return { state: 'unsupported' };
            if (res.status === 429) return { state: 'limit', retryAfter: retryOf(body.retryAfter, res) };
            if (res.status === 503) return { state: 'unavailable' };
            if (res.status === 502) return { state: 'failed' };
            return { state: 'error' };
          });
        }, function () { clearTimeout(timer); return { state: 'error' }; });
      }).catch(function () { return { state: 'error' }; });
    }

    return { connected: connected, list: list, load: load, save: save, remove: remove, uploadImage: uploadImage };
  }

  return { LIST: LIST, SLUG: SLUG, designPath: designPath, pagePath: pagePath, imagesPath: imagesPath, allowed: allowed, deletable: deletable, origin: origin,
    MAX_IMAGE_BYTES: MAX_IMAGE_BYTES, IMAGE_TYPES: IMAGE_TYPES, uploadedUrl: uploadedUrl, createPagesData: createPagesData };
});
