// E6.2: the Studio and the server's validator name the same block types, layouts and fields (no drift).
// The server's own validator is loaded directly (backend/src/lpV3/coreV2.js, plain Node, no dependencies).
import { NATIVE_BLOCK_TYPES, SAVE_BLOCK_TYPES, PLACEHOLDER_TYPE } from "./blockTypes";
import { NATIVE_BLOCK_TYPES as FROM_NATIVE, newNativeBlock } from "./nativePage";
import { SAVE_BLOCK_TYPES as FROM_DOC, fromV2Document, toV2Document } from "./emergentDoc";
import { PLACEHOLDER_TYPE as FROM_ADAPTER } from "./qraivyAdapter";
import { BLOCK_MAP } from "../data/blocksRegistry";
import { QRAIVY_HIDDEN_FIELDS } from "../components/editor/BlockSettings";

const V2 = require("../../../backend/src/lpV3/coreV2");
const SPECS = V2.describeBlocks();

test("one list: every module uses lib/blockTypes.js", () => {
  expect(FROM_NATIVE).toBe(NATIVE_BLOCK_TYPES);
  expect(FROM_DOC).toBe(SAVE_BLOCK_TYPES);
  expect(FROM_ADAPTER).toBe(PLACEHOLDER_TYPE);
  expect(SAVE_BLOCK_TYPES).toEqual([...NATIVE_BLOCK_TYPES, PLACEHOLDER_TYPE]);
  expect(Object.isFrozen(NATIVE_BLOCK_TYPES) && Object.isFrozen(SAVE_BLOCK_TYPES)).toBe(true);
});

test("the Studio saves exactly the block types the server accepts", () => {
  expect([...SAVE_BLOCK_TYPES]).toEqual([...V2.BLOCK_TYPES]);
});

test("every native block type: the editor's layouts are the server's layouts", () => {
  for (const type of NATIVE_BLOCK_TYPES) expect([type, BLOCK_MAP[type].variants.map((v) => v.key)]).toEqual([type, SPECS[type].variants]);
});

test("every field the editor offers on a QRAIVY page is a field the server knows", () => {
  for (const type of NATIVE_BLOCK_TYPES) {
    const hidden = QRAIVY_HIDDEN_FIELDS[type] || [];
    const offered = BLOCK_MAP[type].fields.map((f) => f.key).filter((k) => !hidden.includes(k));
    expect([type, offered.filter((k) => !SPECS[type].fields.includes(k))]).toEqual([type, []]);
  }
});

// a value for each editor field type, as the editor stores it
const SAMPLE_BY_KEY = { email: "hallo@example.de", phone: "+49 731 123456", time: "09:00 — 18:00", days: "1,2,3" };
function sample(f) {
  switch (f.type) {
    case "text": case "textarea": return { en: "Text", de: "Text" };
    case "plain": return SAMPLE_BY_KEY[f.key] || "Text";
    case "url": return "https://example.com/page";
    case "date": return "2026-12-31";
    case "image": return "";
    case "images": return [];
    case "slider": return f.min;
    case "font": return "fraunces";
    case "align": return "left";
    case "chips": return f.options[0].key;
    case "toggle": return true;
    case "list": return [Object.fromEntries((f.itemFields || []).map((x) => [x.key, sample(x)]))];
    default: throw new Error("no sample for field type " + f.type);
  }
}
const nativeDoc = (blocks) => ({ schemaVersion: 2, editor: "emergent", blocks, settings: { language: "de" } });

test("a block filled through every editor field (as on a QRAIVY page) passes the server's validator", () => {
  for (const type of NATIVE_BLOCK_TYPES) {
    const hidden = QRAIVY_HIDDEN_FIELDS[type] || [];
    const nb = newNativeBlock(type, { name: "Café" });
    for (const f of BLOCK_MAP[type].fields) if (!hidden.includes(f.key)) nb.content[f.key] = sample(f);
    const r = V2.validateDesignV2(toV2Document([nb], { language: "de" }), { requireNative: true });
    expect([type, r.ok ? [] : r.errors]).toEqual([type, []]);
  }
});

test("the fields hidden on QRAIVY pages are hidden for a reason: the server refuses their demo values", () => {
  const nb = newNativeBlock("hero", { name: "Café" });
  nb.content.ctaTarget = BLOCK_MAP.hero.fields.find((f) => f.key === "ctaTarget").options[0].key; // "music"
  expect(V2.validateDesignV2(nativeDoc([nb])).ok).toBe(false);
});

test("a saved document keeps every block type the server accepts on reload (nothing is silently dropped)", () => {
  const blocks = NATIVE_BLOCK_TYPES.map((type) => newNativeBlock(type, { name: "Café" }));
  const doc = toV2Document(blocks, { language: "de" });
  const r = V2.validateDesignV2(doc, { requireNative: true });
  expect(r.ok).toBe(true);
  expect(fromV2Document(r.design).blocks.map((b) => b.type)).toEqual([...NATIVE_BLOCK_TYPES]);
});

test("demo-only block types stay out of both lists until they are enabled on purpose", () => {
  for (const type of ["linksGrid", "videos", "shorts", "events", "music", "newsletter", "wallet", "loyalty", "deals", "booking", "concierge"]) {
    expect(SAVE_BLOCK_TYPES).not.toContain(type);
    expect(V2.BLOCK_TYPES).not.toContain(type);
  }
});
