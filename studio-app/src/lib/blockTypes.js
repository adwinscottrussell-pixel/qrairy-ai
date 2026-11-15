// E6.2: the ONE list of block types a QRAIVY page may hold. Everything else derives from it:
//   NATIVE_BLOCK_TYPES  what Add Block offers on a native page (lib/nativePage.js)
//   SAVE_BLOCK_TYPES    what Save Draft sends and a reload keeps (lib/emergentDoc.js); the placeholder exists only on
//                       pages converted from the older builder
// The server keeps its own, authoritative list (backend/src/lpV3/coreV2.js, BLOCK_TYPES). Tests on both sides fail when
// the two differ (lib/blockTypes.test.js here, backend/tests/studioDesignV2.test.js there), so a block type can never be
// offered by the Studio but refused by the server, or accepted by the server but dropped on reload.
// Pure: no imports, so every module can use it without import cycles.

export const PLACEHOLDER_TYPE = "qraivyPlaceholder";
// E6.3: linksGrid (image link cards in two columns)
export const NATIVE_BLOCK_TYPES = Object.freeze(["hero", "gallery", "hours", "contact", "linksList", "linksGrid"]);
export const SAVE_BLOCK_TYPES = Object.freeze([...NATIVE_BLOCK_TYPES, PLACEHOLDER_TYPE]);
