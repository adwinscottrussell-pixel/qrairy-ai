import { toV2Document, fromV2Document, unsupportedBlocks, blocksKey, SAVE_BLOCK_TYPES } from "./emergentDoc";
import { adaptDesign } from "./qraivyAdapter";

const IMG = "https://res.cloudinary.com/demo-cloud/image/upload/v1/qraivy-studio/u/a.jpg";
const V1 = {
  schemaVersion: 1,
  settings: { language: "de" },
  pages: [{ id: "start", title: "", sections: [
    { id: "s_hero01", type: "hero", variant: "split", data: { eyebrow: "Seit 1998", headline: "Frischer Kaffee", subheadline: "Jeden Tag.", backgroundImage: IMG, primary: { text: "Anrufen", target: "tel:+4930123" } } },
    { id: "s_btn001", type: "buttons", variant: "list", data: { title: "Links", items: [{ label: "Website", target: "https://cafe.example" }, { label: "Nach oben", target: "#s_hero01" }] } },
    { id: "s_prd001", type: "products", variant: "list", data: { title: "Produkte", items: [{ name: "Espresso", price: "2,50 €" }] } },
    { id: "s_txt001", type: "text", variant: "plain", data: { heading: "Über uns", body: "Text" } },
    { id: "s_hrs001", type: "openingHours", variant: "compact", data: { title: "Zeiten", days: [{ day: "mon", ranges: [{ open: "08:00", close: "18:00" }] }, { day: "sun", closed: true }] } },
    { id: "s_con001", type: "contact", variant: "card", data: { title: "Kontakt", email: "a@b.de", address: { line1: "Hauptstr. 1", city: "Ulm" } } },
    { id: "s_gal001", type: "gallery", variant: "grid", data: { title: "Galerie", images: [{ image: IMG }] } },
  ] }],
};
const page = { slug: "ulm-test", name: "Ulm Test" };
// what the server would store and return after a save (it adds preservedV1 and convertedFrom)
const asStored = (doc) => ({ ...doc, preservedV1: V1, convertedFrom: { schemaVersion: 1, source: "draft", revision: 1 } });

test("adapter output -> v2 document -> reopened: identical blocks (round trip)", () => {
  const a = adaptDesign({ design: V1, page });
  expect(a.ok).toBe(true);
  const doc = toV2Document(a.blocks, { language: a.language });
  expect(doc.schemaVersion).toBe(2);
  expect(doc.editor).toBe("emergent");
  expect(doc.settings).toEqual({ language: "de" });
  expect(doc).not.toHaveProperty("preservedV1"); // the server decides the original, never the Studio
  const back = fromV2Document(asStored(doc));
  expect(back.ok).toBe(true);
  expect(blocksKey(back.blocks)).toBe(blocksKey(a.blocks));
  expect(back.language).toBe("de");
  expect(back.original).toEqual(V1);
});

test("saved edits survive the round trip exactly (text per language, hidden, order, variant, removed block)", () => {
  const a = adaptDesign({ design: V1, page });
  const edited = JSON.parse(JSON.stringify(a.blocks));
  edited[0].content.headline = { ...edited[0].content.headline, de: "Neuer Titel" };
  edited[0].variant = "poster";
  edited[6].visible = false;
  edited.splice(5, 1); // contact removed
  [edited[1], edited[0]] = [edited[0], edited[1]]; // reordered
  const back = fromV2Document(asStored(toV2Document(edited, { language: "de" })));
  expect(back.blocks.map((b) => b.id)).toEqual(edited.map((b) => b.id));
  expect(back.blocks[1].content.headline).toEqual({ en: "Frischer Kaffee", de: "Neuer Titel" });
  expect(back.blocks[1].variant).toBe("poster");
  expect(back.blocks.find((b) => b.type === "gallery").visible).toBe(false);
  expect(back.blocks.some((b) => b.type === "contact")).toBe(false);
  expect(blocksKey(back.blocks)).toBe(blocksKey(edited));
});

test("placeholders keep their reference to the original section; their content is not copied", () => {
  const a = adaptDesign({ design: V1, page });
  const doc = toV2Document(a.blocks, { language: "de" });
  const ph = doc.blocks.filter((b) => b.type === "qraivyPlaceholder");
  expect(ph.map((b) => [b.content.sourceType, b.content.sourceSectionId])).toEqual([["products", "s_prd001"], ["text", "s_txt001"]]);
  expect(JSON.stringify(ph)).not.toMatch(/Espresso|Über uns/);
});

test("the document holds only the five block fields; order is not saved; nothing shared with the editor's objects", () => {
  const blocks = [{ id: "x1", type: "hero", variant: "spotlight", content: { name: "A" }, order: 3, extra: "no" }];
  const doc = toV2Document(blocks, { language: "en" });
  expect(doc.blocks).toEqual([{ id: "x1", type: "hero", variant: "spotlight", visible: true, content: { name: "A" } }]);
  doc.blocks[0].content.name = "changed";
  expect(blocks[0].content.name).toBe("A");
  expect(toV2Document(blocks, { language: "xx" }).settings).toEqual({});
});

test("unsupported (demo) blocks are found before saving", () => {
  const blocks = [{ id: "a", type: "hero" }, { id: "b", type: "wallet" }, { id: "c", type: "newsletter" }, { id: "d", type: "qraivyPlaceholder" }];
  expect(unsupportedBlocks(blocks).map((b) => b.id)).toEqual(["b", "c"]);
  expect(SAVE_BLOCK_TYPES).toEqual(["hero", "gallery", "hours", "contact", "linksList", "linksGrid", "qraivyPlaceholder"]);
});

test("reopening: only v2 documents; unknown block types are not shown", () => {
  expect(fromV2Document({ schemaVersion: 1, pages: [] }).ok).toBe(false);
  expect(fromV2Document(null).ok).toBe(false);
  const r = fromV2Document({ schemaVersion: 2, editor: "emergent", blocks: [{ id: "a", type: "hero", variant: "split", content: {} }, { id: "b", type: "wallet", content: {} }, "junk"], settings: {} });
  expect(r.blocks.map((b) => b.id)).toEqual(["a"]);
  expect(r.report.savedInNewFormat).toBe(true);
});

test("blocksKey: same content in any key order is equal; any edit is a change", () => {
  const a = [{ id: "a", type: "hero", variant: "split", visible: true, content: { x: 1, y: { en: "a", de: "b" } } }];
  const b = [{ content: { y: { de: "b", en: "a" }, x: 1 }, variant: "split", type: "hero", id: "a", order: 9 }];
  expect(blocksKey(a)).toBe(blocksKey(b));
  expect(blocksKey(a)).not.toBe(blocksKey([{ ...a[0], visible: false }]));
  expect(blocksKey(a)).not.toBe(blocksKey([{ ...a[0], content: { x: 2, y: a[0].content.y } }]));
});
