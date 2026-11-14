import { createAuth, CLERK_SRC } from "./auth";

const KEY = "pk_test_YnJpZWYtc3dpbmUtNDEzMy5jbGVyay5hY2NvdW50cy5kZXYk";

function fakeSdk({ signedIn = true, token = "tok", tokenError = false } = {}) {
  const listeners = [];
  const sdk = {
    loaded: false,
    load: jest.fn(async () => { sdk.loaded = true; }),
    session: signedIn ? { id: "sess_1", getToken: jest.fn(async () => { if (tokenError) throw new Error("x"); return token; }) } : null,
    openSignIn: jest.fn(),
    signOut: jest.fn(async () => { sdk.session = null; listeners.forEach((l) => l({})); }),
    addListener: jest.fn((fn) => { listeners.push(fn); return () => listeners.splice(listeners.indexOf(fn), 1); }),
    emit: () => listeners.forEach((l) => l({})),
  };
  return sdk;
}

test("loads the SDK script once, with the publishable key", async () => {
  const appended = [];
  const doc = { createElement: () => ({ setAttribute(k, v) { this[k] = v; } }), head: { appendChild: (s) => appended.push(s) } };
  const win = {};
  const auth = createAuth({ publishableKey: KEY, win, doc, timeoutMs: 1000 });
  const p = auth.ready();
  auth.ready();
  expect(appended).toHaveLength(1);
  expect(appended[0].src).toBe(CLERK_SRC);
  expect(appended[0]["data-clerk-publishable-key"]).toBe(KEY);
  win.Clerk = fakeSdk();
  appended[0].onload();
  expect(await p).toBe(true);
  expect(win.Clerk.load).toHaveBeenCalled();
});

test("script failure or timeout -> unavailable, never rejects", async () => {
  const doc = { createElement: () => ({ setAttribute() {} }), head: { appendChild: (s) => setTimeout(() => s.onerror(), 0) } };
  expect(await createAuth({ publishableKey: KEY, win: {}, doc }).ready()).toBe(false);
  const silent = { createElement: () => ({ setAttribute() {} }), head: { appendChild: () => {} } };
  expect(await createAuth({ publishableKey: KEY, win: {}, doc: silent, timeoutMs: 20 }).ready()).toBe(false);
});

test("an invalid key loads nothing", async () => {
  const doc = { createElement: jest.fn(), head: { appendChild: jest.fn() } };
  expect(await createAuth({ publishableKey: "sk_test_secret", win: {}, doc }).ready()).toBe(false);
  expect(doc.createElement).not.toHaveBeenCalled();
});

test("signed in: token from the SDK session; fresh skips the cache", async () => {
  const win = { Clerk: fakeSdk() };
  const auth = createAuth({ publishableKey: KEY, win });
  await auth.ready();
  expect(auth.isSignedIn()).toBe(true);
  expect(await auth.getToken()).toBe("tok");
  expect(await auth.getToken({ fresh: true })).toBe("tok");
  expect(win.Clerk.session.getToken.mock.calls).toEqual([[undefined], [{ skipCache: true }]]);
});

test("signed out or SDK error -> no token", async () => {
  const out = createAuth({ publishableKey: KEY, win: { Clerk: fakeSdk({ signedIn: false }) } });
  await out.ready();
  expect(out.isSignedIn()).toBe(false);
  expect(await out.getToken()).toBeNull();
  const broken = createAuth({ publishableKey: KEY, win: { Clerk: fakeSdk({ tokenError: true }) } });
  await broken.ready();
  expect(await broken.getToken()).toBeNull();
});

test("sign-in opens the SDK's own sign-in; sign-out notifies listeners", async () => {
  const win = { Clerk: fakeSdk() };
  const auth = createAuth({ publishableKey: KEY, win });
  await auth.ready();
  const changed = jest.fn();
  auth.onChange(changed);
  await auth.ready();
  await Promise.resolve();
  expect(auth.signIn()).toBe(true);
  expect(win.Clerk.openSignIn).toHaveBeenCalled();
  await auth.signOut();
  expect(changed).toHaveBeenCalledTimes(1);
  expect(auth.isSignedIn()).toBe(false);
});

test("listener only fires when the session actually changes", async () => {
  const win = { Clerk: fakeSdk() };
  const auth = createAuth({ publishableKey: KEY, win });
  const changed = jest.fn();
  const off = auth.onChange(changed);
  await auth.ready();
  await Promise.resolve();
  win.Clerk.emit();
  expect(changed).not.toHaveBeenCalled();
  win.Clerk.session = { id: "sess_2", getToken: async () => "t2" };
  win.Clerk.emit();
  expect(changed).toHaveBeenCalledTimes(1);
  off();
  win.Clerk.session = null;
  win.Clerk.emit();
  expect(changed).toHaveBeenCalledTimes(1);
});
