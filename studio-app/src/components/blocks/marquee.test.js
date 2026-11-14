import { act } from "react";
import { createRoot } from "react-dom/client";
import { Marquee, marqueeItems } from "./shared";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
function html(items) {
  const el = document.createElement("div");
  const root = createRoot(el);
  act(() => root.render(<Marquee items={items} />));
  const out = el;
  return { el: out, done: () => act(() => root.unmount()) };
}

test("only non-empty text items are kept", () => {
  expect(marqueeItems(["A", "", "   ", "\t\n", null, undefined, 3, {}, " B "])).toEqual(["A", " B "]);
  expect(marqueeItems(undefined)).toEqual([]);
  expect(marqueeItems("text")).toEqual([]);
});

test("empty, whitespace-only or invalid items: nothing is drawn (no empty strip)", () => {
  for (const items of [[], ["", "  "], [null, 5], undefined, null]) {
    const r = html(items);
    expect(r.el.innerHTML).toBe("");
    r.done();
  }
});

test("populated items: the strip scrolls them as before (each item twice, blanks dropped)", () => {
  const r = html(["SONNENKREIS — OUT NOW", " ", "MELODIC HOUSE"]);
  const track = r.el.querySelector(".marquee-track");
  expect(track).not.toBeNull();
  expect(track.parentElement.className).toBe("overflow-hidden border-y border-line bg-qr-surface/70 backdrop-blur py-2.5");
  expect(track.children).toHaveLength(4);
  expect(track.textContent).toBe("✦SONNENKREIS — OUT NOW✦MELODIC HOUSE✦SONNENKREIS — OUT NOW✦MELODIC HOUSE");
  r.done();
});
