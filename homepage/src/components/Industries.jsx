import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BedDouble, Briefcase, Check, Croissant, Clapperboard, Network, Scissors, Store, UtensilsCrossed } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Photo, Reveal, Section, Shell, cx } from "./kit";
import { MEDIA } from "../media";

const KEYS = ["restaurant", "bakery", "salon", "retail", "creator", "pro", "hotel", "multi"];
const ICONS = [UtensilsCrossed, Croissant, Scissors, Store, Clapperboard, Briefcase, BedDouble, Network];
const IMGS = {
  restaurant: MEDIA.restaurant,
  bakery: MEDIA.bakery,
  salon: MEDIA.salon,
  retail: MEDIA.boutique,
  creator: MEDIA.creatorPortrait,
  pro: MEDIA.office,
  hotel: MEDIA.hotel,
  multi: MEDIA.cityStreet,
};

export default function Industries() {
  const { t } = useLang();
  const [sel, setSel] = useState("restaurant");
  const item = t.industries.items[sel];

  return (
    <Section id="industries" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute right-[-10%] bottom-[0%] h-[420px] w-[420px] rounded-full bg-orange/10 blur-[130px]" />
      <Shell>
        <Head dark eyebrow={t.industries.eyebrow} title={t.industries.title} accent={t.industries.accent} sub={t.industries.sub} />

        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          {/* selector */}
          <div className="grid grid-cols-2 gap-3 self-start" data-testid="industries-selector">
            {KEYS.map((k, i) => {
              const Icon = ICONS[i];
              const it = t.industries.items[k];
              return (
                <button
                  key={k}
                  onClick={() => setSel(k)}
                  data-testid={`industry-${k}`}
                  className={cx(
                    "flex min-w-0 flex-col items-start gap-2.5 rounded-2xl border p-4 text-left transition-all duration-300 min-[440px]:flex-row min-[440px]:items-center min-[440px]:gap-3",
                    sel === k
                      ? "border-orange bg-orange/12 shadow-glow"
                      : "border-white/8 bg-cardd/50 hover:border-white/25"
                  )}
                >
                  <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors", sel === k ? "bg-orange text-white" : "bg-white/6 text-mist")}>
                    <Icon size={17} />
                  </span>
                  <span className={cx("min-w-0 break-words text-[13px] font-bold leading-tight", sel === k ? "text-white" : "text-white/70")}>{it.t}</span>
                </button>
              );
            })}
          </div>

          {/* preview panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={sel}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-[2rem] border border-white/10 bg-cardd"
              data-testid="industries-panel"
            >
              <div className="relative h-52 sm:h-64">
                <Photo img={IMGS[sel]} sizes="(min-width: 1024px) 720px, 100vw" alt={item.t} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-cardd via-cardd/30 to-transparent" />
                <div className="absolute bottom-5 left-7 right-7 flex flex-wrap items-end justify-between gap-3">
                  <h3 className="font-display text-3xl font-bold tracking-tight text-white">{item.t}</h3>
                  <DemoTag>{t.demoTag}</DemoTag>
                </div>
              </div>
              <div className="p-7 sm:p-8">
                <p className="text-[15px] leading-relaxed text-mist">{item.d}</p>
                <div className="mt-6 flex flex-wrap gap-2" data-testid="industries-features">
                  {item.f.map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/85">
                      <Check size={12} strokeWidth={3} className="text-orange" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Shell>
    </Section>
  );
}
