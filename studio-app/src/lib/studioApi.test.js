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

test("the client exposes the two reads, Save Draft, Create page and Upload image only (nothing deletes)", () => {
  const { api } = setup();
  expect(Object.keys(api).sort()).toEqual(["createDraft", "listPages", "loadPage", "saveDraft", "uploadImage"]);
  expect(typeof FormData).toBe("function"); // the upload tests below run (not skipped)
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


// ── E4B: create a native page ──
const native = { schemaVersion: 2, editor: "emergent", blocks: [], settings: { language: "de" } };
const createBody = { name: "Café", language: "de", kind: "business", design: native, origin: { source: "studio-v3", template: "blank", language: "de" }, requestId: "11111111-2222-4333-8444-555555555555" };
test("create: one POST to /studio/drafts with the native document and requestId", async () => {
  const created = { created: true, page: { slug: "cafe-ab12cd", name: "Café", status: "draft" }, revision: 1, design: native };
  const { api, calls } = setup({ responses: [res(201, created)] });
  expect(await api.createDraft(createBody)).toEqual({ state: "created", page: created.page, revision: 1, design: native, replayed: false });
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe(API + "/studio/drafts");
  expect(calls[0].init.method).toBe("POST");
  expect(JSON.parse(calls[0].init.body)).toEqual(createBody);
});
test("create: a replay (200, created: false) returns the same page", async () => {
  const { api } = setup({ responses: [res(200, { created: false, page: { slug: "cafe-ab12cd" }, revision: 3, design: native })] });
  expect((await api.createDraft(createBody)).replayed).toBe(true);
});
test.each([
  [409, { error: "draft_limit", limit: 3, active: 3 }, { state: "draft_limit", limit: 3 }],
  [429, { error: "draft_rate_limit", retryAfterSeconds: 120 }, { state: "rate_limit", retryAfterSeconds: 120 }],
  [409, { error: "request_id_conflict" }, { state: "conflict", error: "request_id_conflict" }],
  [422, { error: "design_invalid", errors: [{ path: "blocks[0].type", code: "placeholder_needs_original" }] }, { state: "invalid", error: "design_invalid", errors: [{ path: "blocks[0].type", code: "placeholder_needs_original" }] }],
  [400, { error: "invalid_body", field: "origin.source" }, { state: "invalid", error: "invalid_body", errors: [{ path: "origin.source", code: "invalid" }] }],
  [403, { error: "email_unverified" }, { state: "unverified" }],
  [503, { error: "drafts_unavailable" }, { state: "unavailable" }],
  [500, {}, { state: "error", status: 500 }],
])("create: HTTP %i", async (status, body, expected) => {
  const { api } = setup({ responses: [res(status, body)] });
  expect(await api.createDraft(createBody)).toEqual(expected);
});
test("create: refuses a non-v2 design before sending; a malformed success is an error", async () => {
  const { api, calls } = setup({ responses: [res(201, { page: { slug: "../x" }, revision: 1, design: native })] });
  expect(await api.createDraft({ ...createBody, design: { schemaVersion: 1 } })).toEqual({ state: "invalid", error: "not_v2" });
  expect(calls).toHaveLength(0);
  expect(await api.createDraft(createBody)).toEqual({ state: "error", status: 200 });
});
// ── E5: image upload ──
const file = { name: "photo.jpg", type: "image/jpeg", size: 1000 };
const fdOk = () => typeof FormData !== "undefined";
test("upload: one multipart POST to /studio/pages/:slug/images, field 'image', no JSON content type", async () => {
  if (!fdOk()) return;
  const img = { url: "https://res.example/x/u/p/img-1.jpg", publicId: "f/u/p/img-1", width: 1200, height: 800, master: { url: "https://res.example/m.jpg", width: 2400, height: 1600 } };
  const { api, calls } = setup({ responses: [res(201, { image: img })] });
  const blob = new Blob(["abc"], { type: "image/jpeg" });
  const r = await api.uploadImage("a-1", blob);
  expect(r).toEqual({ state: "uploaded", image: { url: img.url, width: 1200, height: 800, master: img.master } });
  expect(calls).toHaveLength(1);
  expect(calls[0].url).toBe(API + "/studio/pages/a-1/images");
  expect(calls[0].init.method).toBe("POST");
  expect(calls[0].init.headers["Content-Type"]).toBeUndefined();
  expect(calls[0].init.body instanceof FormData).toBe(true);
  expect(calls[0].init.body.has("image")).toBe(true);
});
test.each([
  [415, { error: "unsupported_type" }, { state: "unsupported_type" }],
  [413, { error: "file_too_large" }, { state: "file_too_large" }],
  [429, { error: "upload_limit", retryAfter: 120 }, { state: "upload_limit", retryAfter: 120 }],
  [403, { error: "email_unverified" }, { state: "unverified" }],
  [403, { error: "forbidden" }, { state: "forbidden" }],
  [404, { error: "not_found" }, { state: "notfound" }],
  [503, { error: "storage_unavailable" }, { state: "storage_unavailable" }],
  [502, { error: "storage_failed" }, { state: "storage_failed" }],
  [400, { error: "invalid_upload" }, { state: "invalid", error: "invalid_upload" }],
  [500, {}, { state: "error", status: 500 }],
])("upload: HTTP %i", async (status, body, expected) => {
  if (!fdOk()) return;
  const { api } = setup({ responses: [res(status, body)] });
  expect(await api.uploadImage("a-1", new Blob(["x"]))).toEqual(expected);
});
test("upload: 401 then a fresh token resends the same file once", async () => {
  if (!fdOk()) return;
  const { api, calls } = setup({ responses: [res(401, {}), res(201, { image: { url: "https://res.example/a/b.jpg" } })] });
  expect((await api.uploadImage("a-1", new Blob(["x"]))).state).toBe("uploaded");
  expect(calls.map((c) => [c.init.method, c.init.headers.Authorization])).toEqual([["POST", "Bearer tok-1"], ["POST", "Bearer tok-2"]]);
  expect(calls[1].init.body.has("image")).toBe(true);
});
test("upload: nothing sent for an invalid slug or no file; a malformed answer is an error", async () => {
  if (!fdOk()) return;
  const { api, calls } = setup({ responses: [res(201, { image: { url: "javascript:alert(1)" } })] });
  expect(await api.uploadImage("../x", new Blob(["x"]))).toEqual({ state: "notfound" });
  expect(await api.uploadImage("a-1", null)).toEqual({ state: "invalid", error: "no_file" });
  expect(calls).toHaveLength(0);
  expect(await api.uploadImage("a-1", new Blob(["x"]))).toEqual({ state: "error", status: 201 });
  void file;
});
