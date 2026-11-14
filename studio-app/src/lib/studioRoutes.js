// E5.2: the Studio's addresses. A draft is named in the URL by its slug only (never its content); the server checks
// sign-in and ownership on every load, exactly as before.
//   /                              the NOVA demo, always
//   /studio                        the signed-in page list (and the demo editor)
//   /studio/pages/:slug            a draft in the editor
//   /studio/pages/:slug/preview    the same draft, full-page preview
//   /studio?page=:slug             older links: redirected to /studio/pages/:slug
import { isValidSlug } from "./studioApi";

export const STUDIO = "/studio";
export const editorPath = (slug) => STUDIO + "/pages/" + slug;
export const previewPath = (slug) => editorPath(slug) + "/preview";

// /studio?page=<slug> -> the new address (null: nothing to redirect)
export function legacyRedirect(search) {
  const slug = new URLSearchParams(search || "").get("page");
  return isValidSlug(slug) ? editorPath(slug) : null;
}

// Leaving the open draft's editor for this address keeps its unsaved edits in memory: the page list, or the same
// draft's editor / preview. Anything else (another draft, the demo at /, outside the Studio) would replace them.
export function keepsDraft(pathname, openSlug) {
  const p = String(pathname || "").replace(/\/+$/, "") || "/";
  if (p === STUDIO) return true;
  if (!openSlug) return false;
  return p === editorPath(openSlug) || p === previewPath(openSlug);
}

export { isValidSlug };
