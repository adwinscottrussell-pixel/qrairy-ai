// LOGIN-04a: "Choose your page name" -> the existing Studio onboarding (studio-onboarding.html).
//
// No request, no DOM, no Clerk: pure rules, unit-tested against the onboarding's own code.
//
// The onboarding keeps a signed-in user's progress in this tab's sessionStorage under
// "qraivy.onboarding.v1:" + an FNV-1a hash of the Clerk user id (onboarding-shell.js storeKey), as
// { v: 2, step, choice, answers } (STEPS = start, business, design, sections, review). The page name is the
// onboarding's business name (answers.name). A hand-off record therefore opens the onboarding at
// "Choose your design" (step 2) with choice "scratch" and that name. Its restore() accepts exactly that.
// Instagram / website import (Step 1 options) are untouched: Back from the template step still leads there.
//
// The page address is NOT chosen here: POST /studio/drafts creates it on the server when the draft is saved,
// as the name converted (draftPolicy.js slugBase) plus "-" and 6 random characters. The preview only shows
// that shape. Name rules = onboarding-model.js cleanName + required + at most 80 characters (the draft API's
// NAME_MAX).

import { isJourneyHost } from "./journey";

export const STORE_PREFIX = "qraivy.onboarding.v1:";
export const STORE_VERSION = 2;
export const DESIGN_STEP = 2; // onboarding-shell.js STEPS.indexOf("design")
export const NAME_MAX = 80;
export const ADDRESS_PREFIX = "qraivy.com/lp/";
export const SUFFIX_PLACEHOLDER = "••••••"; // the 6 random characters the server adds

// onboarding-model.js CONTROL / cleanName
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff]/g;
export function cleanName(v) {
  return (typeof v === "string" ? v : "").replace(/[\r\n\t]/g, " ").replace(CONTROL, " ").replace(/\s+/g, " ").trim();
}
const chars = (s) => Array.from(s).length;

// -> null | "name_required" | "name_too_long"
export function nameError(raw) {
  const n = cleanName(raw);
  if (!n) return "name_required";
  if (chars(n) > NAME_MAX) return "name_too_long";
  return null;
}

// draftPolicy.js slugBase: "Anna's Café" -> "annas-cafe" (empty -> "seite" / "page")
const TRANSLIT = { ä: "ae", ö: "oe", ü: "ue", ß: "ss", æ: "ae", ø: "oe", œ: "oe", å: "a" };
export function slugBase(name, language) {
  const s = String(name || "")
    .toLowerCase()
    .replace(/[äöüßæøœå]/g, (c) => TRANSLIT[c])
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");
  return s || (language === "en" ? "page" : "seite");
}

// The address preview: { base, suffix } or null while the name is empty
export function addressPreview(raw, language) {
  const n = cleanName(raw);
  if (!n) return null;
  return { prefix: ADDRESS_PREFIX, base: slugBase(n, language), suffix: SUFFIX_PLACEHOLDER };
}

// onboarding-shell.js storeKey (FNV-1a 32 bit of the Clerk user id, never the id itself)
function hex(n) {
  let s = "";
  for (let i = 7; i >= 0; i--) s += "0123456789abcdef".charAt((n >>> (i * 4)) & 15);
  return s;
}
export function storeKey(userId) {
  if (typeof userId !== "string" || !userId) return null;
  let h = 0x811c9dc5;
  for (let i = 0; i < userId.length; i++) {
    h ^= userId.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return STORE_PREFIX + hex(h >>> 0);
}

// The record that opens the onboarding at "Choose your design" with this name (answers in onboarding-model.js
// sanitize() shape: no template, palette, description, links or section choice yet).
export function handoffRecord(raw) {
  return {
    v: STORE_VERSION,
    step: DESIGN_STEP,
    choice: "scratch",
    answers: { template: null, palette: null, name: cleanName(raw), description: "", links: [], sections: null, social: "auto" },
  };
}

// What is already kept for this user in this tab, summarised (never changed here):
//   null                                   nothing kept (or unreadable / empty progress): safe to write
//   { name, step, template, draftSaved, draftSlug, sameAsHandoff }
// sameAsHandoff: the kept record is exactly the hand-off this screen would write (e.g. "Continue" pressed twice).
export function keptProgress(json, raw) {
  let s = null;
  try {
    s = JSON.parse(json || "null");
  } catch (e) {
    s = null;
  }
  if (!s || typeof s !== "object") return null;
  const a = s.answers && typeof s.answers === "object" ? s.answers : {};
  const name = cleanName(a.name);
  const template = typeof a.template === "string" && a.template ? a.template : null;
  const d = s.draft && typeof s.draft === "object" ? s.draft : null;
  const draftSaved = !!(d && d.status === "saved" && typeof d.slug === "string");
  const draftPending = !!(d && d.status === "pending");
  const hasLinks = Array.isArray(a.links) && a.links.some((r) => r && typeof r.url === "string" && r.url.trim());
  const hasDescription = typeof a.description === "string" && a.description.trim() !== "";
  const hasSections = Array.isArray(a.sections);
  if (!name && !template && !d && !hasLinks && !hasDescription && !hasSections) return null;
  const mine = handoffRecord(raw);
  const sameAsHandoff =
    !d && !template && !hasLinks && !hasDescription && !hasSections && s.v === STORE_VERSION && s.step === DESIGN_STEP && s.choice === "scratch" && name === mine.answers.name;
  return {
    name,
    step: typeof s.step === "number" ? s.step : 0,
    template,
    draftSaved,
    draftPending,
    draftSlug: draftSaved ? d.slug : null,
    sameAsHandoff,
  };
}

// Where "Continue" leads after the hand-off is written, on hosts that serve the next step on this origin (same tab
// storage, same Clerk session). J-1: on the unified journey staging host, Studio V3's existing "New page" panel,
// which reads the name from this hand-off record and the language from the address. A temporary, flagged
// connection: J-2 (the approved Emergent steps 3-5 at /studio/new) replaces only this target. Every other host:
// none (the screen shows its saved state, as before).
export function onboardingUrlFor(hostname, language) {
  if (!isJourneyHost(hostname)) return null;
  return "/studio?new=1&lang=" + (language === "en" ? "en" : "de");
}
