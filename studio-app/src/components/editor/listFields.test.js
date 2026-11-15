// E6.2: list items in the block editor. An image inside a list item uses the QRAIVY upload + Image Guide (it had no
// block context before and fell back to "images later"); "Add item" is translated; URL fields warn about links the
// server would refuse. The NOVA demo keeps its own image library picker.
import { act, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { PageProvider, usePage } from "../../context/PageContext";
import { UploadContext } from "../../lib/uploadContext";
import { BLOCK_MAP } from "../../data/blocksRegistry";
import { FieldControl } from "./fields";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const UPLOADED = "https://res.cloudinary.com/dwqc6n7rn/image/upload/v1/qraivy-studio/u1/lp1/pic.webp";
const linksField = BLOCK_MAP.linksList.fields.find((f) => f.key === "links");
const block = { id: "n-linksList-1", type: "linksList", variant: "rows", visible: true, content: {} };

function AsQraivy({ lang, children }) {
  const { openQraivyPage, source, setLang } = usePage();
  useEffect(() => {
    openQraivyPage({ page: { slug: "cafe-x1", name: "Café" }, adapted: { blocks: [], original: null, report: { sections: [] }, language: "de" }, meta: { native: true } });
    if (lang) setLang(lang);
  }, [openQraivyPage, setLang, lang]);
  return source.mode === "qraivy" ? children : null;
}
function Links({ initial, onValue }) {
  const [value, setValue] = useState(initial);
  return <FieldControl field={linksField} block={block} value={value} onChange={(v) => { setValue(v); onValue && onValue(v); }} />;
}
function render(node, { qraivy = true, uploader = null, lang } = {}) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  const inner = qraivy ? <AsQraivy lang={lang}>{node}</AsQraivy> : node;
  act(() => root.render(<PageProvider><UploadContext.Provider value={uploader}>{inner}</UploadContext.Provider></PageProvider>));
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}
const item = (title, url = "", image = "") => ({ title: { en: title, de: title }, subtitle: "", image, url });
beforeEach(() => localStorage.clear());

test("QRAIVY page: each list item's image has Upload, its own preview and the Image Guide (no 'images later')", async () => {
  const calls = [];
  const uploader = { upload: async (file) => { calls.push(file.name); return { state: "uploaded", image: { url: UPLOADED, master: { width: 800, height: 800 } } }; } };
  let last = null;
  const r = render(<Links initial={[item("Website"), item("Anfahrt")]} onValue={(v) => (last = v)} />, { uploader });
  const items = r.el.querySelectorAll('[data-testid^="list-item-"]');
  expect(items).toHaveLength(2);
  for (const it of items) {
    expect(it.querySelector('[data-testid="qraivy-image-field"]')).not.toBeNull();
    expect(it.querySelector('[data-testid="image-upload"]')).not.toBeNull();
    expect(it.querySelector('[data-testid="image-guide-summary"]').textContent).toMatch(/400 × 400 px \(1:1\)/);
  }
  expect(r.el.querySelector('[data-testid="qraivy-images-later"]')).toBeNull();
  expect(r.el.querySelector('[data-testid="image-url-input"]')).toBeNull(); // no free-text image address on a QRAIVY page
  // upload into the SECOND item only
  const input = items[1].querySelector('[data-testid="image-file-input"]');
  const file = new File([new Uint8Array([1, 2, 3])], "anfahrt.webp", { type: "image/webp" });
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  await act(async () => { input.dispatchEvent(new Event("change", { bubbles: true })); });
  expect(calls).toEqual(["anfahrt.webp"]);
  expect(last.map((l) => l.image)).toEqual(["", UPLOADED]);
  const now = r.el.querySelectorAll('[data-testid^="list-item-"]');
  expect(now[1].querySelector('[data-testid="qraivy-image-preview"] img').getAttribute("src")).toBe(UPLOADED);
  expect(now[0].querySelector('[data-testid="qraivy-image-preview"] img')).toBeNull();
  // remove takes it out of this item only (nothing is deleted from storage)
  act(() => now[1].querySelector('[data-testid="image-remove"]').click());
  expect(last.map((l) => l.image)).toEqual(["", ""]);
  r.done();
});

test("NOVA demo: list item images keep the demo library picker", () => {
  const r = render(<Links initial={[item("A")]} />, { qraivy: false });
  expect(r.el.querySelector('[data-testid="image-picker-toggle"]')).not.toBeNull();
  expect(r.el.querySelector('[data-testid="qraivy-image-field"]')).toBeNull();
  expect(r.el.querySelector('[data-testid="field-url-invalid"]')).toBeNull();
  r.done();
});

test("'Add item' is translated (English and German)", () => {
  const en = render(<Links initial={[]} />, { qraivy: false });
  expect(en.el.querySelector('[data-testid="list-add-item"]').textContent.trim()).toBe("Add item");
  en.done();
  const de = render(<Links initial={[]} />, { lang: "de" });
  expect(de.el.querySelector('[data-testid="list-add-item"]').textContent.trim()).toBe("Eintrag hinzufügen");
  de.done();
});

test("QRAIVY page: a URL the server would refuse is flagged while typing; valid and empty ones are not", () => {
  const r = render(<Links initial={[item("ok", "https://example.com"), item("tel", "tel:+49731123456"), item("leer", ""), item("www", "www.example.com"), item("http", "http://example.com")]} />);
  const flagged = [...r.el.querySelectorAll('[data-testid^="list-item-"]')].map((it) => !!it.querySelector('[data-testid="field-url-invalid"]'));
  expect(flagged).toEqual([false, false, false, true, true]);
  r.done();
});

test("QRAIVY page: the URL input is never replaced while its warning appears or disappears (focus stays while typing)", () => {
  const r = render(<Links initial={[item("ok", "")]} />);
  const input = () => r.el.querySelector('[data-testid="list-item-0"] [data-testid="field-plain-input"]');
  const first = input();
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  for (const v of ["h", "https:", "https://example.de", "https://example.de/x", "www"]) {
    act(() => { setter.call(input(), v); input().dispatchEvent(new Event("input", { bubbles: true })); });
    expect(input()).toBe(first);
  }
  expect(r.el.querySelector('[data-testid="field-url-invalid"]')).not.toBeNull();
  r.done();
});
