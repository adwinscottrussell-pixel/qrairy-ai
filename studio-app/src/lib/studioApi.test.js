import { createStudioApi } from "./studioApi";

const API = "https://studio-v3-api-production.up.railway.app";
const res = (status, body) => ({ status, json: async () => body });

function setup({ responses = [], tokens = ["tok-1", "tok-2"], fetchImpl } = {}) {
  const calls = [];
  const tokenCalls = [];
  let i = 0;
  const fetch = fetchImpl || (async (url, init) => {
    calls.push({ url, init });
    const r = responses[Math.min(i++, responses.length - 1)];
    if (r instanceof Error) throw r;
    return r;
  });
  let t = 0;
  const getToken = async (opts) => {
    tokenCalls.push(opts);
    return tokens[Math.min(t++, tokens.length - 1)];
  };
  return { api: createStudioApi({ api: API, getToken, fetch, timeoutMs: 50 }), calls, tokenCalls };
}

test("lists pages with a bearer token, GET only", async () => {
  const { api, calls } = setup({ responses: [res(200, { account: { known: true }, pages: [{ slug: "a-1", name: "A" }, { slug: "../x" }, null] })] });
  const r = await api.listPages();
  expect(r).toEqual({ state: "ok", pages: [{ slug: "a-1", name: "A" }] });
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe(API + "/studio/pages");
  expect(calls[0].init.method).toBe("GET");
  expect(calls[0].init.headers.Authorization).toBe("Bearer tok-1");
  expect(calls[0].init.credentials).toBe("omit");
  expect(calls[0].init.body).toBeUndefined();
});

test("empty account", async () => {
  const { api } = setup({ responses: [res(200, { pages: [] })] });
  expect(await api.listPages()).toEqual({ state: "ok", pages: [] });
});

test("loads one page", async () => {
  const body = { page: { slug: "a-1" }, source: "draft", revision: 3, design: { schemaVersion: 1 } };
  const { api, calls } = setup({ responses: [res(200, body)] });
  expect(await api.loadPage("a-1")).toEqual({ state: "ok", result: body });
  expect(calls[0].url).toBe(API + "/studio/pages/a-1/design?schema=2");
});

test("an invalid slug sends nothing", async () => {
  const { api, calls } = setup({ responses: [res(200, {})] });
  for (const s of ["", "../etc", "a/b", "a b", null, 5, "x".repeat(200)]) expect(await api.loadPage(s)).toEqual({ state: "notfound" });
  expect(calls).toHaveLength(0);
});

test("signed out: no token, no request", async () => {
  const { api, calls } = setup({ tokens: [null] });
  expect(await api.listPages()).toEqual({ state: "signin" });
  expect(calls).toHaveLength(0);
});

test("401 then 200: one retry with a fresh token", async () => {
  const { api, calls, tokenCalls } = setup({ responses: [res(401, {}), res(200, { pages: [] })] });
  expect(await api.listPages()).toEqual({ state: "ok", pages: [] });
  expect(calls.map((c) => c.init.headers.Authorization)).toEqual(["Bearer tok-1", "Bearer tok-2"]);
  expect(tokenCalls).toEqual([{ fresh: false }, { fresh: true }]);
});

test("expired session: 401 twice -> signin, no third request", async () => {
  const { api, calls } = setup({ responses: [res(401, {}), res(401, {}), res(200, {})] });
  expect(await api.listPages()).toEqual({ state: "signin", expired: true });
  expect(calls).toHaveLength(2);
});

test("expired session: no fresh token after 401 -> signin", async () => {
  const { api, calls } = setup({ responses: [res(401, {})], tokens: ["tok-1", null] });
  expect(await api.listPages()).toEqual({ state: "signin" });
  expect(calls).toHaveLength(1);
});

test.each([
  [403, { error: "forbidden" }, { state: "forbidden" }],
  [404, { error: "not_found" }, { state: "notfound" }],
  [422, { error: "stored_draft_invalid" }, { state: "invalid", error: "stored_draft_invalid" }],
  [429, {}, { state: "limit" }],
  [500, { error: "x" }, { state: "error", status: 500 }],
  [503, null, { state: "error", status: 503 }],
])("HTTP %i", async (status, body, expected) => {
  const { api } = setup({ responses: [res(status, body)] });
  expect(await api.loadPage("a-1")).toEqual(expected);
});

test("network failure -> offline", async () => {
  const { api } = setup({ responses: [new TypeError("Failed to fetch")] });
  expect(await api.listPages()).toEqual({ state: "offline" });
});

test("no answer -> timeout", async () => {
  const { api } = setup({ fetchImpl: () => new Promise(() => {}) });
  expect(await api.listPages()).toEqual({ state: "timeout" });
});

test("a malformed success body is an error, not data", async () => {
  const { api } = setup({ responses: [res(200, { pages: "nope" })] });
  expect(await api.listPages()).toEqual({ state: "error", status: 200 });
  const b = setup({ responses: [res(200, { page: {} })] });
  expect(await b.api.loadPage("a-1")).toEqual({ state: "invalid", error: "no_design" });
});

test("the token never reaches the console", async () => {
  const spies = ["log", "info", "warn", "error", "debug"].map((m) => jest.spyOn(console, m).mockImplementation(() => {}));
  const { api } = setup({ responses: [res(401, {}), res(500, {})], tokens: ["SECRET-TOKEN-A", "SECRET-TOKEN-B"] });
  await api.listPages();
  for (const s of spies) {
    expect(JSON.stringify(s.mock.calls)).not.toMatch(/SECRET-TOKEN/);
    s.mockRestore();
  }
});

test("only an https API origin is accepted", () => {
  const getToken = async () => "t";
  expect(() => createStudioApi({ api: "http://x.example", getToken })).toThrow();
  expect(() => createStudioApi({ api: "https://x.example/path", getToken })).toThrow();
  expect(() => createStudioApi({ api: API })).toThrow();
});

test("the client exposes the two reads and Save Draft only", () => {
  const { api } = setup();
  expect(Object.keys(api).sort()).toEqual(["listPages", "loadPage", "saveDraft"]);
});

// ── E4: Save Draft ──
const v2 = { schemaVersion: 2, editor: "emergent", blocks: [], settings: { language: "de" } };
test("save: one PUT with the v2 document, base revision and confirmation, bearer token", async () => {
  const saved = { revision: 5, savedAt: "2026-11-14T12:00:00.000Z", schemaVersion: 2, converted: true, design: { ...v2, preservedV1: { schemaVersion: 1 } } };
  const { api, calls } = setup({ responses: [res(200, saved)] });
  const r = await api.saveDraft("a-1", { design: v2, baseRevision: 4, confirmConversion: true });
  expect(r).toEqual({ state: "saved", revision: 5, savedAt: saved.savedAt, design: saved.design, converted: true });
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe(API + "/studio/pages/a-1/design");
  expect(calls[0].init.method).toBe("PUT");
  expect(calls[0].init.headers.Authorization).toBe("Bearer tok-1");
  expect(calls[0].init.headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(calls[0].init.body)).toEqual({ design: v2, baseRevision: 4, confirmConversion: true });
});
test("save: without confirmation the flag is not sent; null base for a page without a draft", async () => {
  const { api, calls } = setup({ responses: [res(409, { error: "conversion_not_confirmed" })] });
  expect(await api.saveDraft("a-1", { design: v2, baseRevision: null })).toEqual({ state: "confirm" });
  expect(JSON.parse(calls[0].init.body)).toEqual({ design: v2, baseRevision: null });
});
test.each([
  [409, { error: "revision_conflict", currentRevision: 7 }, { state: "conflict", error: "revision_conflict", currentRevision: 7 }],
  [409, { error: "newer_schema" }, { state: "conflict", error: "newer_schema", currentRevision: null }],
  [422, { error: "design_invalid", errors: [{ path: "blocks[0].type", code: "block_type_not_allowed" }] }, { state: "invalid", error: "design_invalid", errors: [{ path: "blocks[0].type", code: "block_type_not_allowed" }] }],
  [403, { error: "email_unverified" }, { state: "unverified" }],
  [403, { error: "forbidden" }, { state: "forbidden" }],
  [404, { error: "not_found" }, { state: "notfound" }],
  [400, { error: "invalid_body" }, { state: "invalid", error: "invalid_body", errors: [] }],
  [429, {}, { state: "limit" }],
  [503, { error: "drafts_unavailable" }, { state: "unavailable" }],
  [500, {}, { state: "error", status: 500 }],
])("save: HTTP %i", async (status, body, expected) => {
  const { api } = setup({ responses: [res(status, body)] });
  expect(await api.saveDraft("a-1", { design: v2, baseRevision: 4 })).toEqual(expected);
});
test("save: 401 then a fresh token retries once; twice -> signin", async () => {
  const a = setup({ responses: [res(401, {}), res(200, { revision: 2, savedAt: null, design: v2 })] });
  expect((await a.api.saveDraft("a-1", { design: v2, baseRevision: 1 })).state).toBe("saved");
  expect(a.calls.map((c) => c.init.method)).toEqual(["PUT", "PUT"]);
  const b = setup({ responses: [res(401, {}), res(401, {})] });
  expect(await b.api.saveDraft("a-1", { design: v2, baseRevision: 1 })).toEqual({ state: "signin", expired: true });
});
test("save: refused before sending: invalid slug, not a v2 document, signed out", async () => {
  const { api, calls } = setup({ responses: [res(200, {})] });
  expect(await api.saveDraft("../x", { design: v2, baseRevision: 1 })).toEqual({ state: "notfound" });
  expect(await api.saveDraft("a-1", { design: { schemaVersion: 1 }, baseRevision: 1 })).toEqual({ state: "invalid", error: "not_v2" });
  expect(calls).toHaveLength(0);
  const out = setup({ tokens: [null] });
  expect(await out.api.saveDraft("a-1", { design: v2, baseRevision: 1 })).toEqual({ state: "signin" });
  expect(out.calls).toHaveLength(0);
});
test("save: a malformed success answer is an error, not saved", async () => {
  const { api } = setup({ responses: [res(200, { revision: "5", design: v2 })] });
  expect(await api.saveDraft("a-1", { design: v2, baseRevision: 4 })).toEqual({ state: "error", status: 200 });
});
test("loads never send a body; only saveDraft sends PUT", async () => {
  const { api, calls } = setup({ responses: [res(200, { pages: [] }), res(200, { design: { schemaVersion: 1 } })] });
  await api.listPages();
  await api.loadPage("a-1");
  expect(calls.map((c) => [c.init.method, c.init.body])).toEqual([["GET", undefined], ["GET", undefined]]);
});
