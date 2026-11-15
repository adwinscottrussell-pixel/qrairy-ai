// E6.2: block links. The NOVA demo keeps its exact behaviour; a QRAIVY page opens the real, validated link.
import { act, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { PageProvider, usePage } from "../../context/PageContext";
import LinksListBlock from "./LinksListBlock";
import LinksGridBlock from "./LinksGridBlock";
import VideosBlock from "./VideosBlock";
import ShortsBlock from "./ShortsBlock";
import EventsBlock from "./EventsBlock";
import MusicBlock from "./MusicBlock";

jest.mock("sonner", () => ({ toast: { info: jest.fn(), success: jest.fn(), error: jest.fn() } }));
const { toast } = require("sonner");

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const LINKS = [
  { title: "Website", subtitle: "", image: "", url: "https://example.com/" },
  { title: "Anrufen", subtitle: "", image: "", url: "tel:+49731123456" },
  { title: "Ohne", subtitle: "", image: "", url: "" },
  { title: "Kaputt", subtitle: "", image: "", url: "javascript:alert(1)" },
];
const listBlock = { id: "n-linksList-1", type: "linksList", variant: "rows", visible: true, content: { title: "Links", links: LINKS } };

function AsQraivy({ children }) {
  const { openQraivyPage, source } = usePage();
  useEffect(() => {
    openQraivyPage({ page: { slug: "cafe-x1", name: "Café" }, adapted: { blocks: [], original: null, report: { sections: [] }, language: "de" }, meta: { native: true } });
  }, [openQraivyPage]);
  return source.mode === "qraivy" ? children : null;
}
function render(node, qraivy) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  const root = createRoot(el);
  act(() => root.render(<PageProvider>{qraivy ? <AsQraivy>{node}</AsQraivy> : node}</PageProvider>));
  return { el, done: () => { act(() => root.unmount()); el.remove(); } };
}
const click = (node) => {
  const e = new MouseEvent("click", { bubbles: true, cancelable: true });
  act(() => node.dispatchEvent(e));
  return e;
};
beforeEach(() => { toast.info.mockClear(); localStorage.clear(); });

test("NOVA demo: links keep the demo behaviour exactly (address shown, click stays, prototype notice)", () => {
  const r = render(<LinksListBlock block={listBlock} index={1} />, false);
  const a = r.el.querySelector('[data-testid="list-link-0"]');
  expect([a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]).toEqual(["https://example.com/", "_blank", "noreferrer"]);
  expect(r.el.querySelector('[data-testid="list-link-2"]').getAttribute("href")).toBe("#");
  expect(click(a).defaultPrevented).toBe(true);
  expect(toast.info).toHaveBeenCalledTimes(1); // "Prototype — no real action taken"
  r.done();
});

test("QRAIVY page: a valid link is a real link that opens in a new tab", () => {
  const r = render(<LinksListBlock block={listBlock} index={1} />, true);
  const a = r.el.querySelector('[data-testid="list-link-0"]');
  expect([a.getAttribute("href"), a.getAttribute("target"), a.getAttribute("rel")]).toEqual(["https://example.com/", "_blank", "noopener noreferrer"]);
  expect(click(a).defaultPrevented).toBe(false); // the browser follows it
  expect(r.el.querySelector('[data-testid="list-link-1"]').getAttribute("href")).toBe("tel:+49731123456");
  expect(toast.info).not.toHaveBeenCalled();
  r.done();
});

test("QRAIVY page: a missing or unsafe link never navigates; it says that no valid link is set", () => {
  const r = render(<LinksListBlock block={listBlock} index={1} />, true);
  for (const i of [2, 3]) {
    const a = r.el.querySelector(`[data-testid="list-link-${i}"]`);
    expect(a.getAttribute("href")).toBe("#");
    expect(a.getAttribute("aria-disabled")).toBe("true");
    expect(a.hasAttribute("target")).toBe(false);
    expect(click(a).defaultPrevented).toBe(true);
  }
  expect(r.el.innerHTML).not.toMatch(/javascript:/);
  expect(toast.info).toHaveBeenCalledTimes(2);
  r.done();
});

test("the other link blocks (not offered on QRAIVY pages yet) use the same rule", () => {
  const cases = [
    [<LinksGridBlock block={{ id: "g", type: "linksGrid", variant: "large", content: { title: "", links: LINKS } }} index={1} />, "grid-link-0", "grid-link-3"],
    [<VideosBlock block={{ id: "v", type: "videos", variant: "grid", content: { title: "", videos: LINKS.map((l) => ({ ...l, thumb: "" })) } }} index={1} />, "video-card-0", "video-card-3"],
    [<VideosBlock block={{ id: "v", type: "videos", variant: "list", content: { title: "", videos: LINKS.map((l) => ({ ...l, thumb: "" })) } }} index={1} />, "video-row-0", "video-row-3"],
    [<ShortsBlock block={{ id: "s", type: "shorts", variant: "swipe", content: { title: "", videos: LINKS.map((l) => ({ ...l, thumb: "" })) } }} index={1} />, "shorts-card-0", "shorts-card-3"],
  ];
  for (const [node, good, bad] of cases) {
    const q = render(node, true);
    expect(q.el.querySelector(`[data-testid="${good}"]`).getAttribute("rel")).toBe("noopener noreferrer");
    expect(q.el.querySelector(`[data-testid="${bad}"]`).getAttribute("href")).toBe("#");
    q.done();
    const d = render(node, false);
    expect(d.el.querySelector(`[data-testid="${good}"]`).getAttribute("rel")).toBe("noreferrer");
    d.done();
  }
});

test("button links (Events, Music): QRAIVY opens the validated link in a new tab; the demo keeps its notice", () => {
  const opened = [];
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { opened.push([this.getAttribute("href"), this.target, this.rel]); };
  try {
    const ev = { id: "e", type: "events", variant: "badges", content: { title: "", events: [{ date: "2026-12-31", title: "A", venue: "", city: "", url: "https://tickets.example.com/a", image: "", soldOut: false }, { date: "2026-12-31", title: "B", venue: "", city: "", url: "http://x.example", image: "", soldOut: false }] } };
    const q = render(<EventsBlock block={ev} index={1} />, true);
    const [b1, b2] = q.el.querySelectorAll('[data-testid="event-ticket-button"]');
    click(b1); click(b2);
    expect(opened).toEqual([["https://tickets.example.com/a", "_blank", "noopener noreferrer"]]);
    expect(toast.info).toHaveBeenCalledTimes(1); // the http link is not opened
    q.done();
    const mu = { id: "m", type: "music", variant: "rows", content: { title: "", tracks: [{ title: "T", artist: "", artwork: "", spotify: "https://open.spotify.com/track/1", apple: "", youtube: "" }] } };
    const m = render(<MusicBlock block={mu} index={1} />, true);
    click(m.el.querySelector('[data-testid="music-link-spotify"]'));
    expect(opened[1]).toEqual(["https://open.spotify.com/track/1", "_blank", "noopener noreferrer"]);
    m.done();
    toast.info.mockClear();
    const d = render(<EventsBlock block={ev} index={1} />, false);
    click(d.el.querySelectorAll('[data-testid="event-ticket-button"]')[0]);
    expect(opened).toHaveLength(2); // the demo never opens a non-platform link
    expect(toast.info).toHaveBeenCalledTimes(1);
    d.done();
  } finally {
    HTMLAnchorElement.prototype.click = orig;
  }
});
