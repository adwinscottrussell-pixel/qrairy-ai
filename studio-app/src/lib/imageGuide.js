// E5: the compact Image Guide — recommended sizes per block layout, read from the layouts' own frames
// (components/blocks/HeroBlock.jsx, GalleryBlock.jsx), plus copyable texts. Pure: no network, no storage.
//
//   hero  spotlight  full-height picture, frame min(88svh, 760px) x up to 560px  -> 3:4
//         poster     rounded frame aspect-[4/5]                                   -> 4:5
//         split      rounded frame aspect-square                                  -> 1:1
//   gallery grid     square cells                                                 -> 1:1
//           carousel 240-280px wide cards, aspect-[4/5]                           -> 4:5
//           mosaic   first picture full width aspect-[2/1], then square cells     -> 2:1, then 1:1
//   linksList rows / compact  a 48 px square picture beside each link (E6.2)    -> 1:1 (400 px: sharp on any screen)
//   linksGrid large    two-column cards aspect-[3/4], up to ~250 px wide (E6.3)   -> 3:4 (900 x 1200)
//             compact  two-column cards aspect-[16/10]                           -> 16:10 (960 x 600)
//             (an odd last card on a QRAIVY page spans both columns and crops the centre; same picture)
// Sizes are 2x the largest shown width, within what the server keeps (longest side 3000 px stored, 1600 px shown).

export const UPLOAD_TYPES = Object.freeze(["image/jpeg", "image/png", "image/webp"]);
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024; // the server's limit (services/studioImageUploadService.js)
export const FORMATS_LABEL = "JPEG, PNG, WebP";

const SPEC = {
  hero: {
    spotlight: [{ w: 1200, h: 1600, ratio: "3:4", crop: "spotlight" }],
    poster: [{ w: 1200, h: 1500, ratio: "4:5", crop: "framed" }],
    split: [{ w: 1200, h: 1200, ratio: "1:1", crop: "framed" }],
  },
  gallery: {
    grid: [{ w: 1200, h: 1200, ratio: "1:1", crop: "cells" }],
    carousel: [{ w: 1200, h: 1500, ratio: "4:5", crop: "cells" }],
    mosaic: [{ w: 1600, h: 800, ratio: "2:1", crop: "mosaicFirst", which: "first" }, { w: 1200, h: 1200, ratio: "1:1", crop: "cells", which: "others" }],
  },
  linksList: {
    rows: [{ w: 400, h: 400, ratio: "1:1", crop: "thumb" }],
    compact: [{ w: 400, h: 400, ratio: "1:1", crop: "thumb" }],
  },
  linksGrid: {
    large: [{ w: 900, h: 1200, ratio: "3:4", crop: "linkCard" }],
    compact: [{ w: 960, h: 600, ratio: "16:10", crop: "linkCard" }],
  },
};

// imageSpecs(type, variant) -> [{ w, h, ratio, crop, which? }] (empty for anything without a guide)
export function imageSpecs(type, variant) {
  const t = SPEC[type];
  if (!t) return [];
  return (t[variant] || t[Object.keys(t)[0]]).map((s) => ({ ...s }));
}

export const dimensionsText = (s) => `${s.w} × ${s.h} px (${s.ratio})`;

const SUBJECT = {
  hero: { en: "a main photo that shows what the business offers, with calm space for text in the lower third", de: "ein Hauptfoto, das zeigt, was das Unternehmen anbietet, mit ruhiger Fläche für Text im unteren Drittel" },
  gallery: { en: "an atmosphere or detail photo", de: "ein Stimmungs- oder Detailfoto" },
  linksList: { en: "a simple square picture for a link, one clear subject on a calm background", de: "ein einfaches quadratisches Bild für einen Link, ein klares Motiv auf ruhigem Hintergrund" },
  linksGrid: { en: "a picture for a link card, the subject centred and the lower third calm for the card title", de: "ein Bild für eine Linkkarte, Motiv mittig und unteres Drittel ruhig für den Kartentitel" },
};
// aiPrompt(type, spec, { name, lang }) -> a prompt the owner can copy into an image AI
export function aiPrompt(type, spec, { name, lang }) {
  const de = lang === "de";
  const subject = (SUBJECT[type] || SUBJECT.gallery)[de ? "de" : "en"];
  const who = name ? (de ? ` für die Website von „${name}“` : ` for the website of "${name}"`) : "";
  return de
    ? `Erstelle ${subject}${who}. Format ${spec.w} × ${spec.h} Pixel (Seitenverhältnis ${spec.ratio}). Fotorealistisch, natürliches Licht, keine Schrift, keine Logos, keine Wasserzeichen, keine erkennbaren realen Personen.`
    : `Create ${subject}${who}. Size ${spec.w} × ${spec.h} pixels (aspect ratio ${spec.ratio}). Photorealistic, natural light, no text, no logos, no watermarks, no recognisable real people.`;
}
// a link that opens ChatGPT with the prompt filled in (the owner's choice; nothing is sent by the Studio)
export const chatGptUrl = (prompt) => "https://chatgpt.com/?q=" + encodeURIComponent(prompt);

// checkFile(file) -> null | "unsupported_type" | "file_too_large" | "no_file" — before anything is uploaded
export function checkFile(file) {
  if (!file) return "no_file";
  const type = String(file.type || "").toLowerCase();
  if (!UPLOAD_TYPES.includes(type === "image/jpg" ? "image/jpeg" : type)) return "unsupported_type";
  if (!(file.size > 0) || file.size > UPLOAD_MAX_BYTES) return "file_too_large";
  return null;
}

// smallerThan(spec, master) -> true when the stored original is clearly smaller than recommended (a hint, never a block)
export function smallerThan(spec, master) {
  if (!spec || !master || !master.width || !master.height) return false;
  return master.width < spec.w * 0.75 || master.height < spec.h * 0.75;
}
