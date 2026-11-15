import { toast } from "sonner";
import { tx } from "../../lib/utils";
import { t as i18nT, STR } from "../../lib/i18n";
import { usePage } from "../../context/PageContext";
import { safeLink, qraivyLinkProps } from "../../lib/links";

export const useTx = () => {
  const { lang } = usePage();
  return (v) => {
    if (typeof v === "string" && v.includes(".") && (STR.en[v] !== undefined || STR.de[v] !== undefined)) {
      return i18nT(v, lang);
    }
    return tx(v, lang);
  };
};

const PLATFORM_HOSTS = [
  "youtube.com", "open.spotify.com", "music.apple.com", "music.youtube.com",
  "soundcloud.com", "instagram.com", "tiktok.com",
];

export function openDemo(url, lang) {
  try {
    const u = new URL(url);
    if (PLATFORM_HOSTS.includes(u.hostname.replace(/^www\./, ""))) {
      window.open(url, "_blank", "noopener");
      return;
    }
  } catch {}
  toast.info(i18nT("common.demoAction", lang));
}

// E6.2: where a block's links go. The NOVA demo keeps its behaviour exactly (openDemo: platform links open, everything
// else shows the prototype notice); a QRAIVY page opens the real link (lib/links.js, the server's rule) in a new tab,
// and a link that is missing or not valid does nothing but say so.
function useLinkMode() {
  const { lang, source } = usePage();
  const qraivy = !!source && source.mode === "qraivy";
  const missing = () => toast.info(i18nT("qraivy.link.missing", lang));
  return { lang, qraivy, missing };
}
// for <a> elements: useLinkProps()(url) -> { href, target, rel, onClick? }
export function useLinkProps() {
  const { lang, qraivy, missing } = useLinkMode();
  return (url) =>
    qraivy
      ? qraivyLinkProps(url, missing)
      : {
          href: url || "#",
          onClick: (e) => {
            e.preventDefault();
            openDemo(url, lang);
          },
          target: "_blank",
          rel: "noreferrer",
        };
}
// for <button> elements: useOpenLink()(url)
export function useOpenLink() {
  const { lang, qraivy, missing } = useLinkMode();
  return (url) => {
    if (!qraivy) return openDemo(url, lang);
    const href = safeLink(url);
    if (!href) return missing();
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.click();
  };
}

export function BlockHead({ index, code, title, action = null }) {
  return (
    <div className="mb-4 sm:mb-5">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.24em] text-qr-dim">
        <span className="text-qr-sun">{String(index).padStart(2, "0")}</span>
        <span className="w-5 h-px bg-qr-line" style={{ background: "var(--qr-sun)", opacity: 0.6 }} />
        <span>{code}</span>
        {action ? <span className="ml-auto">{action}</span> : null}
      </div>
      {title ? (
        <h2 className="mt-2 font-display text-[26px] sm:text-3xl font-semibold tracking-tight text-balance">
          {title}
        </h2>
      ) : null}
    </div>
  );
}

// E5.3: only real text scrolls; with none (QRAIVY Heroes have no strip text) nothing is drawn, not an empty band
export const marqueeItems = (items) => (Array.isArray(items) ? items : []).filter((it) => typeof it === "string" && it.trim() !== "");

export function Marquee({ items }) {
  const list = marqueeItems(items);
  if (!list.length) return null;
  const row = [...list, ...list];
  return (
    <div className="overflow-hidden border-y border-line bg-qr-surface/70 backdrop-blur py-2.5">
      <div className="marquee-track">
        {row.map((it, i) => (
          <span
            key={i}
            className="flex items-center gap-6 pr-6 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-qr-dim whitespace-nowrap"
          >
            <span className="text-qr-sun text-[13px] leading-none">✦</span>
            {it}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PlayBadge({ className = "" }) {
  return (
    <span
      className={`flex items-center justify-center w-9 h-9 rounded-full bg-black/45 backdrop-blur border border-white/25 text-white ${className}`}
    >
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 translate-x-[1px]" fill="currentColor">
        <path d="M8 5.5v13l11-6.5-11-6.5z" />
      </svg>
    </span>
  );
}
