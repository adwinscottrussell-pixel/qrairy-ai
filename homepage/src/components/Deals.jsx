import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgePercent, CalendarClock, Gift, Layers, Megaphone, Smartphone, Ticket } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Photo, Reveal, Section, Shell, cx } from "./kit";
import { MEDIA } from "../media";

const TYPE_TITLES = { 0: "Weekend −20%", 1: "Coupon −5 €", 2: "2 for 1", 3: "Early bird −15%" };
// HP3.6B: the StadtPocket channel was removed (separate project); order matches t.deals.channels.
const CHANNEL_ICONS = [Smartphone, Ticket, Megaphone];

export default function Deals() {
  const { t } = useLang();
  const [type, setType] = useState(0);
  const [channels, setChannels] = useState([0, 1, 2]);

  const toggleChannel = (i) =>
    setChannels((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));

  return (
    <Section id="deals" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.deals.eyebrow} title={t.deals.title} accent={t.deals.accent} sub={t.deals.sub} />

        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
          {/* builder demo */}
          <Reveal>
            <div className="rounded-[2rem] border border-navy/8 bg-white p-8 shadow-premium">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold tracking-tight">{t.deals.builderTitle}</h3>
                <DemoTag dark={false}>{t.demoTag}</DemoTag>
              </div>

              <div className="mt-6">
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-navy/45">{t.deals.typeLabel}</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {t.deals.types.map((ty, i) => (
                    <button
                      key={i}
                      data-testid={`deals-type-${i}`}
                      onClick={() => setType(i)}
                      className={cx(
                        "min-h-11 rounded-full border px-4 py-2 text-[13px] font-bold transition-all duration-300 sm:min-h-0",
                        type === i ? "border-orange bg-orange text-white shadow-glow" : "border-navy/12 text-navy/60 hover:border-orange/50 hover:text-orange-deep"
                      )}
                    >
                      {ty}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-navy/45">{t.deals.channelLabel}</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {t.deals.channels.map((ch, i) => {
                    const Icon = CHANNEL_ICONS[i];
                    const on = channels.includes(i);
                    return (
                      <button
                        key={i}
                        data-testid={`deals-channel-${i}`}
                        onClick={() => toggleChannel(i)}
                        className={cx(
                          "flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-all duration-300 sm:min-h-0",
                          on ? "border-navy bg-navy text-white" : "border-navy/12 text-navy/50 hover:border-navy/40"
                        )}
                      >
                        <Icon size={13} /> {ch}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* live preview */}
              <div className="mt-8">
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-navy/45">{t.deals.previewLabel}</span>
                <motion.div
                  key={type}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="mt-3 overflow-hidden rounded-3xl border border-navy/8 bg-paper"
                  data-testid="deals-preview-card"
                >
                  <div className="relative h-28">
                    <Photo img={MEDIA.coffeeHand} sizes="(min-width: 1024px) 520px, 100vw" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-orange px-3 py-1 text-[11px] font-bold text-white shadow-glow">
                      {t.deals.status[2]}
                    </span>
                    <span className="absolute bottom-3 left-4 flex items-center gap-1.5 text-[11px] font-bold text-white">
                      <BadgePercent size={13} /> {TYPE_TITLES[type]}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="text-sm font-bold text-navy">Kaffeewerk Ulm</div>
                    <div className="mt-1 text-xs text-navy/55">Mon–Fri 11:30 – 14:30 · Ulm</div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-lg border border-dashed border-navy/25 px-3 py-1.5 text-xs font-bold text-navy/70">
                        {t.deals.codeLabel}: QRAIVY-{TYPE_TITLES[type].split(" ")[0].toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-navy/45">
                        <CalendarClock size={12} /> {t.deals.expires}: 30.06.
                      </span>
                    </div>
                    <div className="mt-4 flex items-center gap-2 border-t border-navy/8 pt-4">
                      <Layers size={13} className="text-navy/40" />
                      <div className="flex gap-1.5">
                        {channels.map((c) => {
                          const Icon = CHANNEL_ICONS[c];
                          return (
                            <span key={c} className="flex h-7 w-7 items-center justify-center rounded-full bg-navy/5 text-navy/60">
                              <Icon size={12} />
                            </span>
                          );
                        })}
                        {channels.length === 0 && <span className="text-[11px] text-navy/40">—</span>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </Reveal>

          {/* examples */}
          <div>
            <h3 className="font-display text-2xl font-semibold tracking-tight">{t.deals.examplesTitle}</h3>
            <div className="mt-6 space-y-4">
              {t.deals.examples.map((e, i) => (
                <Reveal key={i} delay={i * 0.07}>
                  <div className="group flex items-center gap-4 rounded-3xl border border-navy/8 bg-white p-4 shadow-premium transition-all duration-300 hover:-translate-y-1 hover:border-orange/40" data-testid={`deals-example-${i}`}>
                    <Photo img={MEDIA[e.img]} sizes="96px" className="h-20 w-24 shrink-0 rounded-2xl object-cover" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-orange-pale px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-deep">
                          {t.deals.status[2]}
                        </span>
                        <Gift size={13} className="text-navy/35" />
                      </div>
                      <div className="mt-1.5 truncate font-display text-[17px] font-semibold tracking-tight">{e.t}</div>
                      <div className="truncate text-xs font-medium text-navy/50">{e.s}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
