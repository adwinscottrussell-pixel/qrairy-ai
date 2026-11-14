import { editorPath, previewPath, legacyRedirect, keepsDraft, STUDIO } from "./studioRoutes";

test("addresses", () => {
  expect(STUDIO).toBe("/studio");
  expect(editorPath("arocker-playground-o45v7d")).toBe("/studio/pages/arocker-playground-o45v7d");
  expect(previewPath("arocker-playground-o45v7d")).toBe("/studio/pages/arocker-playground-o45v7d/preview");
});

test("older /studio?page= links redirect only for a valid slug", () => {
  expect(legacyRedirect("?page=anna-shop")).toBe("/studio/pages/anna-shop");
  expect(legacyRedirect("?page=../etc")).toBeNull();
  expect(legacyRedirect("?page=")).toBeNull();
  expect(legacyRedirect("")).toBeNull();
  expect(legacyRedirect("?other=1")).toBeNull();
});

test("unsaved edits stay only for the page list and the same draft's editor or preview", () => {
  expect(keepsDraft("/studio", "a-1")).toBe(true);
  expect(keepsDraft("/studio/", "a-1")).toBe(true);
  expect(keepsDraft("/studio/pages/a-1", "a-1")).toBe(true);
  expect(keepsDraft("/studio/pages/a-1/preview", "a-1")).toBe(true);
  expect(keepsDraft("/studio/pages/b-2", "a-1")).toBe(false); // another draft
  expect(keepsDraft("/studio/pages/a-10", "a-1")).toBe(false); // prefix is not the same draft
  expect(keepsDraft("/", "a-1")).toBe(false); // the demo
  expect(keepsDraft("/studio/pages/a-1", null)).toBe(false);
});
