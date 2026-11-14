// E4: the Studio's block list <-> the saved document (design schema version 2).
//
// Saved: { schemaVersion: 2, editor: "emergent", blocks: [{ id, type, variant, visible, content }], settings: { language } }
// The server adds and keeps preservedV1 (the complete original v1 design) and convertedFrom; the Studio
// never edits them (backend lpV3/coreV2.js, studioPagesController.js).
//
// Pure: no network, no storage.

export const SCHEMA_VERSION_2 = 2;
// the block types a QRAIVY page may save (same list as the server's validator)
export const SAVE_BLOCK_TYPES = Object.freeze(["hero", "gallery", "hours", "contact", "linksList", "qraivyPlaceholder"]);

const clone = (v) => JSON.parse(JSON.stringify(v));
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

// the document to send for Save Draft
export function toV2Document(blocks, settings = {}) {
  return {
    schemaVersion: SCHEMA_VERSION_2,
    editor: "emergent",
    blocks: (blocks || []).map((b) => ({ id: b.id, type: b.type, variant: b.variant, visible: b.visible !== false, content: clone(b.content || {}) })),
    settings: settings.language === "en" || settings.language === "de" ? { language: settings.language } : {},
  };
}

// blocks the server would refuse (checked on the server again; this only gives a clear message first)
export function unsupportedBlocks(blocks) {
  return (blocks || []).filter((b) => !SAVE_BLOCK_TYPES.includes(b.type));
}

// a stored v2 document -> { ok, blocks, report, original, language } (the shape adaptDesign returns)
export function fromV2Document(design) {
  if (!isObj(design) || design.schemaVersion !== SCHEMA_VERSION_2 || !Array.isArray(design.blocks)) return { ok: false, reason: "not_v2" };
  const blocks = design.blocks
    .filter((b) => isObj(b) && SAVE_BLOCK_TYPES.includes(b.type))
    .map((b, i) => ({ id: b.id, type: b.type, variant: b.variant, visible: b.visible !== false, content: clone(b.content || {}), order: i }));
  const report = {
    sections: blocks.map((b, i) =>
      b.type === "qraivyPlaceholder"
        ? { index: i, type: b.content.sourceType || "unknown", status: "placeholder", reason: b.content.reason || "no_equivalent" }
        : { index: i, type: b.type, status: "converted", shownAs: b.type, notShown: [], notes: [] }
    ),
    design: [],
    pagesNotShown: 0,
    savedInNewFormat: true,
  };
  const language = design.settings && (design.settings.language === "en" || design.settings.language === "de") ? design.settings.language : null;
  return { ok: true, blocks, report, original: design.preservedV1 || null, language };
}

// a stable comparison key for "unsaved changes" (order and key order independent of editing history)
export function blocksKey(blocks) {
  const norm = (v) => {
    if (Array.isArray(v)) return v.map(norm);
    if (isObj(v)) return Object.keys(v).sort().reduce((o, k) => ((o[k] = norm(v[k])), o), {});
    return v;
  };
  return JSON.stringify((blocks || []).map((b) => norm({ id: b.id, type: b.type, variant: b.variant, visible: b.visible !== false, content: b.content || {} })));
}
