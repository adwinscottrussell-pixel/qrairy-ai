// LOGIN-03b: which Clerk instance a host may use, and where sign-in may send the visitor.
//
// Publishable keys are public (they ship in every page). Hosts are listed explicitly; any other host gets no key
// and the page shows its "not available here" state instead of guessing. A test key on a production host or a
// live key on a test host is refused (fail closed).
//
// LOGIN-03b scope: only local test hosts are enabled, with the Clerk DEVELOPMENT instance brief-swine-4133.
// Production hosts are deliberately NOT enabled yet: www.qraivy.com keeps using login.html (production Clerk)
// until switching is approved. J-1: the unified journey staging host (journey.js) uses the same development instance.
import { JOURNEY_HOST } from "./journey";

export const DEV_INSTANCE_KEY = "pk_test_YnJpZWYtc3dpbmUtNDEzMy5jbGVyay5hY2NvdW50cy5kZXYk"; // brief-swine-4133.clerk.accounts.dev

const PRODUCTION_HOSTS = ["www.qraivy.com", "qraivy.com"];
// Mirrors the Clerk development instance setting "Sign-up mode: Restricted" (LOGIN-02 A7): registration only
// through an invitation link. Set to false if that setting changes.
export const INVITE_ONLY = true;
const HOST_KEYS = {
  localhost: DEV_INSTANCE_KEY,
  "127.0.0.1": DEV_INSTANCE_KEY,
  [JOURNEY_HOST]: DEV_INSTANCE_KEY,
};

// -> { ok: true, key, test } | { ok: false, reason: 'host_not_enabled' | 'key_environment_mismatch' }
export function clerkConfigFor(hostname) {
  const host = String(hostname || "").toLowerCase();
  const key = HOST_KEYS[host];
  if (!key) return { ok: false, reason: "host_not_enabled" };
  const production = PRODUCTION_HOSTS.includes(host);
  const test = key.startsWith("pk_test_");
  if (production === test || !/^pk_(test|live)_[A-Za-z0-9]+$/.test(key)) return { ok: false, reason: "key_environment_mismatch" };
  return { ok: true, key, test, inviteOnly: INVITE_ONLY };
}

// Same rule as login.html (_safeRedirect): only a same-site relative path; anything with a scheme,
// protocol-relative or backslash form falls back to the dashboard, so ?redirect= can never send users off-site.
export function safeRedirect(raw) {
  let r = typeof raw === "string" ? raw.trim() : "";
  if (!r || /^[a-z][a-z0-9+.-]*:/i.test(r) || r.indexOf("//") === 0 || r.indexOf("\\") !== -1) return "dashboard.html";
  r = r.replace(/^\/+/, "");
  return r || "dashboard.html";
}

// Where the visitor continues after signing in (absolute, on this site), from ?redirect=.
// After a new registration the destination is onboarding (LOGIN-04 connects the "Choose your page name" step).
// J-1 (journey = true, only on the unified journey staging host): a registration continues to "Choose your page
// name" in the page's language (onboardingPath), a sign-in to Studio V3 (/studio), or to ?redirect= when that is a
// safe same-site path (same rule as above). There is no legacy dashboard on that host. Other hosts: unchanged.
export function continueTarget(search, origin, mode, journey = false, onboardingPath = "/onboarding/") {
  const params = new URLSearchParams(search || "");
  let path;
  if (journey) {
    const r = safeRedirect(params.get("redirect"));
    path = mode === "register" ? String(onboardingPath).replace(/^\/+/, "") : r === "dashboard.html" ? "studio" : r;
  } else {
    path = mode === "register" ? "dashboard.html?launch=onboarding" : safeRedirect(params.get("redirect"));
  }
  return origin.replace(/\/+$/, "") + "/" + path;
}

// Clerk invitation links carry a ticket (?__clerk_ticket=...); only then can an invite-only sign-up continue.
export function hasInvitation(search) {
  return !!new URLSearchParams(search || "").get("__clerk_ticket");
}

// This page without its hash: Clerk returns here after sign-in / sign-up / sign-out (same origin only).
export function selfUrl(loc) {
  return loc.origin + loc.pathname + (loc.search || "");
}
