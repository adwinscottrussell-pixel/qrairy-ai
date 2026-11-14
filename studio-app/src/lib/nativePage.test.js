import { templates, buildNativeDocument, newNativeBlock, NATIVE_BLOCK_TYPES, TEMPLATE_IDS, cleanName } from "./nativePage";
import { BLOCK_MAP } from "../data/blocksRegistry";
import TEMPLATES from "../data/qraivyTemplates.json";

const DEMO = /unsplash|nova|sonnenkreis|nachtmahl|berlin|novastudio|demo/i;
const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
};

test("three templates: Blank, Local business, Creator", () => {
  expect(TEMPLATE_IDS).toEqual(["blank", "local-business", "creator"]);
  expect(templates().map((t) => t.kind)).toEqual(["business", "business", "creator"]);
});

test.each(["blank", "local-business", "creator"])("%s: a native v2 document (no original, no placeholders), only the five QRAIVY block types", (id) => {
  const r = buildNativeDocument(id, { name: "Café Sonne", language: "de", cloudName: "dwqc6n7rn" });
  expect(r).not.toBeNull();
  const d = r.design;
  expect(d.schemaVersion).toBe(2);
  expect(d.editor).toBe("emergent");
  expect(d.settings).toEqual({ language: "de" });
  expect(d).not.toHaveProperty("preservedV1");
  expect(d).not.toHaveProperty("convertedFrom");
  for (const b of d.blocks) {
    expect(NATIVE_BLOCK_TYPES).toContain(b.type);
    expect(BLOCK_MAP[b.type].variants.map((v) => v.key)).toContain(b.variant);
    expect(b.id).toMatch(/^n-[a-zA-Z]+-[a-z0-9]+$/);
  }
  expect(new Set(d.blocks.map((b) => b.id)).size).toBe(d.blocks.length);
  expect(d.blocks[0].type).toBe("hero");
  expect(d.blocks[0].content.name).toBe("Café Sonne");
});

test("no demo content anywhere: no NOVA texts, no Unsplash, no links, no social icons; images only from the starter folder in the given cloud", () => {
  for (const id of TEMPLATE_IDS) {
    const d = buildNativeDocument(id, { name: "X", language: "en", cloudName: "dwqc6n7rn" }).design;
    const all = strings(d);
    expect(all.filter((s) => DEMO.test(s))).toEqual([]);
    const urls = all.filter((s) => /^https?:/.test(s));
    for (const u of urls) expect(u).toMatch(/^https:\/\/res\.cloudinary\.com\/dwqc6n7rn\/image\/upload\/[a-z0-9_,]+\/qraivy-deal-starters\/[a-z0-9-]+\.jpg$/);
    for (const b of d.blocks) {
      if (b.type === "hero") {
        expect(b.content.socials).toEqual({});
        expect(b.content.ctaLabel).toBe("");
      }
      if (b.type === "linksList") expect(b.content.links.every((l) => l.url === "")).toBe(true);
    }
  }
  // the file's content (its _comment describes the rules and is not content)
  expect(DEMO.test(JSON.stringify({ templates: TEMPLATES.templates, blockDefaults: TEMPLATES.blockDefaults }))).toBe(false);
});

test("without a valid cloud name, template images are left out (never guessed)", () => {
  const d = buildNativeDocument("creator", { name: "X", language: "de", cloudName: undefined }).design;
  expect(d.blocks[0].content.portrait).toBe("");
  expect(d.blocks.find((b) => b.type === "gallery").content.images).toEqual([]);
  const bad = buildNativeDocument("creator", { name: "X", language: "de", cloudName: "a/b" }).design;
  expect(bad.blocks[0].content.portrait).toBe("");
});

test("name and language are required and cleaned; unknown templates refused", () => {
  expect(buildNativeDocument("blank", { name: "  ", language: "de", cloudName: "c" })).toBeNull();
  expect(buildNativeDocument("blank", { name: "x".repeat(81), language: "de", cloudName: "c" })).toBeNull();
  expect(buildNativeDocument("blank", { name: "X", language: "fr", cloudName: "c" })).toBeNull();
  expect(buildNativeDocument("nova", { name: "X", language: "de", cloudName: "c" })).toBeNull();
  expect(cleanName("  Café​  Sonne\n")).toBe("Café Sonne");
});

test("new blocks on a native page: neutral content for the five types only; never Emergent's demo defaults", () => {
  for (const type of NATIVE_BLOCK_TYPES) {
    const b = newNativeBlock(type, { name: "Café" });
    expect(b.type).toBe(type);
    expect(strings(b).filter((s) => DEMO.test(s) || /^https?:/.test(s))).toEqual([]);
    expect(JSON.stringify(b.content)).not.toEqual(JSON.stringify(BLOCK_MAP[type].makeDefault()));
  }
  expect(newNativeBlock("hero", { name: "Café" }).content.name).toBe("Café");
  for (const demo of ["wallet", "loyalty", "deals", "booking", "concierge", "newsletter", "music", "events", "videos", "shorts", "linksGrid", "qraivyPlaceholder"]) expect(newNativeBlock(demo)).toBeNull();
});

// ── example content (E4B review) ──
import { exampleContent, isAiStarterPhoto, AI_LABEL } from "./nativePage";
test("template example content is found: example opening hours and AI starter photos", () => {
  const local = buildNativeDocument("local-business", { name: "X", language: "de", cloudName: "dwqc6n7rn" }).design.blocks;
  expect(exampleContent(local).map((e) => e.kind).sort()).toEqual(["ai_photo", "example_hours"]);
  const creator = buildNativeDocument("creator", { name: "X", language: "de", cloudName: "dwqc6n7rn" }).design.blocks;
  expect(exampleContent(creator).filter((e) => e.kind === "ai_photo").reduce((n, e) => n + e.count, 0)).toBe(4);
  expect(exampleContent(buildNativeDocument("blank", { name: "X", language: "de", cloudName: "dwqc6n7rn" }).design.blocks)).toEqual([]);
  expect(AI_LABEL).toBe("AI · KI-generiert");
  expect(isAiStarterPhoto("https://res.cloudinary.com/c/image/upload/x/qraivy-deal-starters/a.jpg")).toBe(true);
  expect(isAiStarterPhoto("https://images.unsplash.com/photo-1")).toBe(false);
});
test("example content is cleared only by real changes: own hours and note, photos removed", () => {
  const blocks = buildNativeDocument("local-business", { name: "X", language: "de", cloudName: "dwqc6n7rn" }).design.blocks;
  const hours = blocks.find((b) => b.type === "hours");
  hours.content.rows = [{ day: "Mo", time: "07:00 — 12:00", days: [1] }];
  expect(exampleContent(blocks).some((e) => e.kind === "example_hours")).toBe(true); // the example note is still there
  hours.content.note = "";
  expect(exampleContent(blocks).some((e) => e.kind === "example_hours")).toBe(false);
  blocks.find((b) => b.type === "hero").content.portrait = "";
  expect(exampleContent(blocks)).toEqual([]);
});
