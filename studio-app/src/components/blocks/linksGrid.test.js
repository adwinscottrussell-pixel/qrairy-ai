// E6.3: the Links grid as a native QRAIVY block: readable cards without pictures, the odd last card across both columns
// (QRAIVY pages only), Add Block offers it with neutral content; the NOVA demo renders as before.
import { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { PageProvider, usePage } from "../../context/PageContext";
import LinksGridBlock, { cardAspect, GRID_PLACEHOLDER_BG } from "./LinksGridBlock";
import AddBlockSheet from "../editor/AddBlockSheet";
import { newNativeBlock } from "../../lib/nativePage";
import { demoBlocks } from "../../data/demoPage";

jest.mock("sonner", () => ({ toast: { info: jest.fn(), success: jest.fn(), error: jest.fn() } }));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const PIC = "https://res.cloudinary.com/dwqc6n7rn/image/upload/v1/qraivy-studio/u1/lp1/card.jpg";
const card = (title, image = "", url = "") => ({ title: { en: title, de: title }, subtitle: "", image, url });
const grid = (links, variant = "large") => ({ id: "n-linksGrid-1", type: "linksGrid", variant, visible: true, content: { title: { en: "Highlights", de: "Highlights" }, links } });

function AsQraivy({ children, lang }) {
  const { openQraivyPage, source, setLang } = usePage();
  useEffect(() => {
    openQraivyPage({ page: { slug: "cafe-x1", name: "Café" }, adapted: { blocks: [], original: null, report: { sections: [] }, language: lang || "de" }, meta: { native: true } });
    if (lang) setLang(lang);
  }, [openQraivyPage, setLang, lang]);
  return source.mode === "qraivy" ? children : null;
}
function render(node, { qraivy = true, lang } = {}) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(<PageProvider>{qraivy ? <AsQraivy lang={lang}>{node}</AsQraivy> : node}</PageProvider>));
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}
const cards = (el) => [...el.querySelectorAll('[data-testid^="grid-link-"]:not([data-testid="grid-link-placeholder"])')];
beforeEach(() => localStorage.clear());

test("a card without a picture: no <img> (never a broken image), a fixed dark panel and the title", () => {
  const r = render(<LinksGridBlock block={grid([card("Speisekarte"), card("Anfahrt", PIC)])} index={1} />);
  const [a, b] = cards(r.el);
  expect(a.querySelector("img")).toBeNull();
  expect(a.querySelector('[data-testid="grid-link-placeholder"]')).not.toBeNull();
  expect(a.textContent).toContain("Speisekarte");
  expect(b.querySelector("img").getAttribute("src")).toBe(PIC);
  expect(b.querySelector('[data-testid="grid-link-placeholder"]')).toBeNull();
  expect(r.el.querySelectorAll('img[src=""]')).toHaveLength(0);
  r.done();
});

test("the placeholder does not follow the theme (white title stays readable in light and dark)", () => {
  expect(GRID_PLACEHOLDER_BG).not.toMatch(/var\(/);
  expect(GRID_PLACEHOLDER_BG).toMatch(/#3A2414/);
  for (const theme of ["light", "dark"]) {
    document.documentElement.dataset.theme = theme;
    const r = render(<LinksGridBlock block={grid([card("A")])} index={1} />);
    // (jsdom cannot parse layered gradients; the real computed background is checked in the browser test)
    expect(r.el.querySelector('[data-testid="grid-link-placeholder"]')).not.toBeNull();
    expect(r.el.querySelector('[data-testid^="grid-link-0"]').textContent).toContain("A");
    r.done();
  }
});

test("QRAIVY page: an odd last card spans both columns at about the height of the others (both layouts)", () => {
  for (const [variant, normal, wide] of [["large", "aspect-[3/4]", "aspect-[3/2]"], ["compact", "aspect-[16/10]", "aspect-[16/5]"]]) {
    const r = render(<LinksGridBlock block={grid([card("A"), card("B"), card("C")], variant)} index={1} />);
    const cs = cards(r.el);
    expect(cs.map((c) => c.className.includes("col-span-2"))).toEqual([false, false, true]);
    expect(cs[0].className).toContain(normal);
    expect(cs[2].className).toContain(wide);
    expect(cs[2].className).not.toContain(normal);
    r.done();
    const one = render(<LinksGridBlock block={grid([card("Only")], variant)} index={1} />);
    expect(cards(one.el)[0].className).toContain("col-span-2");
    one.done();
    const even = render(<LinksGridBlock block={grid([card("A"), card("B")], variant)} index={1} />);
    expect(cards(even.el).some((c) => c.className.includes("col-span-2"))).toBe(false);
    even.done();
  }
  expect(cardAspect("large", false)).toBe("aspect-[3/4]");
  expect(cardAspect("compact", true)).toBe("col-span-2 aspect-[16/5]");
});

test("NOVA demo: the demo grid renders exactly as before (pictures, 3:4 cards, no spanning, even with an odd count)", () => {
  const nova = demoBlocks.find((b) => b.type === "linksGrid");
  const r = render(<LinksGridBlock block={nova} index={2} />, { qraivy: false });
  const cs = cards(r.el);
  expect(cs.length).toBe(nova.content.links.length);
  for (const c of cs) {
    expect(c.className).toBe("group relative block overflow-hidden rounded-2xl border border-line bg-qr-surface aspect-[3/4]");
    expect(c.querySelector("img")).not.toBeNull();
    expect(c.getAttribute("rel")).toBe("noreferrer");
  }
  expect(r.el.querySelector('[data-testid="grid-link-placeholder"]')).toBeNull();
  r.done();
  const odd = render(<LinksGridBlock block={{ ...nova, content: { ...nova.content, links: [...nova.content.links, nova.content.links[0]] } }} index={2} />, { qraivy: false });
  expect(cards(odd.el).some((c) => c.className.includes("col-span-2"))).toBe(false);
  odd.done();
});

test("Add Block on a native page offers the Links grid with the new description (DE and EN)", () => {
  for (const [lang, text] of [["de", "Bild-Linkkarten in zwei Spalten"], ["en", "Image link cards in two columns"]]) {
    const r = render(<AddBlockSheet onBack={() => {}} onAdded={() => {}} />, { lang });
    const item = r.el.querySelector('[data-testid="add-block-linksGrid"]');
    expect(item).not.toBeNull();
    expect(item.textContent).toContain(text);
    r.done();
  }
});

test("a new Links grid starts neutral: Image cards, two cards without picture or link, no demo text", () => {
  const b = newNativeBlock("linksGrid", { name: "Café" });
  expect(b.variant).toBe("large");
  expect(b.content.links).toHaveLength(2);
  expect(b.content.links.every((l) => l.image === "" && l.url === "")).toBe(true);
  expect(JSON.stringify(b.content)).not.toMatch(/https?:|NOVA|unsplash|example/i);
  expect(b.content.links.map((l) => l.title.de)).toEqual(["Erster Link", "Zweiter Link"]);
});
