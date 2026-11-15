import { imageSpecs, dimensionsText, aiPrompt, chatGptUrl, checkFile, smallerThan, UPLOAD_MAX_BYTES } from "./imageGuide";

test("hero sizes follow the layout (and change with it)", () => {
  expect(imageSpecs("hero", "spotlight")).toEqual([{ w: 1200, h: 1600, ratio: "3:4", crop: "spotlight" }]);
  expect(imageSpecs("hero", "poster")[0]).toMatchObject({ w: 1200, h: 1500, ratio: "4:5" });
  expect(imageSpecs("hero", "split")[0]).toMatchObject({ w: 1200, h: 1200, ratio: "1:1" });
});

test("gallery sizes per layout; mosaic has a wide first image and square others", () => {
  expect(imageSpecs("gallery", "grid")[0]).toMatchObject({ ratio: "1:1" });
  expect(imageSpecs("gallery", "carousel")[0]).toMatchObject({ ratio: "4:5" });
  expect(imageSpecs("gallery", "mosaic").map((s) => [s.which, s.ratio])).toEqual([["first", "2:1"], ["others", "1:1"]]);
});

test("no guide for blocks without images; an unknown layout falls back to the first", () => {
  expect(imageSpecs("contact", "classic")).toEqual([]);
  expect(imageSpecs("hero", "nope")[0].ratio).toBe("3:4");
});

test("E6.3 Links grid: the size follows the layout (Image cards 3:4, Compact 16:10)", () => {
  expect(imageSpecs("linksGrid", "large")).toEqual([{ w: 900, h: 1200, ratio: "3:4", crop: "linkCard" }]);
  expect(imageSpecs("linksGrid", "compact")).toEqual([{ w: 960, h: 600, ratio: "16:10", crop: "linkCard" }]);
  expect(dimensionsText(imageSpecs("linksGrid", "compact")[0])).toBe("960 × 600 px (16:10)");
  expect(aiPrompt("linksGrid", imageSpecs("linksGrid", "large")[0], { name: "Café", lang: "de" })).toMatch(/Linkkarte.*900 × 1200 Pixel/);
});

test("every recommended size fits what the server shows (<= 1600 px longest side)", () => {
  for (const [type, variants] of [["hero", ["spotlight", "poster", "split"]], ["gallery", ["grid", "carousel", "mosaic"]], ["linksList", ["rows", "compact"]], ["linksGrid", ["large", "compact"]]]) {
    for (const v of variants) for (const s of imageSpecs(type, v)) expect(Math.max(s.w, s.h)).toBeLessThanOrEqual(1600);
  }
});

test("copy texts: dimensions, AI prompt (language, name, size, no text / logos / real people), ChatGPT link", () => {
  const s = imageSpecs("hero", "poster")[0];
  expect(dimensionsText(s)).toBe("1200 × 1500 px (4:5)");
  const de = aiPrompt("hero", s, { name: "Bäckerei Sonne", lang: "de" });
  expect(de).toMatch(/Bäckerei Sonne/);
  expect(de).toMatch(/1200 × 1500 Pixel/);
  expect(de).toMatch(/keine Schrift, keine Logos/);
  const en = aiPrompt("gallery", imageSpecs("gallery", "grid")[0], { name: "", lang: "en" });
  expect(en).toMatch(/^Create an atmosphere or detail photo\. Size 1200 × 1200 pixels/);
  expect(en).toMatch(/no recognisable real people/);
  expect(chatGptUrl("a b&c")).toBe("https://chatgpt.com/?q=a%20b%26c");
});

test("files are checked before uploading: type and size", () => {
  const f = (type, size) => ({ type, size });
  expect(checkFile(f("image/jpeg", 1000))).toBeNull();
  expect(checkFile(f("image/jpg", 1000))).toBeNull();
  expect(checkFile(f("image/png", 1000))).toBeNull();
  expect(checkFile(f("image/webp", UPLOAD_MAX_BYTES))).toBeNull();
  expect(checkFile(f("image/gif", 1000))).toBe("unsupported_type");
  expect(checkFile(f("image/svg+xml", 1000))).toBe("unsupported_type");
  expect(checkFile(f("application/pdf", 1000))).toBe("unsupported_type");
  expect(checkFile(f("image/jpeg", UPLOAD_MAX_BYTES + 1))).toBe("file_too_large");
  expect(checkFile(f("image/jpeg", 0))).toBe("file_too_large");
  expect(checkFile(null)).toBe("no_file");
});

test("small-image hint only when the original is clearly smaller than recommended", () => {
  const s = imageSpecs("hero", "split")[0];
  expect(smallerThan(s, { width: 600, height: 600 })).toBe(true);
  expect(smallerThan(s, { width: 1000, height: 1000 })).toBe(false);
  expect(smallerThan(s, null)).toBe(false);
});
