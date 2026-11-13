import { ExternalLink } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useTx, BlockHead, openDemo } from "./shared";

function Platforms({ track, compact = false }) {
  const { lang } = usePage();
  const links = [
    { key: "spotify", label: "SPOTIFY", url: track.spotify },
    { key: "apple", label: "APPLE", url: track.apple },
    { key: "youtube", label: "YT MUSIC", url: track.youtube },
  ].filter((l) => l.url);

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {links.map((l) => (
        <button
          key={l.key}
          onClick={() => openDemo(l.url, lang)}
          data-testid={`music-link-${l.key}`}
          className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 font-mono text-[9px] tracking-[0.14em] text-qr-dim transition-colors duration-300 hover:border-qr-sun hover:text-qr-sun"
        >
          {l.label}
          <ExternalLink className="w-2.5 h-2.5" />
        </button>
      ))}
    </div>
  );
}

export default function MusicBlock({ block, index }) {
  const t = useTx();
  const c = block.content;

  if (block.variant === "cards") {
    return (
      <section className="py-8 sm:py-10 px-4 sm:px-6">
        <BlockHead index={index} code="MUSIC" title={t(c.title)} />
        <div className="grid grid-cols-2 gap-3">
          {(c.tracks || []).map((tr, i) => (
            <div key={i} className="rounded-2xl border border-line bg-qr-surface p-2.5" data-testid={`music-card-${i}`}>
              <div className="relative aspect-square rounded-xl overflow-hidden">
                <img src={tr.artwork} alt={t(tr.title)} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              </div>
              <div className="mt-2.5 text-[13px] font-semibold leading-tight">{t(tr.title)}</div>
              <div className="mt-0.5 text-[11px] text-qr-dim">{t(tr.artist)}</div>
              <div className="mt-2">
                <Platforms track={tr} />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="MUSIC" title={t(c.title)} />
      <div className="flex flex-col gap-2.5">
        {(c.tracks || []).map((tr, i) => (
          <div
            key={i}
            className="flex items-center gap-3.5 rounded-2xl border border-line bg-qr-surface p-3"
            data-testid={`music-row-${i}`}
          >
            <img src={tr.artwork} alt={t(tr.title)} loading="lazy" className="w-14 h-14 rounded-xl object-cover shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold leading-tight truncate">{t(tr.title)}</div>
              <div className="mt-0.5 text-[11.5px] text-qr-dim truncate">{t(tr.artist)}</div>
              <div className="mt-2">
                <Platforms track={tr} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
