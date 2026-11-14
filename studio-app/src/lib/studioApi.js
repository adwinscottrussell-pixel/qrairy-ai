// Read-only client for the existing QRAIVY Studio API (backend lpV3/studioPagesRoutes.js):
//   GET /studio/pages               the signed-in owner's pages
//   GET /studio/pages/:slug/design  one page's design (stored draft, or the legacy page converted on the server)
//
// GET only: this file has no other method and refuses to build one. Ownership is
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
const DEFAULT_TIMEOUT_MS = 15000;

export function createStudioApi(options = {}) {
  const base = String(options.api || "").replace(/\/+$/, "");
  const getToken = options.getToken;
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const doFetch = options.fetch || ((url, init) => window.fetch(url, init));
  if (!/^https:\/\/[^/]+$/.test(base)) throw new Error("studioApi: an https API origin is required");
  if (typeof getToken !== "function") throw new Error("studioApi: getToken is required");

  async function once(path, token, signal) {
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
      const request = doFetch(base + path, {
        method: "GET",
        headers: { Accept: "application/json", Authorization: "Bearer " + token },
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

  async function get(path, signal) {
    let token = await getToken({ fresh: false });
    if (!token) return { state: "signin" };
    let r = await once(path, token, signal);
    if (r.state) return r;
    if (r.res.status === 401) {
      // the cached token may have just expired: one retry with a fresh token
      token = await getToken({ fresh: true });
      if (!token) return { state: "signin" };
      r = await once(path, token, signal);
      if (r.state) return r;
      if (r.res.status === 401) return { state: "signin", expired: true };
    }
    const status = r.res.status;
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
    const r = await get("/studio/pages/" + encodeURIComponent(slug) + "/design", signal);
    if (r.state !== "ok") return r;
    if (!r.data.design || typeof r.data.design !== "object") return { state: "invalid", error: "no_design" };
    return { state: "ok", result: r.data };
  }

  return { listPages, loadPage };
}

function isPageSummary(p) {
  return !!p && typeof p === "object" && typeof p.slug === "string" && SLUG.test(p.slug);
}

export const isValidSlug = (s) => typeof s === "string" && SLUG.test(s);
