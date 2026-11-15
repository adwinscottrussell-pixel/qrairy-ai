// E6.2: links on a QRAIVY page follow exactly the server's rule (backend/src/lpV3/coreV2.js, link()).
import { safeLink, qraivyLinkProps } from "./links";

const V2 = require("../../../backend/src/lpV3/coreV2");
const serverAccepts = (url) =>
  V2.validateDesignV2({ schemaVersion: 2, editor: "emergent", blocks: [{ id: "l1", type: "linksList", variant: "rows", content: { links: [{ title: "x", url }] } }] }).ok;

const GOOD = [
  "https://example.com", "https://www.bäckerei-sonne.de/öffnungszeiten?x=1#a", "https://maps.app.goo.gl/AbC123",
  "tel:+49731123456", "tel:0731123456", "mailto:hallo@example.de", "MAILTO:Info@Example.COM",
];
const BAD = [
  "", "http://example.com", "javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,<b>x</b>", "www.example.com",
  "example.com", "//example.com", "https://user:pw@example.com", "https://user@example.com", "ftp://example.com",
  "tel:+49 731 123456", "tel:12", "mailto:no-at-sign", "mailto:a@b.de?subject=x", "vbscript:x", "https://", "https://" + "a".repeat(2050) + ".de",
];

test("valid links are kept exactly as given; everything else is not a link", () => {
  for (const u of GOOD) expect([u, safeLink(u)]).toEqual([u, u]);
  for (const u of BAD) expect([u, safeLink(u)]).toEqual([u, ""]);
  for (const v of [null, undefined, 42, {}, ["https://example.com"]]) expect(safeLink(v)).toBe("");
});

test("the Studio's rule is the server's rule, link for link", () => {
  for (const u of [...GOOD, ...BAD.filter(Boolean)]) expect([u, safeLink(u) !== ""]).toEqual([u, serverAccepts(u)]);
});

test("link props: a valid link opens in a new tab without access to the Studio; a missing one does nothing", () => {
  expect(qraivyLinkProps("https://example.com")).toEqual({ href: "https://example.com", target: "_blank", rel: "noopener noreferrer" });
  expect(qraivyLinkProps("tel:+49731123456").href).toBe("tel:+49731123456");
  let said = 0;
  const p = qraivyLinkProps("javascript:alert(1)", () => said++);
  expect(p.href).toBe("#");
  expect(p.target).toBeUndefined();
  expect(p["aria-disabled"]).toBe("true");
  const e = { defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
  p.onClick(e);
  expect(e.defaultPrevented).toBe(true);
  expect(said).toBe(1);
});
