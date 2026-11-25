import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck, Check, ChevronRight, Clock, GripVertical, Images, Layout,
  Link2, Palette, Package, Rocket, Smartphone, Type as TypeIcon,
} from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Phone, Photo, Reveal, Section, Shell, cx } from "./kit";
import { MEDIA } from "../media";

const TPL_MEDIA = {
  restaurant: MEDIA.restaurant,
  bakery: MEDIA.bakery,
  salon: MEDIA.salon,
  retail: MEDIA.boutique,
  creator: MEDIA.creatorPortrait,
  pro: MEDIA.office,
};
const TPL_ACCENT = {
  restaurant: "#C2551D",
  bakery: "#C98A3D",
  salon: "#6D4C7D",
  retail: "#2E6E6A",
  creator: "#111827",
  pro: "#23456E",
};

function StudioPhone({ tpl, blocks, t }) {
  const acc = TPL_ACCENT[tpl.id];
  const s = t.studio.blocks;
  const rows = [];
  if (blocks.hours)
    rows.push(
      <div key="h" className="flex items-center gap-2 rounded-xl bg-paper px-3 py-2 text-[10px] font-semibold text-navy/70">
        <Clock size={12} style={{ color: acc }} /> {t.hero.phone.hoursVal}
      </div>
    );
  if (blocks.gallery)
    rows.push(
      <div key="g" className="grid grid-cols-3 gap-1.5">
        {[tpl.id, "x", "y"].map((k, i) => (
          <Photo key={i} img={[TPL_MEDIA[tpl.id], MEDIA.latteArt, MEDIA.restaurantWarm][i]} sizes="96px" className="h-12 w-full rounded-lg object-cover" />
        ))}
      </div>
    );
  if (blocks.products)
    rows.push(
      <div key="p" className="grid grid-cols-2 gap-1.5">
        {[0, 1].map((i) => (
          <div key={i} className="rounded-xl border border-navy/5 bg-white p-2">
            <div className="h-10 rounded-lg" style={{ background: `${acc}22` }} />
            <div className="mt-1.5 h-1.5 w-3/4 rounded bg-navy/15" />
            <div className="mt-1 h-1.5 w-1/3 rounded" style={{ background: acc }} />
          </div>
        ))}
      </div>
    );
  if (blocks.social)
    rows.push(
      <div key="s" className="flex justify-center gap-2">
        {["IG", "TT", "YT"].map((l) => (
          <span key={l} className="flex h-7 w-7 items-center justify-center rounded-full bg-navy/5 text-[9px] font-bold text-navy/60">{l}</span>
        ))}
      </div>
    );
  return (
    <div className="flex h-full flex-col bg-white text-navy">
      <div className="relative h-24 shrink-0">
        <Photo img={TPL_MEDIA[tpl.id]} sizes="300px" className="h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, white 4%, transparent 70%), linear-gradient(to top, ${acc}66, transparent)` }} />
      </div>
      <div className="relative -mt-6 flex-1 px-4 pb-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl font-display text-sm font-bold text-white shadow-chip" style={{ background: acc }}>
            {tpl.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-[14px] font-bold leading-tight">{tpl.name}</div>
            <div className="text-[10px] font-semibold" style={{ color: acc }}>{tpl.cat}</div>
          </div>
        </div>
        <div className="mt-3 space-y-2">{rows}</div>
        <div className="mt-3">
          <div className="rounded-full py-2 text-center text-[11px] font-bold text-white shadow-glow" style={{ background: acc }}>
            {tpl.cta}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Studio() {
  const { t } = useLang();
  const [tplIdx, setTplIdx] = useState(0);
  const [blocks, setBlocks] = useState({ gallery: true, products: false, booking: true, hours: true, social: true });
  const tpl = t.studio.templates[tplIdx];
  const tplImg = TPL_MEDIA[tpl.id];

  const blockDefs = [
    { k: "gallery", i: Images },
    { k: "products", i: Package },
    { k: "booking", i: CalendarCheck },
    { k: "hours", i: Clock },
    { k: "social", i: Link2 },
  ];

  return (
    <Section id="studio" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute right-[-15%] top-[10%] h-[500px] w-[500px] rounded-full bg-orange/10 blur-[140px]" />
      <Shell>
        <Head dark eyebrow={t.studio.eyebrow} title={t.studio.title} accent={t.studio.accent} sub={t.studio.sub} />
        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.1fr_auto] lg:gap-20">
          <div className="min-w-0">
            {/* steps */}
            <div className="relative space-y-7 before:absolute before:bottom-8 before:left-[19px] before:top-8 before:w-px before:bg-gradient-to-b before:from-orange/60 before:via-orange/25 before:to-transparent">
              {t.studio.steps.map((s, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <div className="flex items-start gap-5">
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-orange/40 bg-cardd2 text-sm font-bold text-orange">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold tracking-tight">{s.t}</h3>
                      <p className="mt-1 text-sm text-mist">{s.d}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* block toggles */}
            <Reveal delay={0.15} className="mt-10">
              <div className="rounded-3xl border border-white/10 bg-cardd/70 p-6 backdrop-blur">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-mist">{t.studio.toggleLabel}</span>
                  <DemoTag>{t.demoTag}</DemoTag>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {blockDefs.map(({ k, i: Icon }) => (
                    <button
                      key={k}
                      data-testid={`studio-block-${k}`}
                      onClick={() => setBlocks((b) => ({ ...b, [k]: !b[k] }))}
                      className={cx(
                        "flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-bold transition-all duration-300 sm:min-h-0",
                        blocks[k]
                          ? "border-orange bg-orange/15 text-orange"
                          : "border-white/10 text-mist hover:border-white/25 hover:text-white"
                      )}
                    >
                      {blocks[k] ? <Check size={13} strokeWidth={3} /> : <Icon size={13} />}
                      {t.studio.blocks[k]}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* template switcher */}
            <Reveal delay={0.2} className="mt-8">
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-mist">{t.studio.templatesLabel}</span>
              <div className="-mx-1.5 mt-2.5 flex snap-x snap-mandatory scroll-px-1.5 gap-3 overflow-x-auto overscroll-x-contain px-1.5 pb-2 pt-1.5 no-scrollbar" data-testid="studio-template-list">
                {t.studio.templates.map((tp, i) => (
                  <button
                    key={tp.id}
                    data-testid={`studio-template-${tp.id}`}
                    onClick={() => setTplIdx(i)}
                    className={cx(
                      "group relative h-20 w-20 shrink-0 snap-start overflow-hidden rounded-2xl border-2 transition-all duration-300",
                      i === tplIdx ? "scale-105 border-orange shadow-glow" : "border-white/10 opacity-60 hover:opacity-100"
                    )}
                  >
                    <Photo img={TPL_MEDIA[tp.id]} sizes="80px" alt={tp.name} className="h-full w-full object-cover" />
                    <span className="absolute inset-x-0 bottom-0 break-words bg-black/60 py-0.5 text-center text-[8px] font-bold uppercase tracking-wide text-white">
                      {tp.cat}
                    </span>
                  </button>
                ))}
              </div>
            </Reveal>
          </div>

          {/* phone + preview meta */}
          <div className="flex flex-col items-center gap-6 lg:sticky lg:top-28">
            <AnimatePresence mode="wait">
              <motion.div
                key={tpl.id}
                initial={{ opacity: 0, y: 24, rotate: 2 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <Phone screenClass="bg-white">
                  <StudioPhone tpl={tpl} blocks={blocks} t={t} />
                </Phone>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-2 text-xs font-semibold text-mist">
              <Smartphone size={14} className="text-orange" /> {tpl.name} · {tpl.cat}
            </div>
          </div>
        </div>

        {/* feature grid */}
        <div className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {t.studio.features.map((f, i) => (
            <Reveal key={i} delay={i * 0.04}>
              <div className="flex h-full items-center gap-2.5 rounded-2xl border border-white/8 bg-cardd/60 px-4 py-3.5 text-[13px] font-semibold text-white/85 transition-colors duration-300 hover:border-orange/40 hover:text-orange">
                <ChevronRight size={14} className="shrink-0 text-orange" /> {f}
              </div>
            </Reveal>
          ))}
        </div>
      </Shell>
    </Section>
  );
}
