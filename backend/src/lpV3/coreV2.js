/**
 * lpV3/coreV2.js — Landing Page Studio V3, design schema version 2 (E4):
 * the Emergent React Studio's own block document, stored in PageDesign.draft.
 *
 *   { schemaVersion: 2, editor: 'emergent',
 *     blocks: [{ id, type, variant, visible, content }],
 *     settings: { language },
 *     preservedV1: <the complete v1 design the page came from>,                        (converted pages only)
 *     convertedFrom: { schemaVersion: 1, source: 'draft' | 'legacy_import', revision } } (converted pages only)
 *
 * Two kinds, never mixed (E4B):
 *   converted  a page that came from a v1 draft or a legacy page: preservedV1 AND convertedFrom (E4A)
 *   native     a page created in the React Studio (POST /studio/drafts): neither of the two, and no
 *              placeholder blocks (a placeholder must point at a section of the original)
 *
 * validateDesignV2(input, opts) -> { ok, design, errors }
 *   Strict: an unknown key, block type, variant, content field or value is an
 *   error (never dropped silently). Only the block types the React Studio shows
 *   for a QRAIVY page are allowed; Emergent's demo blocks (wallet, loyalty,
 *   deals, booking, concierge, newsletter, music, ...) are refused.
 *   Images follow the v1 rule exactly (Cloudinary, the account's cloud, the
 *   image ownership scope); links are https / tel / mailto only; the hero's
 *   social icons (generic platform links) must stay off.
 *   preservedV1 must be a valid v1 design (core.js validateDesign); it is
 *   returned exactly as given (never normalised), so the original stays intact.
 *   A placeholder block must name a section of preservedV1 (sourceSectionId)
 *   with the same type.
 *
 * Who decides preservedV1 and convertedFrom is the controller (the stored
 * draft), never the request: see studioPagesController.js.
 */
'use strict';
const V3 = require('./core');

const SCHEMA_VERSION = 2;
const LIMITS = Object.freeze({ designChars: 524288, blocks: 40, errors: 100 });
const LANGS = ['de', 'en'];
const ID = /^[A-Za-z0-9_-]{1,64}$/;
const CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/([A-Za-z0-9_-]+)\/image\/upload\/[A-Za-z0-9_,:.\/-]+\.(?:jpe?g|png|webp)$/;
const MAILTO = /^mailto:[^\s@"'<>\\?]{1,64}@[^\s@"'<>\\?]{1,190}\.[a-z]{2,24}$/i;
const TEL = /^tel:\+?[0-9]{3,20}$/;
const EMAIL = /^[^\s@"'<>\\]{1,64}@[^\s@"'<>\\]{1,190}\.[a-z]{2,24}$/i;
const PHONE = /^\+?[0-9 ()\/-]{3,30}$/;
const FONT_KEYS = ['fraunces', 'unbounded', 'syne', 'instrumentSerif', 'bricolage', 'sans'];
const PLACEHOLDER_REASONS = ['live_data', 'no_equivalent', 'unknown_type', 'malformed'];
const PLACEHOLDER_SOURCE_TYPES = ['dealsOffers', 'loyalty', 'products', 'text', 'socialMedia'];
const SOCIAL_KEYS = ['instagram', 'tiktok', 'youtube', 'spotify', 'soundcloud'];

// ── value checks: each returns the value to store, or records an error ──
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function Ctx(opts) { this.errors = []; this.opts = opts || {}; }
Ctx.prototype.err = function (path, code, extra) { if (this.errors.length < LIMITS.errors) this.errors.push(Object.assign({ path, code }, extra || {})); };

function str(ctx, path, v, max) {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') return ctx.err(path, 'not_text'), '';
  if (v.length > max) return ctx.err(path, 'too_long', { max }), '';
  return v;
}
// text: a plain string, or { en?, de? } strings (the Studio edits per language)
function text(ctx, path, v, max) {
  if (v === undefined || v === null || typeof v === 'string') return str(ctx, path, v, max);
  if (!isObj(v)) return ctx.err(path, 'not_text'), '';
  const out = {};
  for (const k of Object.keys(v)) {
    if (!LANGS.includes(k)) { ctx.err(path + '.' + k, 'unknown_field'); continue; }
    out[k] = str(ctx, path + '.' + k, v[k], max);
  }
  return out;
}
function int(ctx, path, v, min, max) {
  if (!Number.isInteger(v) || v < min || v > max) return ctx.err(path, 'out_of_range', { min, max }), min;
  return v;
}
function en(ctx, path, v, list, allowEmpty) {
  if (allowEmpty && (v === undefined || v === null || v === '')) return '';
  if (!list.includes(v)) return ctx.err(path, 'not_allowed'), list[0];
  return v;
}
function image(ctx, path, v) {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v !== 'string') return ctx.err(path, 'not_text'), '';
  const m = CLOUDINARY.exec(v);
  if (!m || v.length > 500) return ctx.err(path, 'invalid_image'), '';
  if (ctx.opts.cloudName && m[1] !== ctx.opts.cloudName) return ctx.err(path, 'invalid_image'), '';
  if (ctx.opts.images && !V3.imageAllowed(v, ctx.opts.images)) return ctx.err(path, 'image_not_allowed'), '';
  return v;
}
function link(ctx, path, v) {
  if (v === undefined || v === null || v === '') return '';
  if (typeof v !== 'string' || v.length > 2048) return ctx.err(path, 'invalid_link'), '';
  if (MAILTO.test(v) || TEL.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.protocol === 'https:' && u.hostname && !u.username && !u.password) return v;
  } catch (e) { /* invalid */ }
  return ctx.err(path, 'invalid_link'), '';
}
function list(ctx, path, v, max, each) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) return ctx.err(path, 'not_list'), [];
  if (v.length > max) ctx.err(path, 'too_many', { max });
  return v.slice(0, max).map((x, i) => each(path + '[' + i + ']', x));
}
// an object with exactly these fields (unknown ones are errors)
function fields(ctx, path, v, spec) {
  if (!isObj(v)) return ctx.err(path, 'not_object'), {};
  const out = {};
  for (const k of Object.keys(v)) if (!Object.prototype.hasOwnProperty.call(spec, k)) ctx.err(path + '.' + k, 'unknown_field');
  for (const k of Object.keys(spec)) if (v[k] !== undefined) out[k] = spec[k](path + '.' + k, v[k]);
  return out;
}

// ── the block types a QRAIVY page may hold, with their variants and content ──
function blockSpecs(ctx, preserved) {
  const T = (max) => (p, v) => text(ctx, p, v, max);
  // E6.3: one rule for every block that holds a list of links (Links list, Links grid), so the two can never drift
  const LINKS = (p, v) => list(ctx, p, v, 12, (q, l) => fields(ctx, q, l, { title: T(60), subtitle: T(120), image: (s, x) => image(ctx, s, x), url: (s, x) => link(ctx, s, x) }));
  return {
    hero: {
      variants: ['spotlight', 'poster', 'split'],
      content: {
        name: T(120), eyebrow: T(60), headline: T(160), bio: T(400), portrait: (p, v) => image(ctx, p, v),
        focusY: (p, v) => int(ctx, p, v, 0, 100), zoom: (p, v) => int(ctx, p, v, 100, 140), nameSize: (p, v) => int(ctx, p, v, 36, 76),
        fontKey: (p, v) => en(ctx, p, v, FONT_KEYS), align: (p, v) => en(ctx, p, v, ['left', 'center', 'right']),
        overlay: (p, v) => en(ctx, p, v, ['sunset', 'dim', 'none']), bgTone: (p, v) => en(ctx, p, v, ['default', 'surface', 'gradient']),
        ctaLabel: T(40), ctaTarget: (p, v) => en(ctx, p, v, ['hero', 'gallery', 'hours', 'contact', 'linksList'], true),
        // the hero's social icons link to generic platform pages (demo links): never on a QRAIVY page
        socials: (p, v) => {
          if (!isObj(v)) return ctx.err(p, 'not_object'), {};
          for (const k of Object.keys(v)) {
            if (!SOCIAL_KEYS.includes(k)) ctx.err(p + '.' + k, 'unknown_field');
            else if (v[k] !== false) ctx.err(p + '.' + k, 'not_allowed');
          }
          return {};
        },
        marquee: (p, v) => fields(ctx, p, v, { en: (q, x) => list(ctx, q, x, 6, (r, s) => str(ctx, r, s, 40)), de: (q, x) => list(ctx, q, x, 6, (r, s) => str(ctx, r, s, 40)) }),
      },
    },
    gallery: {
      variants: ['mosaic', 'grid', 'carousel'],
      content: { title: T(80), images: (p, v) => list(ctx, p, v, 24, (q, x) => { const u = image(ctx, q, x); if (!u) ctx.err(q, 'required'); return u; }) },
    },
    hours: {
      variants: ['classic'],
      content: {
        title: T(80), note: T(300),
        rows: (p, v) => list(ctx, p, v, 21, (q, r) => fields(ctx, q, r, {
          day: T(40),
          // free text ("08:00 — 18:00", "Geschlossen"); the open/closed badge only reads the HH:MM — HH:MM form
          time: T(40),
          // weekday numbers 0-6; the Studio's row editor keeps them as text ("1,2,3"), stored as numbers
          days: (s, x) => {
            if (typeof x === 'string') {
              if (!/^\s*(?:[0-6]\s*(?:,\s*[0-6]\s*)*)?$/.test(x)) return ctx.err(s, 'invalid_days'), [];
              x = x.split(',').map((d) => d.trim()).filter(Boolean).map(Number);
            }
            return list(ctx, s, x, 7, (t, d) => int(ctx, t, d, 0, 6));
          },
        })),
      },
    },
    contact: {
      variants: ['classic'],
      content: {
        title: T(80), address: T(300), note: T(300),
        email: (p, v) => { const s = str(ctx, p, v, 254); return s && !EMAIL.test(s) ? (ctx.err(p, 'invalid_email'), '') : s; },
        phone: (p, v) => { const s = str(ctx, p, v, 40); return s && !PHONE.test(s) ? (ctx.err(p, 'invalid_phone'), '') : s; },
      },
    },
    linksList: {
      variants: ['rows', 'compact'],
      content: { title: T(80), links: LINKS },
    },
    // E6.3: image link cards in two columns ('large' 3:4, 'compact' 16:10); the same link rules as the Links list
    linksGrid: {
      variants: ['large', 'compact'],
      content: { title: T(80), links: LINKS },
    },
    qraivyPlaceholder: {
      variants: ['notice'],
      content: {
        sourceType: (p, v) => en(ctx, p, v, PLACEHOLDER_SOURCE_TYPES),
        sourceSectionId: (p, v) => {
          if (typeof v !== 'string' || !preserved.sections[v]) return ctx.err(p, 'unknown_source_section'), '';
          return v;
        },
        reason: (p, v) => en(ctx, p, v, PLACEHOLDER_REASONS),
        label: (p, v) => text(ctx, p, v, 60),
      },
    },
  };
}

function sectionsOf(v1) {
  const out = {};
  const secs = v1 && Array.isArray(v1.pages) && v1.pages[0] && Array.isArray(v1.pages[0].sections) ? v1.pages[0].sections : [];
  for (const s of secs) if (s && typeof s.id === 'string') out[s.id] = s;
  return out;
}

function validateDesignV2(input, opts) {
  const ctx = new Ctx(opts);
  let size = 0;
  try { size = JSON.stringify(input).length; } catch (e) { return { ok: false, design: null, errors: [{ path: '', code: 'not_json' }] }; }
  if (size > LIMITS.designChars) return { ok: false, design: null, errors: [{ path: '', code: 'too_large', max: LIMITS.designChars }] };
  if (!isObj(input)) return { ok: false, design: null, errors: [{ path: '', code: 'not_object' }] };
  for (const k of Object.keys(input)) if (!['schemaVersion', 'editor', 'blocks', 'settings', 'preservedV1', 'convertedFrom'].includes(k)) ctx.err(k, 'unknown_field');
  if (input.schemaVersion !== SCHEMA_VERSION) ctx.err('schemaVersion', 'unsupported_schema_version', { expected: SCHEMA_VERSION });
  if (input.editor !== 'emergent') ctx.err('editor', 'not_allowed');

  // E4B: native (neither preservedV1 nor convertedFrom) or converted (both); anything in between is refused
  const hasOriginal = input.preservedV1 !== undefined, hasFrom = input.convertedFrom !== undefined;
  const native = !hasOriginal && !hasFrom;
  if (hasOriginal !== hasFrom) ctx.err(hasOriginal ? 'convertedFrom' : 'preservedV1', 'required');
  if (native && ctx.opts.requireConverted) ctx.err('preservedV1', 'required');
  if (!native && ctx.opts.requireNative) ctx.err(hasOriginal ? 'preservedV1' : 'convertedFrom', 'not_allowed');

  // the original (converted pages): a valid v1 design, kept exactly as given
  if (hasOriginal) {
    const v1 = V3.validateDesign(input.preservedV1, { cloudName: ctx.opts.cloudName });
    if (!v1.ok) ctx.err('preservedV1', 'invalid_v1_design', { errors: v1.errors.slice(0, 5) });
  }
  const preserved = { sections: hasOriginal ? sectionsOf(input.preservedV1) : {} };

  const cf = !hasFrom ? null : fields(ctx, 'convertedFrom', input.convertedFrom, {
    schemaVersion: (p, v) => (v === 1 ? 1 : (ctx.err(p, 'not_allowed'), 1)),
    source: (p, v) => en(ctx, p, v, ['draft', 'legacy_import']),
    revision: (p, v) => (v === null ? null : int(ctx, p, v, 1, 2147483646)),
  });
  const settings = fields(ctx, 'settings', input.settings === undefined ? {} : input.settings, { language: (p, v) => en(ctx, p, v, LANGS) });

  const specs = blockSpecs(ctx, preserved);
  const ids = new Set();
  const usedSources = new Set();
  const blocks = list(ctx, 'blocks', input.blocks, LIMITS.blocks, (p, b) => {
    if (!isObj(b)) return ctx.err(p, 'not_object'), null;
    for (const k of Object.keys(b)) if (!['id', 'type', 'variant', 'visible', 'content', 'order'].includes(k)) ctx.err(p + '.' + k, 'unknown_field');
    const spec = specs[b.type];
    if (!spec) return ctx.err(p + '.type', 'block_type_not_allowed', { type: typeof b.type === 'string' ? b.type.slice(0, 40) : null }), null;
    if (native && b.type === 'qraivyPlaceholder') return ctx.err(p + '.type', 'placeholder_needs_original'), null;
    if (typeof b.id !== 'string' || !ID.test(b.id)) ctx.err(p + '.id', 'invalid_id');
    else if (ids.has(b.id)) ctx.err(p + '.id', 'duplicate');
    ids.add(b.id);
    const out = {
      id: b.id,
      type: b.type,
      variant: en(ctx, p + '.variant', b.variant, spec.variants),
      visible: b.visible === undefined ? true : (typeof b.visible === 'boolean' ? b.visible : (ctx.err(p + '.visible', 'not_boolean'), true)),
      content: fields(ctx, p + '.content', b.content, spec.content),
    };
    if (b.type === 'qraivyPlaceholder') {
      const src = preserved.sections[out.content.sourceSectionId];
      if (src && src.type !== out.content.sourceType) ctx.err(p + '.content.sourceType', 'source_type_mismatch');
      if (out.content.sourceSectionId && usedSources.has(out.content.sourceSectionId)) ctx.err(p + '.content.sourceSectionId', 'duplicate');
      usedSources.add(out.content.sourceSectionId);
    }
    return out;
  }).filter(Boolean);

  if (ctx.errors.length) return { ok: false, design: null, errors: ctx.errors };
  return {
    ok: true,
    errors: [],
    design: native
      ? { schemaVersion: SCHEMA_VERSION, editor: 'emergent', blocks, settings }
      : { schemaVersion: SCHEMA_VERSION, editor: 'emergent', blocks, settings, preservedV1: input.preservedV1, convertedFrom: cf },
    native,
  };
}

// E6.2: read from blockSpecs itself (the rules that are actually enforced), never a second hand-kept list. The React
// Studio's list (studio-app/src/lib/blockTypes.js) must equal it: tests/studioDesignV2.test.js and the Studio's
// lib/blockTypes.test.js fail when they differ.
const SPEC_SHAPE = blockSpecs(new Ctx({}), { sections: {} });
const BLOCK_TYPES = Object.freeze(Object.keys(SPEC_SHAPE));
// describeBlocks() -> { type: { variants, fields } } — the allowed layouts and content field names per block type
// (read-only; for consistency tests, never used to validate)
function describeBlocks() {
  return BLOCK_TYPES.reduce((o, t) => ((o[t] = { variants: SPEC_SHAPE[t].variants.slice(), fields: Object.keys(SPEC_SHAPE[t].content) }), o), {});
}
module.exports = { SCHEMA_VERSION, LIMITS, BLOCK_TYPES, validateDesignV2, describeBlocks };
