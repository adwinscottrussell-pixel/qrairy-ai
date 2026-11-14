// Client for the existing QRAIVY Studio API (backend lpV3/studioPagesRoutes.js):
//   GET /studio/pages                        the signed-in owner's pages
//   GET /studio/pages/:slug/design?schema=2  one page's design (a v2 draft, a v1 draft, or the legacy page converted
//                                            on the server)
//   PUT /studio/pages/:slug/design           E4: Save Draft, schema version 2 only (never publishes)
//   POST /studio/drafts                      E4B: create a native Studio V3 page (schema version 2)
//   POST /studio/pages/:slug/images          E5: upload one image for the owner's page (stored only; the draft
//                                            changes with the next Save Draft)
//
// GET, that one PUT and those two POSTs only: no other method, no other write. Nothing is ever deleted. Ownership is
// enforced by the backend (requireAuth + LandingPage.userId, plus the staging
// allowlist); nothing here filters or trusts client-side data for security.
//
// Every call resolves (never rejects) to { state, ... }:
//   ok        data
//   signin    no session, or the API refused the token twice (expired / signed out)
//   forbidden 403        notfound 404        invalid 422 (+ error code)
//   limit     429        error    other HTTP status        offline  network failure
//   timeout   no answer in time
// The session token is only placed in the Authorization header; it is never logged.

const SLUG = /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
// the only request methods this client sends (verify.js: these literals exist nowhere else)
const METHOD = Object.freeze({ get: "GET", put: "PUT", post: "POST" });
const DEFAULT_TIMEOUT_MS = 15000;

export function createStudioApi(options = {}) {
  const base = String(options.api || "").replace(/\/+$/, "");
  const getToken = options.getToken;
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const doFetch = options.fetch || ((url, init) => window.fetch(url, init));
  if (!/^https:\/\/[^/]+$/.test(base)) throw new Error("studioApi: an https API origin is required");
  if (typeof getToken !== "function") throw new Error("studioApi: getToken is required");

  async function once(path, token, signal, body, verb) {
    let timer = null;
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const abortOuter = () => ctrl && ctrl.abort();
    if (signal) {
      if (signal.aborted) return { state: "aborted" };
      signal.addEventListener("abort", abortOuter, { once: true });
    }
    try {
      const timeout = new Promise((resolve) => {
        timer = setTimeout(() => {
          if (ctrl) ctrl.abort();
          resolve({ timedOut: true });
        }, timeoutMs);
      });
      const write = body !== undefined;
      const method = write ? METHOD[verb === "post" || verb === "upload" ? "post" : "put"] : METHOD.get;
      // an upload is multipart (the browser sets its own Content-Type with the boundary)
      const multipart = verb === "upload";
      const request = doFetch(base + path, {
        method,
        headers: Object.assign({ Accept: "application/json", Authorization: "Bearer " + token }, write && !multipart ? { "Content-Type": "application/json" } : {}),
        body: write ? (multipart ? body : JSON.stringify(body)) : undefined,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: ctrl ? ctrl.signal : undefined,
      }).then((res) => ({ res }), (err) => ({ err }));
      const r = await Promise.race([request, timeout]);
      if (signal && signal.aborted) return { state: "aborted" };
      if (r.timedOut) return { state: "timeout" };
      if (r.err) return { state: "offline" };
      return { res: r.res };
    } finally {
      clearTimeout(timer);
      if (signal) signal.removeEventListener("abort", abortOuter);
    }
  }

  async function readJson(res) {
    try {
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function get(path, signal, body, verb) {
    let token = await getToken({ fresh: false });
    if (!token) return { state: "signin" };
    let r = await once(path, token, signal, body, verb);
    if (r.state) return r;
    if (r.res.status === 401) {
      // the cached token may have just expired: one retry with a fresh token
      token = await getToken({ fresh: true });
      if (!token) return { state: "signin" };
      r = await once(path, token, signal, body, verb);
      if (r.state) return r;
      if (r.res.status === 401) return { state: "signin", expired: true };
    }
    const status = r.res.status;
    if (body !== undefined && verb === "upload" && status !== 201) return uploadFailure(r.res);
    if (body !== undefined && verb === "post" && status !== 200 && status !== 201) return createFailure(r.res);
    if (body !== undefined && verb !== "post" && verb !== "upload" && status !== 200) return saveFailure(r.res);
    if (status >= 200 && status < 300) {
      const data = await readJson(r.res);
      return data && typeof data === "object" ? { state: "ok", data } : { state: "error", status };
    }
    if (status === 403) return { state: "forbidden" };
    if (status === 404) return { state: "notfound" };
    if (status === 422) {
      const body = await readJson(r.res);
      return { state: "invalid", error: body && typeof body.error === "string" ? body.error : "invalid" };
    }
    if (status === 429) return { state: "limit" };
    return { state: "error", status };
  }

  async function listPages(signal) {
    const r = await get("/studio/pages", signal);
    if (r.state !== "ok") return r;
    const pages = Array.isArray(r.data.pages) ? r.data.pages.filter(isPageSummary) : null;
    if (!pages) return { state: "error", status: 200 };
    return { state: "ok", pages };
  }

  async function loadPage(slug, signal) {
    if (typeof slug !== "string" || !SLUG.test(slug)) return { state: "notfound" };
    const r = await get("/studio/pages/" + encodeURIComponent(slug) + "/design?schema=2", signal);
    if (r.state !== "ok") return r;
    if (!r.data.design || typeof r.data.design !== "object") return { state: "invalid", error: "no_design" };
    return { state: "ok", result: r.data };
  }

  // E4: Save Draft. design: the v2 document (lib/emergentDoc.js); baseRevision: the revision it was loaded or last
  // saved at (null: no draft yet); confirmConversion: the owner confirmed the first save in the new format.
  //   saved { revision, savedAt, design } | confirm (first save, not confirmed) | conflict { currentRevision }
  //   | invalid { error, errors } | unverified | signin | forbidden | notfound | limit | unavailable | error | offline | timeout
  async function saveDraft(slug, { design, baseRevision, confirmConversion }) {
    if (!isValidSlug(slug)) return { state: "notfound" };
    if (!design || design.schemaVersion !== 2) return { state: "invalid", error: "not_v2" };
    const body = { design, baseRevision: baseRevision === undefined ? null : baseRevision };
    if (confirmConversion === true) body.confirmConversion = true;
    const r = await get("/studio/pages/" + encodeURIComponent(slug) + "/design", undefined, body);
    if (r.state !== "ok") return r;
    const d = r.data;
    if (!Number.isInteger(d.revision) || !d.design || d.design.schemaVersion !== 2) return { state: "error", status: 200 };
    return { state: "saved", revision: d.revision, savedAt: d.savedAt || null, design: d.design, converted: d.converted === true };
  }

  // E4B: create a native Studio V3 page. design: a native v2 document (lib/nativePage.js). requestId: one UUID per
  // "Create" decision (a retry with the same id returns the same page instead of creating a second one).
  //   created { page, revision, design, replayed } | draft_limit { limit } | rate_limit { retryAfterSeconds }
  //   | invalid { error, errors } | unverified | signin | limit | unavailable | error | offline | timeout
  async function createDraft({ name, language, kind, design, origin, requestId }) {
    if (!design || design.schemaVersion !== 2) return { state: "invalid", error: "not_v2" };
    const body = { name, language, kind, design, requestId };
    if (origin) body.origin = origin;
    const r = await get("/studio/drafts", undefined, body, "post");
    if (r.state !== "ok") return r;
    const d = r.data;
    if (!d.page || !isValidSlug(d.page.slug) || !Number.isInteger(d.revision) || !d.design || d.design.schemaVersion !== 2) return { state: "error", status: 200 };
    return { state: "created", page: d.page, revision: d.revision, design: d.design, replayed: d.created === false };
  }

  // E5: upload one image (a File / Blob) for the owner's page. The server checks sign-in, verified email, ownership,
  // the upload limit, type (by content) and size, and stores it in the account's own folder for this page.
  //   uploaded { image: { url, width, height, master } } | unsupported_type | file_too_large | upload_limit { retryAfter }
  //   | unverified | forbidden | notfound | storage_unavailable | storage_failed | invalid | signin | error | offline | timeout
  async function uploadImage(slug, file) {
    if (!isValidSlug(slug)) return { state: "notfound" };
    if (!file || typeof FormData === "undefined") return { state: "invalid", error: "no_file" };
    const form = new FormData();
    form.append("image", file, file.name || "image");
    const r = await get("/studio/pages/" + encodeURIComponent(slug) + "/images", undefined, form, "upload");
    if (r.state !== "ok") return r;
    const img = r.data && r.data.image;
    if (!img || typeof img.url !== "string" || !/^https:\/\/[^/\s]+\/\S+$/.test(img.url)) return { state: "error", status: 201 };
    return { state: "uploaded", image: { url: img.url, width: img.width || null, height: img.height || null, master: img.master || null } };
  }

  return { listPages, loadPage, saveDraft, createDraft, uploadImage };
}

// a refused save: what the Studio needs to tell the owner (never the stored content)
async function saveFailure(res) {
  let b = null;
  try {
    b = await res.json();
  } catch (e) {
    b = null;
  }
  const error = b && typeof b.error === "string" ? b.error : "";
  const s = res.status;
  if (s === 409 && error === "conversion_not_confirmed") return { state: "confirm" };
  if (s === 409) return { state: "conflict", error: error || "revision_conflict", currentRevision: b && Number.isInteger(b.currentRevision) ? b.currentRevision : null };
  if (s === 422) return { state: "invalid", error: error || "design_invalid", errors: b && Array.isArray(b.errors) ? b.errors.slice(0, 20) : [] };
  if (s === 403 && error === "email_unverified") return { state: "unverified" };
  if (s === 403) return { state: "forbidden" };
  if (s === 404) return { state: "notfound" };
  if (s === 400) return { state: "invalid", error: error || "invalid_body", errors: [] };
  if (s === 429) return { state: "limit" };
  if (s === 503) return { state: "unavailable" };
  return { state: "error", status: s };
}

// a refused upload: the server's structured code, never the storage provider's text
async function uploadFailure(res) {
  let b = null;
  try {
    b = await res.json();
  } catch (e) {
    b = null;
  }
  const error = b && typeof b.error === "string" ? b.error : "";
  const s = res.status;
  if (s === 415) return { state: "unsupported_type" };
  if (s === 413) return { state: "file_too_large" };
  if (s === 429) return { state: "upload_limit", retryAfter: b && Number.isFinite(b.retryAfter) ? b.retryAfter : Number(res.headers && res.headers.get ? res.headers.get("retry-after") : null) || null };
  if (s === 403 && error === "email_unverified") return { state: "unverified" };
  if (s === 403) return { state: "forbidden" };
  if (s === 404) return { state: "notfound" };
  if (s === 503) return { state: "storage_unavailable" };
  if (s === 502) return { state: "storage_failed" };
  if (s === 400) return { state: "invalid", error: error || "invalid_upload" };
  return { state: "error", status: s };
}

// a refused creation (never any stored content)
async function createFailure(res) {
  let b = null;
  try {
    b = await res.json();
  } catch (e) {
    b = null;
  }
  const error = b && typeof b.error === "string" ? b.error : "";
  const s = res.status;
  if (s === 409 && error === "draft_limit") return { state: "draft_limit", limit: b && Number.isInteger(b.limit) ? b.limit : null };
  if (s === 429 && error === "draft_rate_limit") return { state: "rate_limit", retryAfterSeconds: b && Number.isInteger(b.retryAfterSeconds) ? b.retryAfterSeconds : null };
  if (s === 409) return { state: "conflict", error: error || "request_id_conflict" };
  if (s === 422) return { state: "invalid", error: error || "design_invalid", errors: b && Array.isArray(b.errors) ? b.errors.slice(0, 20) : [] };
  if (s === 400) return { state: "invalid", error: error || "invalid_body", errors: b && b.field ? [{ path: b.field, code: "invalid" }] : [] };
  if (s === 403 && error === "email_unverified") return { state: "unverified" };
  if (s === 403) return { state: "forbidden" };
  if (s === 429) return { state: "limit" };
  if (s === 503) return { state: "unavailable" };
  return { state: "error", status: s };
}

function isPageSummary(p) {
  return !!p && typeof p === "object" && typeof p.slug === "string" && SLUG.test(p.slug);
}

export const isValidSlug = (s) => typeof s === "string" && SLUG.test(s);
