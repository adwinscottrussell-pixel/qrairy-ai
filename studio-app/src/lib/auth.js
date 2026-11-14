// QRAIVY sign-in for the connected Studio: Clerk's browser SDK (clerk-js v5),
// loaded the same way QRAIVY's login page and legacy Studio V3 load it
// (frontend/public/login.html, frontend/public/js/studio/studio-auth.js).
// Only used on a host listed in config/connection.js; the demo never loads it.
//
// Session tokens are obtained only through the SDK (session.getToken) and are
// returned to the caller, never stored, logged or put in a URL.

export const CLERK_SRC = "https://cdn.jsdelivr.net/npm/@clerk/clerk-js@5/dist/clerk.browser.js";
const KEY = /^pk_(?:live|test)_[A-Za-z0-9]{1,200}$/;
const DEFAULT_TIMEOUT_MS = 15000;

// createAuth({ publishableKey, win, doc, timeoutMs })
//   ready()         -> Promise<boolean>  the SDK loaded (true) or is unavailable (false); never rejects
//   isSignedIn()    -> boolean
//   sessionId()     -> string | null
//   getToken(opts)  -> Promise<string | null>  null when signed out or on any failure; { fresh: true } skips the SDK cache
//   signIn()        -> boolean  opens the SDK's own sign-in; false when unavailable
//   signOut()       -> Promise<void>
//   onChange(fn)    -> unsubscribe; fn() whenever the signed-in session changes
export function createAuth(options = {}) {
  const win = options.win || (typeof window !== "undefined" ? window : null);
  const doc = options.doc || (win && win.document) || null;
  const key = typeof options.publishableKey === "string" && KEY.test(options.publishableKey) ? options.publishableKey : "";
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  let pending = null;

  const sdk = () => (win && win.Clerk && typeof win.Clerk === "object" ? win.Clerk : null);

  function loadSdk() {
    const c = sdk();
    if (!c) return Promise.resolve(false);
    if (c.loaded || typeof c.load !== "function") return Promise.resolve(true);
    return Promise.resolve()
      .then(() => c.load())
      .then(() => true, () => false);
  }

  function ready() {
    if (pending) return pending;
    if (sdk()) {
      pending = loadSdk();
      return pending;
    }
    if (!key || !doc || typeof doc.createElement !== "function") {
      pending = Promise.resolve(false);
      return pending;
    }
    pending = new Promise((resolve) => {
      let done = false;
      const finish = (ok) => {
        if (!done) {
          done = true;
          resolve(ok);
        }
      };
      const s = doc.createElement("script");
      s.src = CLERK_SRC;
      s.async = true;
      s.crossOrigin = "anonymous";
      s.setAttribute("data-clerk-publishable-key", key);
      s.onload = () => loadSdk().then(finish);
      s.onerror = () => finish(false);
      setTimeout(() => finish(false), timeoutMs);
      (doc.head || doc.body).appendChild(s);
    });
    return pending;
  }

  function isSignedIn() {
    const c = sdk();
    return !!(c && c.session);
  }

  function sessionId() {
    const c = sdk();
    return c && c.session && typeof c.session.id === "string" ? c.session.id : null;
  }

  async function getToken(opts = {}) {
    const c = sdk();
    if (!c || !c.session || typeof c.session.getToken !== "function") return null;
    try {
      const token = await c.session.getToken(opts.fresh ? { skipCache: true } : undefined);
      return typeof token === "string" && token ? token : null;
    } catch (e) {
      return null;
    }
  }

  function signIn() {
    const c = sdk();
    if (!c || typeof c.openSignIn !== "function") return false;
    c.openSignIn({});
    return true;
  }

  async function signOut() {
    const c = sdk();
    if (!c || typeof c.signOut !== "function") return;
    try {
      await c.signOut();
    } catch (e) {
      /* the session listener reports the result */
    }
  }

  function onChange(fn) {
    let unsubscribe = () => {};
    let cancelled = false;
    ready().then(() => {
      const c = sdk();
      if (cancelled || !c || typeof c.addListener !== "function") return;
      let last = sessionId();
      const off = c.addListener(() => {
        const now = sessionId();
        if (now !== last) {
          last = now;
          fn();
        }
      });
      unsubscribe = typeof off === "function" ? off : () => {};
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }

  return { ready, isSignedIn, sessionId, getToken, signIn, signOut, onChange, available: () => !!key || !!sdk() };
}
