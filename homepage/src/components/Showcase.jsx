import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Phone, Photo, Section, Shell, cx } from "./kit";
import { MEDIA } from "../media";

function ShowcaseCard({ item }) {
  return (
    <div className="overflow-hidden rounded-[2rem] bg-white text-navy shadow-premium">
      <div className="relative h-36">
        <Photo img={MEDIA[item.img]} sizes="290px" alt={item.name} className="h-full w-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(255,255,255,1) 2%, transparent 55%), linear-gradient(120deg, " +
              item.accent +
              "55, transparent 60%)",
          }}
        />
      </div>
      <div className="relative -mt-7 px-4 pb-5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white shadow-chip"
            style={{ background: item.accent }}
          >
            {item.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[14px] font-bold leading-tight">{item.name}</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.06em]" style={{ color: item.accent }}>
              {item.cat}
            </div>
          </div>
        </div>
        <div className="mt-1.5 truncate text-[10px] font-medium text-navy/50">{item.tag}</div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {item.chips.map((c, i) => (
            <span key={i} className="rounded-full border border-navy/10 bg-paper px-2.5 py-1 text-[9px] font-bold text-navy/60">
              {c}
            </span>
          ))}
        </div>
        <div className="mt-3.5 rounded-full py-2 text-center text-[11px] font-bold text-white" style={{ background: item.accent }}>
          {item.cta}
        </div>
      </div>
    </div>
  );
}

function Lightbox({ index, setIndex, onClose, t }) {
  const items = t.showcase.items;
  const item = items[index];
  const go = (dir) => setIndex((i) => (i + dir + items.length) % items.length);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", fn);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/92 p-4 backdrop-blur-xl"
      data-testid="showcase-lightbox"
    >
      <button
        onClick={onClose}
        data-testid="showcase-close"
        aria-label={t.showcase.close}
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 hover:border-orange hover:text-orange"
      >
        <X size={19} />
      </button>

      <motion.div
        initial={{ scale: 0.94, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.96, y: 16, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-3 sm:gap-8"
      >
        <button
          onClick={() => go(-1)}
          data-testid="showcase-prev"
          aria-label={t.showcase.prev}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange hover:text-orange"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="w-[268px] sm:w-[288px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25 }}
            >
              <Phone screenClass="bg-white">
                <div className="flex h-full flex-col bg-white pt-10">
                  <ShowcaseCard item={item} />
                </div>
              </Phone>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 text-center">
            <div className="font-display text-lg font-bold text-white">{item.name}</div>
            <div className="mt-0.5 text-xs font-semibold text-mist">{item.cat}</div>
            <div className="mt-3 flex justify-center">
              <DemoTag>{t.demo}</DemoTag>
            </div>
          </div>
        </div>

        <button
          onClick={() => go(1)}
          data-testid="showcase-next"
          aria-label={t.showcase.next}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange hover:text-orange"
        >
          <ChevronRight size={20} />
        </button>
      </motion.div>
    </motion.div>
  );
}

export default function Showcase() {
  const { t } = useLang();
  const items = t.showcase.items;
  const [open, setOpen] = useState(null);
  const cols = [items.filter((_, i) => i % 3 === 0), items.filter((_, i) => i % 3 === 1), items.filter((_, i) => i % 3 === 2)];

  return (
    <Section id="showcase" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-orange/10 blur-[140px]" />

      <Shell>
        <Head dark eyebrow={t.showcase.eyebrow} title={t.showcase.title} sub={t.showcase.sub} align="center" />
        <p className="mt-6 hidden text-center font-medium text-mist lg:block">{t.showcase.hoverHint}</p>
        <p className="mt-6 text-center text-sm font-medium text-mist lg:hidden">{t.showcase.swipeHint}</p>
        <p className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.08em] text-mist/70" data-testid="showcase-fictional-note">{t.showcase.fictional}</p>
      </Shell>

      {/* desktop: slow vertical scrolling columns, pause on hover */}
      <div
        className="relative mt-12 hidden h-[680px] lg:block"
        style={{
          maskImage: "linear-gradient(to bottom, transparent, black 7%, black 93%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 7%, black 93%, transparent)",
        }}
      >
        <div className="mx-auto grid h-full max-w-5xl grid-cols-3 gap-6 px-8">
          {cols.map((col, ci) => (
            <div key={ci} className={cx("showcase-col h-full overflow-hidden", ci === 1 && "showcase-col-reverse")}>
              <div className="showcase-track flex flex-col">
                {[0, 1].map((half) => (
                  <div key={half} className="flex flex-col gap-6 pb-6" aria-hidden={half === 1 || undefined}>
                    {col.map((item) => (
                      <button
                        key={item.id}
                        data-testid={`showcase-card-${item.id}${half === 1 ? "-dup" : ""}`}
                        tabIndex={half === 1 ? -1 : undefined}
                        onClick={() => setOpen(items.indexOf(item))}
                        className="text-left transition-transform duration-300 hover:scale-[1.025] focus:outline-none focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                      >
                        <ShowcaseCard item={item} />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* mobile: swipeable carousel */}
      <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 no-scrollbar sm:px-8 lg:hidden">
        {items.map((item, i) => (
          <button
            key={item.id}
            data-testid={`showcase-card-${item.id}`}
            onClick={() => setOpen(i)}
            className="w-[250px] shrink-0 snap-center text-left"
          >
            <ShowcaseCard item={item} />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && <Lightbox index={open} setIndex={setOpen} onClose={() => setOpen(null)} t={t} />}
      </AnimatePresence>
    </Section>
  );
}
