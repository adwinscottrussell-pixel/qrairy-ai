// Where this Studio may connect to QRAIVY. Exact hostnames only.
//
// A listed host signs in with QRAIVY's existing staging sign-in (the same
// development instance and publishable key the legacy Studio V3 staging uses,
// frontend/public/js/studio/studio-routing.js) and READS from the isolated
// Studio V3 staging API. Every other host (localhost, previews, unknown) runs
// the demo exactly as before: no sign-in script, no network requests.
//
// Never list a production API or a production sign-in key here
// (scripts/verify.js refuses the build if one appears).
// The publishable key is public by design; no secret belongs in this file.

const CONNECTED_HOSTS = Object.freeze({
  "qraivy-studio-app-staging.vercel.app": Object.freeze({
    api: "https://studio-v3-api-production.up.railway.app",
    publishableKey: "pk_test_YnJpZWYtc3dpbmUtNDEzMy5jbGVyay5hY2NvdW50cy5kZXYk",
    // E4B: the image cloud name the staging API accepts images from (checked there); the template starter
    // photos are addressed in it
    cloudName: "dwqc6n7rn",
  }),
});

const DEMO = Object.freeze({ mode: "demo" });

// resolveConnection(hostname, protocol) -> { mode: "demo" } | { mode: "connected", api, publishableKey, cloudName }
export function resolveConnection(hostname, protocol) {
  const host = String(hostname || "").toLowerCase();
  if (protocol !== "https:") return DEMO;
  if (!Object.prototype.hasOwnProperty.call(CONNECTED_HOSTS, host)) return DEMO;
  const c = CONNECTED_HOSTS[host];
  return Object.freeze({ mode: "connected", api: c.api, publishableKey: c.publishableKey, cloudName: c.cloudName });
}

export function currentConnection() {
  if (typeof window === "undefined" || !window.location) return DEMO;
  return resolveConnection(window.location.hostname, window.location.protocol);
}

export const CONNECTED_HOSTNAMES = Object.keys(CONNECTED_HOSTS);
