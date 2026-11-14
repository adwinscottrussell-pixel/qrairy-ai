import { resolveConnection, CONNECTED_HOSTNAMES } from "./connection";

test("the staging Studio host connects to the staging API with the staging sign-in key", () => {
  const c = resolveConnection("qraivy-studio-app-staging.vercel.app", "https:");
  expect(c.mode).toBe("connected");
  expect(c.api).toBe("https://studio-v3-api-production.up.railway.app");
  expect(c.publishableKey).toMatch(/^pk_test_/);
  expect(c.cloudName).toBe("dwqc6n7rn"); // E4B: the staging API's image cloud (its CLOUDINARY_CLOUD_NAME, read 2026-11-14)
});

test.each([
  ["localhost", "http:"],
  ["127.0.0.1", "http:"],
  ["qraivy-studio-app-staging.vercel.app", "http:"],
  ["qraivy-studio-app-staging-hg9oyvb0i.vercel.app", "https:"],
  ["evil-qraivy-studio-app-staging.vercel.app", "https:"],
  ["qraivy-studio-app-staging.vercel.app.evil.com", "https:"],
  ["www.qraivy.com", "https:"],
  ["", "https:"],
  [undefined, undefined],
])("%s (%s) runs the demo", (host, protocol) => {
  expect(resolveConnection(host, protocol)).toEqual({ mode: "demo" });
});

test("no production host or key anywhere", () => {
  expect(CONNECTED_HOSTNAMES).toEqual(["qraivy-studio-app-staging.vercel.app"]);
  for (const h of CONNECTED_HOSTNAMES) {
    const c = resolveConnection(h, "https:");
    expect(c.api).not.toMatch(/qraivy\.com/);
    expect(c.publishableKey).not.toMatch(/^pk_live_/);
  }
});
