import { act } from "react";
import { createRoot } from "react-dom/client";
import { PageProvider } from "../../context/PageContext";
import { ContactBlock, hasContactValue } from "./EngagementBlocks";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const block = (content) => ({
  id: "c1", type: "contact", variant: "card", visible: true,
  content: Object.assign({ title: { en: "Contact", de: "Kontakt" }, email: "", phone: "", address: "", note: { en: "Add your phone number, email address and address.", de: "Tragen Sie Telefon, E-Mail-Adresse und Anschrift ein." } }, content),
});
function render(content) {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(<PageProvider><ContactBlock block={block(content)} index={1} /></PageProvider>));
  return { el, done: () => act(() => root.unmount()) };
}
const card = (el) => el.querySelector("section > div.rounded-2xl");

test("a value counts only with real text", () => {
  expect(hasContactValue("a@b.de")).toBe(true);
  for (const v of ["", "   ", "\n\t", null, undefined, 0, {}]) expect(hasContactValue(v)).toBe(false);
});

test("empty contact: no bordered card; heading and note stay", () => {
  for (const content of [{}, { email: "  ", phone: "\t", address: " " }]) {
    const r = render(content);
    expect(card(r.el)).toBeNull();
    expect(r.el.querySelectorAll('[data-testid^="contact-row-"]')).toHaveLength(0);
    expect(r.el.textContent).toMatch(/Contact|Kontakt/);
    expect(r.el.textContent).toMatch(/Add your phone number|Tragen Sie Telefon/);
    r.done();
  }
});

test("partly filled: the card shows only the filled details", () => {
  const r = render({ phone: "+49 731 123456" });
  expect(card(r.el)).not.toBeNull();
  expect([...r.el.querySelectorAll('[data-testid^="contact-row-"]')].map((e) => e.dataset.testid)).toEqual(["contact-row-phone"]);
  expect(r.el.textContent).toContain("+49 731 123456");
  r.done();
});

test("fully filled: email, phone and address in the card, in order", () => {
  const r = render({ email: "hallo@baeckerei.de", phone: "+49 731 123456", address: { en: "Main St 1, Ulm", de: "Hauptstr. 1, Ulm" } });
  expect(card(r.el).className).toBe("rounded-2xl border border-line bg-qr-surface p-2 flex flex-col");
  expect([...r.el.querySelectorAll('[data-testid^="contact-row-"]')].map((e) => e.dataset.testid)).toEqual(["contact-row-email", "contact-row-phone", "contact-row-address"]);
  expect(r.el.textContent).toContain("hallo@baeckerei.de");
  expect(r.el.textContent).toMatch(/Main St 1, Ulm|Hauptstr\. 1, Ulm/);
  r.done();
});
