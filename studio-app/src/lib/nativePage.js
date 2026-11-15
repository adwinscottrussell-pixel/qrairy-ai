// E4B: native Studio V3 pages — the document a new page starts with (a template or blank), and the neutral
// content of a block added to a native page. Pure: no network, no storage.
//
// A native document has no preservedV1 / convertedFrom and no placeholder blocks (backend lpV3/coreV2.js);
// it only uses the native QRAIVY block types (lib/blockTypes.js) and the approved starter photos in data/qraivyTemplates.json.
import TEMPLATES from "../data/qraivyTemplates.json";
import { SCHEMA_VERSION_2 } from "./emergentDoc";
import { NATIVE_BLOCK_TYPES } from "./blockTypes";

export { NATIVE_BLOCK_TYPES }; // E6.2: defined once in lib/blockTypes.js
export const TEMPLATE_IDS = Object.freeze(TEMPLATES.templates.map((t) => t.id));
export const NAME_MAX = 80;

const clone = (v) => JSON.parse(JSON.stringify(v));
// "{name}" (a whole value) becomes the page name (a plain string: the same in both languages); "{cloud}" in an image
// address becomes the connected environment's image cloud. Without a valid cloud an image is left out (""), never guessed.
const CLOUD = /^[A-Za-z0-9_-]{1,60}$/;
function withTokens(v, name, cloud) {
  if (v === "{name}") return name;
  if (typeof v === "string" && v.includes("{cloud}")) return CLOUD.test(cloud || "") ? v.split("{cloud}").join(cloud) : "";
  if (Array.isArray(v)) return v.map((x) => [x, withTokens(x, name, cloud)]).filter(([x, y]) => !(typeof x === "string" && x.includes("{cloud}") && y === "")).map(([, y]) => y);
  if (v && typeof v === "object") return Object.keys(v).reduce((o, k) => ((o[k] = withTokens(v[k], name, cloud)), o), {});
  return v;
}
function blockId(type) {
  const rnd = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  return "n-" + type + "-" + rnd;
}

export function templates() {
  return TEMPLATES.templates.map((t) => ({ id: t.id, label: t.label, description: t.description, kind: t.kind, blockTypes: t.blocks.map((b) => b.type) }));
}

export function cleanName(name) {
  return String(name || "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
}

// the v2 document a new page starts with -> { design, kind } | null (unknown template or empty name)
export function buildNativeDocument(templateId, { name, language, cloudName }) {
  const t = TEMPLATES.templates.find((x) => x.id === templateId);
  const n = cleanName(name);
  if (!t || !n || [...n].length > NAME_MAX || (language !== "de" && language !== "en")) return null;
  const blocks = t.blocks.map((b) => ({ id: blockId(b.type), type: b.type, variant: b.variant, visible: true, content: withTokens(clone(b.content), n, cloudName) }));
  return { design: { schemaVersion: SCHEMA_VERSION_2, editor: "emergent", blocks, settings: { language } }, kind: t.kind };
}

// a block added to a native page: neutral content only (never Emergent's demo defaults)
export function newNativeBlock(type, { name } = {}) {
  const d = TEMPLATES.blockDefaults[type];
  if (!d || !NATIVE_BLOCK_TYPES.includes(type)) return null;
  return { id: blockId(type), type, variant: d.variant, visible: true, content: withTokens(clone(d.content), cleanName(name) || "", null) };
}

// ── example content (E4B review): what a page still holds from a template and must be reviewed before publishing ──
// Starter photos are AI-generated (labelled "AI · KI-generiert" wherever shown); template opening hours are example times.
export const AI_PHOTO_FOLDER = "/qraivy-deal-starters/";
export const AI_LABEL = "AI · KI-generiert";
export const isAiStarterPhoto = (url) => typeof url === "string" && url.includes(AI_PHOTO_FOLDER);
const EXAMPLE_HOURS = TEMPLATES.templates.flatMap((t) => t.blocks.filter((b) => b.type === "hours").map((b) => b.content));
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const imagesOf = (v, out = []) => {
  if (typeof v === "string") { if (isAiStarterPhoto(v)) out.push(v); }
  else if (Array.isArray(v)) v.forEach((x) => imagesOf(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => imagesOf(x, out));
  return out;
};
// exampleContent(blocks) -> [{ kind: "example_hours" | "ai_photo", blockId, count }]
//   example_hours: an hours block whose rows or note are still exactly a template's example
//   ai_photo:      AI-generated starter photos still on the page (count per block)
export function exampleContent(blocks) {
  const out = [];
  for (const b of blocks || []) {
    if (!b || !b.content) continue;
    if (b.type === "hours" && EXAMPLE_HOURS.some((e) => (Array.isArray(b.content.rows) && b.content.rows.length && sameJson(b.content.rows, e.rows)) || (b.content.note && sameJson(b.content.note, e.note)))) {
      out.push({ kind: "example_hours", blockId: b.id, count: 1 });
    }
    const photos = imagesOf(b.content);
    if (photos.length) out.push({ kind: "ai_photo", blockId: b.id, count: photos.length });
  }
  return out;
}
