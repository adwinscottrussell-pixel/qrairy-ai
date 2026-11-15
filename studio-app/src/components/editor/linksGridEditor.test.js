// E6.3.1: Links grid editor on QRAIVY pages: Duplicate a card (right after the original, an independent copy, its own
// editor-only id that never reaches the saved document), at most 12 cards, and the recommended picture size shown in
// green right under the layout buttons. The NOVA demo and the Links list keep their editor as before.
import { act, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import fs from "fs";
import path from "path";
import { PageProvider, usePage } from "../../context/PageContext";
import { UploadContext } from "../../lib/uploadContext";
import { BLOCK_MAP } from "../../data/blocksRegistry";
import { toV2Document } from "../../lib/emergentDoc";
import { FieldControl } from "./fields";
import BlockSettings from "./BlockSettings";

jest.mock("sonner", () => ({ toast: { info: jest.fn(), success: jest.fn(), error: jest.fn() } }));
const V2 = require("../../../../backend/src/lpV3/coreV2");
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const PIC = "https://res.cloudinary.com/dwqc6n7rn/image/upload/v1/qraivy-studio/u1/lp1/card.webp";
const UPLOADER = { upload: async () => ({ state: "uploaded", image: { url: PIC, master: { width: 900, height: 1200 } } }) };
const gridField = BLOCK_MAP.linksGrid.fields.find((f) => f.key === "links");
const listField = BLOCK_MAP.linksList.fields.find((f) => f.key === "links");
const card = (title, image = "", url = "") => ({ title: { en: title, de: title }, subtitle: { en: "Sub " + title, de: "Sub " + title }, image, url });
const gridBlock = (links, variant = "large") => ({ id: "n-linksGrid-1", type: "linksGrid", variant, visible: true, content: { title: { en: "Highlights", de: "Highlights" }, links } });

function AsQraivy({ lang = "en", blocks = [], children }) {
  const { openQraivyPage, source, setLang } = usePage();
  useEffect(() => {
    openQraivyPage({ page: { slug: "cafe-x1", name: "Café" }, adapted: { blocks, original: null, report: { sections: [] }, language: lang }, meta: { native: true } });
    setLang(lang);
  }, [openQraivyPage, setLang, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return source.mode === "qraivy" ? children : null;
}
function List({ field = gridField, block, initial, onValue }) {
  const [value, setValue] = useState(initial);
  return <FieldControl field={field} block={block} value={value} onChange={(v) => { setValue(v); onValue(v); }} />;
}
function render(node, { qraivy = true, lang, blocks } = {}) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  const inner = qraivy ? <AsQraivy lang={lang} blocks={blocks}>{node}</AsQraivy> : node;
  act(() => root.render(<PageProvider><UploadContext.Provider value={UPLOADER}>{inner}</UploadContext.Provider></PageProvider>));
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}
const q = (el, id) => el.querySelector(`[data-testid="${id}"]`);
const items = (el) => [...el.querySelectorAll('[data-testid^="list-item-"]')];
const ids = (el) => items(el).map((x) => x.getAttribute("data-card-id"));
const click = (node) => act(() => { node.click(); });
const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
const type = (input, v) => act(() => { setter.call(input, v); input.dispatchEvent(new Event("input", { bubbles: true })); });
beforeEach(() => { localStorage.clear(); document.documentElement.removeAttribute("data-theme"); });

test("Duplicate inserts an independent copy right after the original (with a picture), with its own editor id", () => {
  let value;
  const block = gridBlock([]);
  const r = render(<List block={block} initial={[card("A", PIC, "https://a.example/x"), card("B")]} onValue={(v) => (value = v)} />);
  const before = ids(r.el);
  expect(new Set(before).size).toBe(2);
  click(q(r.el, "list-duplicate-0"));
  expect(value.map((c) => c.title.en)).toEqual(["A", "A", "B"]);
  expect(value[1]).toEqual(value[0]); // title, subtitle, picture and link copied
  expect(value[1]).not.toBe(value[0]);
  expect(value[1].title).not.toBe(value[0].title); // deep copy: no shared text objects
  const after = ids(r.el);
  expect([after[0], after[2]]).toEqual(before); // the original cards keep their ids
  expect(before).not.toContain(after[1]);
  expect(new Set(after).size).toBe(3);
  // editing the copy leaves the original alone
  type(items(r.el)[1].querySelector('[data-testid="field-plain-input"]'), "https://copy.example/y");
  expect(value[0].url).toBe("https://a.example/x");
  expect(value[1].url).toBe("https://copy.example/y");
  // the copy shows the same uploaded picture (Replace/Remove work per card)
  expect(items(r.el)[1].querySelector('[data-testid="qraivy-image-preview"] img').getAttribute("src")).toBe(PIC);
  r.done();
});

test("Duplicate a card without a picture; ids follow the cards through move and remove", () => {
  let value;
  const r = render(<List block={gridBlock([])} initial={[card("A"), card("B")]} onValue={(v) => (value = v)} />);
  click(q(r.el, "list-duplicate-1"));
  expect(value.map((c) => [c.title.en, c.image])).toEqual([["A", ""], ["B", ""], ["B", ""]]);
  const [a, b, copy] = ids(r.el);
  click(q(r.el, "list-move-up-2")); // copy moves above B
  expect(ids(r.el)).toEqual([a, copy, b]);
  click(q(r.el, "list-remove-0")); // remove A
  expect(ids(r.el)).toEqual([copy, b]);
  expect(value.map((c) => c.title.en)).toEqual(["B", "B"]);
  r.done();
});

test("editor ids never reach the saved document; a duplicated grid passes the server's validator", () => {
  let value;
  const r = render(<List block={gridBlock([])} initial={[card("A", PIC, "https://a.example/x")]} onValue={(v) => (value = v)} />);
  click(q(r.el, "list-duplicate-0"));
  const cardIds = ids(r.el);
  const doc = toV2Document([gridBlock(value)], { language: "de" });
  const json = JSON.stringify(doc);
  for (const id of cardIds) expect(json).not.toContain(id);
  expect(json).not.toMatch(/card-|data-card-id/);
  for (const c of doc.blocks[0].content.links) expect(Object.keys(c).sort()).toEqual(["image", "subtitle", "title", "url"]);
  const checked = V2.validateDesignV2(doc, { cloudName: "dwqc6n7rn", requireNative: true });
  expect(checked.ok).toBe(true);
  expect(checked.design.blocks[0].content.links).toHaveLength(2);
  r.done();
});

test("ids are made again when the editor is opened again", () => {
  const initial = [card("A"), card("B")];
  const one = render(<List block={gridBlock([])} initial={initial} onValue={() => {}} />);
  const first = ids(one.el);
  one.done();
  const two = render(<List block={gridBlock([])} initial={initial} onValue={() => {}} />);
  expect(ids(two.el).some((id) => first.includes(id))).toBe(false);
  two.done();
});

test("at most 12 cards: Duplicate and Add item are disabled at the limit, with an explanation (EN and DE)", () => {
  for (const [lang, text] of [["en", "A Links grid holds up to 12 cards."], ["de", "Ein Link-Raster hat höchstens 12 Karten."]]) {
    let value;
    const r = render(<List block={gridBlock([])} initial={Array.from({ length: 11 }, (_, i) => card("C" + i))} onValue={(v) => (value = v)} />, { lang });
    expect(q(r.el, "list-limit")).toBeNull();
    expect(q(r.el, "list-add-item").disabled).toBe(false);
    click(q(r.el, "list-duplicate-3"));
    expect(value).toHaveLength(12);
    expect(q(r.el, "list-limit").textContent).toBe(text);
    expect(q(r.el, "list-add-item").disabled).toBe(true);
    expect(items(r.el).every((x) => x.querySelector('[data-testid^="list-duplicate-"]').disabled)).toBe(true);
    click(q(r.el, "list-duplicate-0"));
    click(q(r.el, "list-add-item"));
    expect(value).toHaveLength(12);
    click(q(r.el, "list-remove-0"));
    expect(value).toHaveLength(11);
    expect(q(r.el, "list-add-item").disabled).toBe(false);
    r.done();
  }
});

test("Duplicate is only on QRAIVY Links grid cards: not on the Links list, not in the NOVA demo", () => {
  const list = render(<List field={listField} block={{ id: "n-linksList-1", type: "linksList", variant: "rows", visible: true, content: {} }} initial={[card("A")]} onValue={() => {}} />);
  expect(list.el.querySelector('[data-testid^="list-duplicate-"]')).toBeNull();
  expect(list.el.querySelector("[data-card-id]")).toBeNull();
  list.done();
  const demo = render(<List block={gridBlock([])} initial={Array.from({ length: 13 }, (_, i) => card("C" + i))} onValue={() => {}} />, { qraivy: false });
  expect(demo.el.querySelector('[data-testid^="list-duplicate-"]')).toBeNull();
  expect(demo.el.querySelector("[data-card-id]")).toBeNull();
  expect(q(demo.el, "list-add-item").disabled).toBe(false); // no limit in the demo
  expect(q(demo.el, "list-limit")).toBeNull();
  demo.done();
});

function Settings() {
  const { blocks } = usePage();
  return blocks[0] ? <BlockSettings block={blocks[0]} onBack={() => {}} /> : null;
}

test("the recommended picture size is shown in green under the layout buttons and follows the layout at once (EN/DE)", () => {
  for (const [lang, word] of [["en", "Recommended"], ["de", "Empfohlen"]]) {
    const r = render(<Settings />, { lang, blocks: [gridBlock([card("A")])] });
    const line = () => q(r.el, "layout-image-size");
    expect(line().textContent).toBe(`${word}: 900 × 1200 px (3:4)`);
    expect(line().className).toContain("text-[color:var(--qr-ok)]");
    // directly below the layout buttons, in the same field
    expect(line().previousElementSibling.querySelector('[data-testid="variant-compact"]')).not.toBeNull();
    click(q(r.el, "variant-compact"));
    expect(line().textContent).toBe(`${word}: 960 × 600 px (16:10)`);
    click(q(r.el, "variant-large"));
    expect(line().textContent).toBe(`${word}: 900 × 1200 px (3:4)`);
    r.done();
  }
});

test("no size line for other blocks on QRAIVY pages, nor in the NOVA demo", () => {
  const list = render(<Settings />, { blocks: [{ id: "n-linksList-1", type: "linksList", variant: "rows", visible: true, content: { title: { en: "L", de: "L" }, links: [] } }] });
  expect(q(list.el, "layout-image-size")).toBeNull();
  list.done();
  const demo = render(<DemoSettings />, { qraivy: false });
  expect(q(demo.el, "block-settings")).not.toBeNull();
  expect(q(demo.el, "layout-image-size")).toBeNull();
  demo.done();
});
function DemoSettings() {
  const { blocks } = usePage();
  const grid = blocks.find((b) => b.type === "linksGrid");
  return <BlockSettings block={grid} onBack={() => {}} />;
}

test("the green is readable in both themes: #34D399 on dark, #047857 on light (contrast >= 4.5:1)", () => {
  const css = fs.readFileSync(path.join(__dirname, "../../index.css"), "utf8");
  const root = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));
  const light = css.slice(css.indexOf("html[data-theme='light'] {"), css.indexOf("}", css.indexOf("html[data-theme='light'] {")));
  const token = (blockCss, name) => (blockCss.match(new RegExp(name + ":\\s*(#[0-9A-Fa-f]{6})")) || [])[1];
  expect(token(root, "--qr-ok")).toBe("#34D399");
  expect(token(light, "--qr-ok")).toBe("#047857");
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  // the editor panel backgrounds (the real background behind the line is measured in the browser test)
  for (const bg of ["--qr-bg", "--qr-surface"]) {
    expect(ratio(token(root, "--qr-ok"), token(root, bg))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(token(light, "--qr-ok"), token(light, bg))).toBeGreaterThanOrEqual(4.5);
  }
});
