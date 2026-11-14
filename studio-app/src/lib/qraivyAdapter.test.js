import { adaptDesign, summarize, PLACEHOLDER_TYPE } from "./qraivyAdapter";

const IMG = "https://res.cloudinary.com/demo-cloud/image/upload/v1/qraivy-studio/u/a.jpg";
const design = (sections, extra = {}) => ({
  schemaVersion: 1,
  theme: {},
  settings: { language: "de" },
  header: {},
  footer: {},
  pages: [{ id: "start", title: "", sections }],
  ...extra,
});
const page = { slug: "cafe-1", name: "Café Sonne", status: "published", live: true };
const B = (t) => ({ en: t, de: t }); // E4: editable texts in both languages
const one = (section, p = page) => adaptDesign({ design: design([section]), page: p });
// every string anywhere in the converted blocks
const strings = (v, out = []) => {
  if (typeof v === "string") out.push(v);
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
};

describe("hero", () => {
  const hero = {
    id: "s_hero01", type: "hero", variant: "overlay",
    data: { eyebrow: "Seit 1998", headline: "Frischer Kaffee", subheadline: "Jeden Tag geröstet.", backgroundImage: IMG, imageAlt: "Tresen", overlay: 45,
      primary: { text: "Anrufen", target: "tel:+4930123" } },
  };
  test("maps verified fields only", () => {
    const r = one(hero);
    expect(r.ok).toBe(true);
    const b = r.blocks[0];
    expect(b).toMatchObject({ id: "q-s_hero01", type: "hero", variant: "spotlight", visible: true });
    expect(b.content).toMatchObject({ name: B("Café Sonne"), eyebrow: B("Seit 1998"), headline: B("Frischer Kaffee"), bio: B("Jeden Tag geröstet."), portrait: IMG });
  });
  test("no demo content: no button, socials or marquee", () => {
    const c = one(hero).blocks[0].content;
    expect(c.ctaLabel).toBe("");
    expect(c.ctaTarget).toBe("");
    expect(c.socials).toEqual({});
    expect(c.marquee).toEqual({ en: [], de: [] });
  });
  test("reports what is not shown", () => {
    const e = one(hero).report.sections[0];
    expect(e.status).toBe("partial");
    expect(e.notShown).toEqual(expect.arrayContaining(["imageAlt", "overlay", "primary"]));
  });
  test("business name hidden when the header hides it", () => {
    const r = adaptDesign({ design: design([hero], { header: { showBusinessName: false } }), page });
    expect(r.blocks[0].content.name).toBe("");
  });
  test("layouts: split stays split, simple is approximated", () => {
    expect(one({ ...hero, variant: "split" }).blocks[0].variant).toBe("split");
    const r = one({ ...hero, variant: "simple" });
    expect(r.blocks[0].variant).toBe("poster");
    expect(r.report.sections[0].notes).toContain("layout_approximated");
  });
  test("a non-https image is not shown", () => {
    const r = one({ ...hero, data: { headline: "x", backgroundImage: "javascript:alert(1)" } });
    expect(r.blocks[0].content.portrait).toBe("");
    expect(r.report.sections[0].notShown).toContain("backgroundImage");
  });
});

test("gallery: images only, alt and caption reported, unusable rows counted", () => {
  const r = one({ id: "s_gal001", type: "gallery", variant: "carousel",
    data: { title: "Galerie", images: [{ image: IMG, alt: "A", caption: "C" }, { image: "http://x/y.jpg" }, "junk"] } });
  expect(r.blocks[0]).toMatchObject({ type: "gallery", variant: "carousel", content: { title: B("Galerie"), images: [IMG] } });
  expect(r.report.sections[0].notShown).toEqual(expect.arrayContaining(["images[].alt", "images[].caption", "images[] (2 unusable)"]));
});

test("opening hours: one row per range with weekday index, closed days, unusable days reported", () => {
  const r = one({ id: "s_hrs001", type: "openingHours", variant: "table", data: { title: "Zeiten", note: "Feiertags zu",
    days: [
      { day: "tue", ranges: [{ open: "09:00", close: "12:00" }, { open: "14:00", close: "18:00" }] },
      { day: "mon", ranges: [{ open: "08:00", close: "17:00" }] },
      { day: "sun", closed: true },
      { day: "xyz", ranges: [] },
    ] } });
  const c = r.blocks[0].content;
  expect(r.blocks[0].type).toBe("hours");
  expect(c.rows).toEqual([
    { day: { en: "Monday", de: "Montag" }, time: "08:00 — 17:00", days: [1] },
    { day: { en: "Tuesday", de: "Dienstag" }, time: "09:00 — 12:00", days: [2] },
    { day: { en: "Tuesday", de: "Dienstag" }, time: "14:00 — 18:00", days: [2] },
    { day: { en: "Sunday", de: "Sonntag" }, time: { en: "Closed", de: "Geschlossen" }, days: [] },
  ]);
  expect(c.note).toEqual(B("Feiertags zu"));
  expect(r.report.sections[0].notShown).toContain("days[] (1 unusable)");
});

test("contact: address joined, maps link reported", () => {
  const r = one({ id: "s_con001", type: "contact", variant: "card", data: { title: "Kontakt", phone: "+49 30 123", email: "a@b.de",
    address: { line1: "Hauptstr. 1", postalCode: "10115", city: "Berlin", country: "DE" }, mapsUrl: "https://maps.google.com/x" } });
  expect(r.blocks[0].content).toEqual({ title: B("Kontakt"), email: "a@b.de", phone: "+49 30 123", address: B("Hauptstr. 1, 10115 Berlin, DE"), note: "" });
  expect(r.report.sections[0].notShown).toContain("mapsUrl");
});

test("buttons: https/tel/mailto kept, in-page targets dropped and reported, kind/icon reported", () => {
  const r = one({ id: "s_btn001", type: "buttons", variant: "cards", data: { title: "Links", subtitle: "Alle", items: [
    { label: "Website", target: "https://cafe.example", kind: "website", icon: "globe" },
    { label: "Anrufen", target: "tel:+4930123", kind: "call" },
    { label: "Nach oben", target: "#s_hero01" },
    { label: "", target: "https://x.example" },
  ] } });
  expect(r.blocks[0].type).toBe("linksList");
  expect(r.blocks[0].content.links).toEqual([
    { title: B("Website"), subtitle: "", image: "", url: "https://cafe.example" },
    { title: B("Anrufen"), subtitle: "", image: "", url: "tel:+4930123" },
    { title: B("Nach oben"), subtitle: "", image: "", url: "" },
  ]);
  expect(r.report.sections[0].notShown).toEqual(expect.arrayContaining(["subtitle", "items[].kind", "items[].icon", "items[].target (in-page or unsupported)", "items[] (1 unusable)"]));
});

describe("placeholders", () => {
  test.each([
    ["dealsOffers", "live_data"], ["loyalty", "live_data"],
    ["products", "no_equivalent"], ["text", "no_equivalent"], ["socialMedia", "no_equivalent"],
  ])("%s -> placeholder (%s) without customer content", (type, reason) => {
    const r = one({ id: "s_x00001", type, variant: "cards", data: { title: "GEHEIM", items: [{ name: "GEHEIM" }], links: [{ url: "https://instagram.com/x" }] } });
    const b = r.blocks[0];
    expect(b.type).toBe(PLACEHOLDER_TYPE);
    expect(b.content.reason).toBe(reason);
    expect(b.content.sourceType).toBe(type);
    expect(strings(b)).not.toContain("GEHEIM");
    expect(JSON.stringify(b)).not.toMatch(/https?:/);
    expect(r.report.sections[0]).toMatchObject({ type, status: "placeholder", reason });
    expect(b.content.sourceSectionId).toBe("s_x00001"); // E4: saved as a reference; the section stays in preservedV1
  });
  test("unknown type and malformed section", () => {
    const r = adaptDesign({ design: design([{ id: "s_zz0001", type: "evilWidget", data: { html: "<script>" } }, "nope", null]), page });
    expect(r.blocks.map((b) => b.content.reason)).toEqual(["unknown_type", "malformed", "malformed"]);
    expect(r.blocks.every((b) => b.type === PLACEHOLDER_TYPE)).toBe(true);
    expect(JSON.stringify(r.blocks)).not.toContain("<script>");
    expect(new Set(r.blocks.map((b) => b.id)).size).toBe(3);
  });
});

describe("robustness", () => {
  test.each([[null], [undefined], ["x"], [[]], [{}], [{ design: null }]])("unusable input %p -> ok:false, never throws", (input) => {
    expect(adaptDesign(input).ok).toBe(false);
  });
  test("other schema version refused", () => {
    expect(adaptDesign({ design: { ...design([]), schemaVersion: 2 } })).toMatchObject({ ok: false, reason: "unsupported_schema_version" });
  });
  test("missing pages refused", () => {
    expect(adaptDesign({ design: { schemaVersion: 1, pages: [] } })).toMatchObject({ ok: false, reason: "no_page" });
  });
  test("wrong value types become empty", () => {
    const r = one({ id: "s_hero02", type: "hero", variant: 7, data: { headline: { evil: 1 }, eyebrow: 42, subheadline: null } });
    expect(r.ok).toBe(true);
    expect(r.blocks[0].content).toMatchObject({ headline: "", eyebrow: "", bio: "" });
  });
  test("empty page -> no blocks", () => {
    const r = adaptDesign({ design: design([]), page });
    expect(r).toMatchObject({ ok: true, blocks: [] });
  });
  test("hidden sections stay hidden", () => {
    const r = one({ id: "s_hero03", type: "hero", variant: "overlay", hidden: true, data: { headline: "x" } });
    expect(r.blocks[0].visible).toBe(false);
    expect(r.report.sections[0].hidden).toBe(true);
  });
});

describe("original kept separately", () => {
  test("deep copy, frozen, unchanged by the conversion", () => {
    const d = design([{ id: "s_hero04", type: "hero", variant: "overlay", data: { headline: "Original" } }]);
    const before = JSON.stringify(d);
    const r = adaptDesign({ design: d, page });
    expect(JSON.stringify(d)).toBe(before);
    expect(r.original).toEqual(d);
    expect(r.original).not.toBe(d);
    expect(Object.isFrozen(r.original.pages[0].sections[0].data)).toBe(true);
    r.blocks[0].content.headline = "changed";
    expect(r.original.pages[0].sections[0].data.headline).toBe("Original");
  });
  test("design-level settings reported, field names only", () => {
    const r = adaptDesign({ design: design([], { theme: { palette: { brand: "#ff0000" } }, settings: { seo: { title: "SEO TEXT" } }, header: { logo: IMG, nav: [{ label: "x", target: "#a" }] }, footer: { text: "FOOT" } }), page });
    expect(r.report.design).toEqual(["theme", "settings.seo", "header.logo", "header.nav", "footer"]);
    expect(JSON.stringify(r.report)).not.toMatch(/SEO TEXT|FOOT|ff0000/);
  });
});

test("summarize counts", () => {
  const r = adaptDesign({ design: design([
    { id: "s_a00001", type: "contact", variant: "card", data: { title: "K" } },
    { id: "s_a00002", type: "hero", variant: "overlay", data: { headline: "h", imageAlt: "x" } },
    { id: "s_a00003", type: "text", variant: "plain", data: {} },
  ]), page });
  expect(summarize(r.report)).toEqual({ converted: 1, partial: 1, placeholder: 1 });
});
