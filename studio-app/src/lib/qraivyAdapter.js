// QRAIVY V3 v1 design -> Emergent Studio blocks, for READ-ONLY display (E3).
//
// Pure and in memory: no network, no storage, nothing written back. The
// original design is kept separately (deep-copied and frozen) and is never
// rendered or modified; the converted blocks are a display representation only.
//
// Rules
//   - Only fields whose meaning is the same in both models are converted
//     (see MAPPING below). Nothing is invented: a missing value stays empty,
//     never filled with demo text, demo images or demo links.
//   - Everything not converted is listed in the report (section type, what
//     was not shown, why). Field NAMES only, never customer content.
//   - Sections with no equivalent block become a "qraivyPlaceholder" block that
//     renders a fixed notice (no customer content, no links).
//   - Malformed input never throws: bad values become empty, a bad section
//     becomes a placeholder, an unusable design returns { ok: false }.
//
// MAPPING (V3 v1 section -> Emergent block)
//   hero          -> hero        eyebrow->eyebrow, headline->headline, subheadline->bio,
//                                backgroundImage->portrait, business name->name (unless
//                                header.showBusinessName is false). Layout overlay->spotlight,
//                                split->split, simple->poster (approximated).
//                                Not shown: buttons (Emergent's button only scrolls within the
//                                page), image alt text, overlay strength.
//   gallery       -> gallery     title, images[].image (grid->grid, carousel->carousel).
//                                Not shown: alt texts, captions.
//   openingHours  -> hours       title, note, one row per opening range: weekday label,
//                                "HH:MM — HH:MM", weekday index (drives the open/closed badge);
//                                closed days as "Closed".
//   contact       -> contact     title, email, phone, address lines joined.
//                                Not shown: maps link.
//   buttons       -> linksList   title, items[].label->title, subtitle, https / tel / mailto targets.
//                                Not shown: section subtitle, link kind and icon, in-page targets.
//   products, text, socialMedia               -> placeholder (no equivalent block)
//   dealsOffers, loyalty                      -> placeholder (live QRAIVY data)
//   design: theme, SEO, header logo / navigation, footer -> not shown (reported)

import { PLACEHOLDER_TYPE } from "./blockTypes";

export { PLACEHOLDER_TYPE }; // E6.2: defined once in lib/blockTypes.js
export const SUPPORTED_SCHEMA_VERSION = 1;

const SECTION_LABELS = {
  hero: { en: "Hero", de: "Hero" },
  gallery: { en: "Gallery", de: "Galerie" },
  dealsOffers: { en: "Deals / Offers", de: "Angebote" },
  loyalty: { en: "Loyalty", de: "Treuekarte" },
  products: { en: "Products", de: "Produkte" },
  openingHours: { en: "Opening hours", de: "Öffnungszeiten" },
  contact: { en: "Contact", de: "Kontakt" },
  buttons: { en: "Buttons", de: "Buttons" },
  socialMedia: { en: "Social media", de: "Social Media" },
  text: { en: "Text section", de: "Textbereich" },
};
const UNKNOWN_LABEL = { en: "Unknown section", de: "Unbekannter Bereich" };

const DAY_INDEX = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const DAY_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const DAY_LABELS = {
  mon: { en: "Monday", de: "Montag" }, tue: { en: "Tuesday", de: "Dienstag" }, wed: { en: "Wednesday", de: "Mittwoch" },
  thu: { en: "Thursday", de: "Donnerstag" }, fri: { en: "Friday", de: "Freitag" }, sat: { en: "Saturday", de: "Samstag" },
  sun: { en: "Sunday", de: "Sonntag" },
};
const CLOSED = { en: "Closed", de: "Geschlossen" };

// Presentation settings the Emergent hero needs (not content).
const HERO_STYLE = { focusY: 50, zoom: 100, fontKey: "fraunces", nameSize: 52, align: "left", overlay: "sunset", bgTone: "default" };
const HERO_VARIANT = { overlay: "spotlight", split: "split", simple: "poster" };
const GALLERY_VARIANT = { grid: "grid", carousel: "carousel" };
const STYLE_DEFAULTS = { background: "default", align: "left", spacing: "normal" };

// ── safe readers ──
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v, max = 2000) => (typeof v === "string" ? v.trim().slice(0, max) : "");
// E4: an editable text in both languages (the Studio edits { en, de } per language; a QRAIVY page has one
// language, so both start with the same text and the page opens in its own language). Empty stays "".
const both = (v, max) => { const t = text(v, max); return t ? { en: t, de: t } : ""; };
const list = (v) => (Array.isArray(v) ? v : []);
function httpsUrl(v) {
  const s = text(v, 2048);
  if (!s) return "";
  try {
    const u = new URL(s);
    return u.protocol === "https:" && u.hostname ? s : "";
  } catch (e) {
    return "";
  }
}
function linkTarget(v) {
  const s = text(v, 2048);
  if (/^(?:tel:\+?[0-9]{3,20}|mailto:[^\s@]+@[^\s@]+)$/i.test(s)) return s;
  return httpsUrl(s);
}
function filled(v) {
  if (v === undefined || v === null) return false;
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.length > 0;
  if (isObj(v)) return Object.keys(v).some((k) => filled(v[k]));
  return true; // numbers, booleans
}
function deepFreeze(v) {
  if (v && typeof v === "object") {
    Object.values(v).forEach(deepFreeze);
    Object.freeze(v);
  }
  return v;
}
function clone(v) {
  try {
    return JSON.parse(JSON.stringify(v));
  } catch (e) {
    return null;
  }
}
const blockId = (section, i) =>
  typeof section.id === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(section.id) ? "q-" + section.id : "q-section-" + i;

// fields of `data` that hold a value but were not converted
function notShown(data, used) {
  return Object.keys(isObj(data) ? data : {}).filter((k) => used.indexOf(k) === -1 && filled(data[k]));
}
function styleNotShown(section) {
  const s = isObj(section.style) ? section.style : {};
  return Object.keys(STYLE_DEFAULTS).some((k) => filled(s[k]) && s[k] !== STYLE_DEFAULTS[k]) ? ["style"] : [];
}

// ── section converters: (data, section, ctx) -> { variant, content, dropped[], notes[] } ──
const CONVERT = {
  hero(d, section, ctx) {
    const dropped = notShown(d, ["eyebrow", "headline", "subheadline", "backgroundImage"]);
    const notes = [];
    const variant = HERO_VARIANT[section.variant] || "spotlight";
    if (section.variant !== "overlay" && section.variant !== "split") notes.push("layout_approximated");
    if (filled(d.backgroundImage) && !httpsUrl(d.backgroundImage)) dropped.push("backgroundImage");
    return {
      variant,
      content: Object.assign({}, HERO_STYLE, {
        name: ctx.showBusinessName ? both(ctx.businessName, 120) : "",
        eyebrow: both(d.eyebrow, 60),
        headline: both(d.headline, 120),
        bio: both(d.subheadline, 300),
        portrait: httpsUrl(d.backgroundImage),
        ctaLabel: "",
        ctaTarget: "",
        socials: {},
        marquee: { en: [], de: [] },
      }),
      dropped,
      notes,
    };
  },
  gallery(d, section) {
    const dropped = notShown(d, ["title", "images"]);
    const images = [];
    let badImages = 0;
    const rows = list(d.images);
    rows.forEach((row) => {
      const url = isObj(row) ? httpsUrl(row.image) : "";
      if (url) images.push(url);
      else badImages++;
    });
    if (rows.some((r) => isObj(r) && filled(r.alt))) dropped.push("images[].alt");
    if (rows.some((r) => isObj(r) && filled(r.caption))) dropped.push("images[].caption");
    if (badImages) dropped.push("images[] (" + badImages + " unusable)");
    return { variant: GALLERY_VARIANT[section.variant] || "grid", content: { title: both(d.title, 80), images }, dropped, notes: [] };
  },
  openingHours(d) {
    const dropped = notShown(d, ["title", "days", "note"]);
    const rows = [];
    let unusable = 0;
    const days = list(d.days).filter(isObj);
    days
      .slice()
      .sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day))
      .forEach((day) => {
        if (!Object.prototype.hasOwnProperty.call(DAY_INDEX, day.day)) {
          unusable++;
          return;
        }
        const label = DAY_LABELS[day.day];
        if (day.closed === true) {
          rows.push({ day: label, time: CLOSED, days: [] });
          return;
        }
        const ranges = list(day.ranges).filter((r) => isObj(r) && /^\d{2}:\d{2}$/.test(r.open) && /^\d{2}:\d{2}$/.test(r.close));
        if (!ranges.length) {
          unusable++;
          return;
        }
        // one row per range, so the open/closed badge sees every range
        ranges.forEach((r) => rows.push({ day: label, time: r.open + " — " + r.close, days: [DAY_INDEX[day.day]] }));
      });
    if (unusable) dropped.push("days[] (" + unusable + " unusable)");
    return { variant: "classic", content: { title: both(d.title, 80), rows, note: both(d.note, 300) }, dropped, notes: ["badge_uses_viewer_time"] };
  },
  contact(d) {
    const dropped = notShown(d, ["title", "address", "phone", "email"]);
    const a = isObj(d.address) ? d.address : {};
    const cityLine = [text(a.postalCode, 12), text(a.city, 60)].filter(Boolean).join(" ");
    const address = [text(a.line1, 100), text(a.line2, 100), cityLine, text(a.country, 60)].filter(Boolean).join(", ");
    return { variant: "classic", content: { title: both(d.title, 80), email: text(d.email, 254), phone: text(d.phone, 40), address: both(address, 300), note: "" }, dropped, notes: [] };
  },
  buttons(d) {
    const dropped = notShown(d, ["title", "items"]);
    const links = [];
    let unusable = 0;
    list(d.items).forEach((item) => {
      if (!isObj(item)) {
        unusable++;
        return;
      }
      const title = text(item.label, 40);
      const url = linkTarget(item.target);
      if (!title) {
        unusable++;
        return;
      }
      if (filled(item.target) && !url) dropped.push("items[].target (in-page or unsupported)");
      links.push({ title: both(title, 40), subtitle: both(item.subtitle, 80), image: "", url });
    });
    const items = list(d.items).filter(isObj);
    if (items.some((i) => filled(i.kind) && i.kind !== "link")) dropped.push("items[].kind");
    if (items.some((i) => filled(i.icon))) dropped.push("items[].icon");
    if (unusable) dropped.push("items[] (" + unusable + " unusable)");
    return { variant: "rows", content: { title: both(d.title, 80), links }, dropped: Array.from(new Set(dropped)), notes: [] };
  },
};
const TARGET_TYPE = { hero: "hero", gallery: "gallery", openingHours: "hours", contact: "contact", buttons: "linksList" };
const LIVE_TYPES = ["dealsOffers", "loyalty"];

function placeholder(section, i, reason) {
  const known = typeof section.type === "string" && Object.prototype.hasOwnProperty.call(SECTION_LABELS, section.type);
  return {
    id: blockId(section, i),
    type: PLACEHOLDER_TYPE,
    variant: "notice",
    visible: section.hidden !== true,
    content: Object.assign(
      { sourceType: known ? section.type : "unknown", label: known ? SECTION_LABELS[section.type] : UNKNOWN_LABEL, reason },
      typeof section.id === "string" && /^s_[a-z0-9]{4,16}$/.test(section.id) ? { sourceSectionId: section.id } : {}
    ),
  };
}

// adaptDesign(result, page?) -> { ok: true, blocks, report, original } | { ok: false, reason, original }
//   result: the GET /studio/pages/:slug/design body ({ design, page, source, ... }) or a bare design
export function adaptDesign(result, page) {
  const body = isObj(result) && isObj(result.design) ? result : { design: result };
  const original = deepFreeze(clone(body.design));
  const design = body.design;
  if (!isObj(design)) return { ok: false, reason: "no_design", original };
  if (design.schemaVersion !== SUPPORTED_SCHEMA_VERSION) return { ok: false, reason: "unsupported_schema_version", original };
  const pages = list(design.pages);
  const start = isObj(pages[0]) ? pages[0] : null;
  if (!start) return { ok: false, reason: "no_page", original };

  const info = isObj(page) ? page : isObj(body.page) ? body.page : {};
  const header = isObj(design.header) ? design.header : {};
  const ctx = { businessName: text(info.name, 120), showBusinessName: header.showBusinessName !== false };

  const report = { sections: [], design: [], pagesNotShown: Math.max(0, pages.length - 1) };
  const blocks = [];
  const seenIds = new Set();
  list(start.sections).forEach((raw, i) => {
    const section = isObj(raw) ? raw : {};
    let block;
    let entry;
    const type = typeof section.type === "string" ? section.type : "unknown";
    if (!isObj(raw)) {
      block = placeholder(section, i, "malformed");
      entry = { index: i, type: "unknown", status: "placeholder", reason: "malformed" };
    } else if (CONVERT[type]) {
      const data = isObj(section.data) ? section.data : {};
      const c = CONVERT[type](data, section, ctx);
      const dropped = c.dropped.concat(styleNotShown(section), filled(section.anchor) ? ["anchor"] : []);
      if (!isObj(section.data) && section.data !== undefined) dropped.push("data (malformed)");
      block = { id: blockId(section, i), type: TARGET_TYPE[type], variant: c.variant, visible: section.hidden !== true, content: c.content };
      entry = { index: i, type, status: dropped.length || c.notes.length ? "partial" : "converted", shownAs: TARGET_TYPE[type], notShown: dropped, notes: c.notes };
    } else if (LIVE_TYPES.indexOf(type) !== -1) {
      block = placeholder(section, i, "live_data");
      entry = { index: i, type, status: "placeholder", reason: "live_data" };
    } else if (Object.prototype.hasOwnProperty.call(SECTION_LABELS, type)) {
      block = placeholder(section, i, "no_equivalent");
      entry = { index: i, type, status: "placeholder", reason: "no_equivalent" };
    } else {
      block = placeholder(section, i, "unknown_type");
      entry = { index: i, type: "unknown", status: "placeholder", reason: "unknown_type" };
    }
    if (seenIds.has(block.id)) block.id = block.id + "-" + i; // ids must be unique in the editor
    seenIds.add(block.id);
    block.order = blocks.length;
    if (section.hidden === true) entry.hidden = true;
    blocks.push(block);
    report.sections.push(entry);
  });

  const theme = isObj(design.theme) ? design.theme : {};
  if (filled(theme.palette) || filled(theme.fontPair) || filled(theme.radius)) report.design.push("theme");
  const settings = isObj(design.settings) ? design.settings : {};
  if (filled(settings.seo)) report.design.push("settings.seo");
  if (filled(header.logo)) report.design.push("header.logo");
  if (filled(header.nav)) report.design.push("header.nav");
  if (isObj(design.footer) && filled(design.footer)) report.design.push("footer");

  return { ok: true, blocks, report, original, language: settings.language === "en" ? "en" : settings.language === "de" ? "de" : null };
}

export function summarize(report) {
  const s = { converted: 0, partial: 0, placeholder: 0 };
  (report && report.sections ? report.sections : []).forEach((e) => {
    s[e.status] = (s[e.status] || 0) + 1;
  });
  return s;
}
