import { MapPin } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { tx, parseDate } from "../../lib/utils";
import { useTx, BlockHead, useOpenLink } from "./shared";

function DateBadge({ date }) {
  const { lang } = usePage();
  const d = parseDate(date);
  if (!d) return null;
  return (
    <div
      className="w-[54px] shrink-0 rounded-xl text-center py-2 border"
      style={{ background: "var(--qr-surface2)", borderColor: "var(--qr-line)" }}
      data-testid="event-date-badge"
    >
      <div className="font-display text-[22px] font-bold leading-none text-qr-ink">{d.d}</div>
      <div className="mt-1 font-mono text-[9px] tracking-[0.2em] text-qr-sun">{d.month}</div>
    </div>
  );
}

export default function EventsBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  const openLink = useOpenLink();

  const ticket = (ev, small = false) =>
    ev.soldOut ? (
      <span
        className={`inline-flex items-center rounded-full border border-line font-mono text-[10px] uppercase tracking-[0.16em] text-qr-dim px-3 ${small ? "py-1" : "py-1.5"}`}
        data-testid="event-soldout"
      >
        {t("events.soldOut")}
      </span>
    ) : (
      <button
        onClick={() => openLink(ev.url)}
        data-testid="event-ticket-button"
        className="inline-flex items-center rounded-full bg-qr-sun text-black font-semibold text-[11.5px] px-3.5 py-1.5 transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {t("events.tickets")}
      </button>
    );

  if (block.variant === "posters") {
    return (
      <section className="py-8 sm:py-10 px-4 sm:px-6">
        <BlockHead index={index} code="LIVE" title={t(c.title)} />
        <div className="flex flex-col gap-3">
          {(c.events || []).map((ev, i) => {
            const d = parseDate(ev.date);
            return (
              <div key={i} className="group relative overflow-hidden rounded-2xl border border-line aspect-[16/10]">
                <img src={ev.image} alt={t(ev.title)} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/20" />
                <div className="absolute top-3 left-3 rounded-xl bg-black/50 backdrop-blur border border-white/20 text-white text-center px-2.5 py-1.5">
                  <div className="font-display text-lg font-bold leading-none">{d?.d}</div>
                  <div className="mt-0.5 font-mono text-[8px] tracking-[0.2em] text-qr-gold">{d?.month}</div>
                </div>
                <div className="absolute bottom-0 inset-x-0 p-3.5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-white leading-tight">{t(ev.title)}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-white/75">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{t(ev.venue)} · {tx(ev.city, lang)}</span>
                    </div>
                  </div>
                  {ticket(ev, true)}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="LIVE" title={t(c.title)} />
      <div className="flex flex-col gap-3">
        {(c.events || []).map((ev, i) => (
          <div
            key={i}
            className="flex items-center gap-3.5 rounded-2xl border border-line bg-qr-surface p-3"
            data-testid={`event-card-${i}`}
          >
            <DateBadge date={ev.date} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold leading-tight">{t(ev.title)}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-qr-dim">
                <MapPin className="w-3 h-3 shrink-0 text-qr-sun/80" />
                <span className="truncate">{t(ev.venue)} · {tx(ev.city, lang)}</span>
              </div>
            </div>
            {ticket(ev)}
          </div>
        ))}
      </div>
    </section>
  );
}
