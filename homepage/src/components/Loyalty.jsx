import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Coffee, Croissant, RotateCcw, Scissors, Sparkles, Stamp } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

export default function Loyalty() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const [stamps, setStamps] = useState(3);
  const [pulse, setPulse] = useState(0);
  const done = stamps >= 8;

  const add = () => {
    setStamps((s) => (s >= 8 ? 8 : s + 1));
    setPulse((p) => p + 1);
  };
  const reset = () => setStamps(0);

  const exampleIcons = [Coffee, Croissant, Scissors];

  return (
    <Section id="loyalty" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute left-[-10%] top-[30%] h-[420px] w-[420px] rounded-full bg-orange/10 blur-[130px]" />
      <Shell>
        <Head dark eyebrow={t.loyalty.eyebrow} title={t.loyalty.title} sub={t.loyalty.sub} />

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1.15fr_1fr]">
          {/* interactive card */}
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-cardd2 to-cardd p-8 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-mist">{t.loyalty.demoTitle}</div>
                  <div className="mt-2 font-display text-2xl font-semibold tracking-tight">{t.loyalty.stampsLabel}: {stamps}/8</div>
                </div>
                <DemoTag>{t.demoTag}</DemoTag>
              </div>

              {/* stamp grid */}
              <div className="mt-8 grid grid-cols-4 gap-3 sm:gap-4" data-testid="loyalty-stamp-grid">
                {[...Array(8)].map((_, i) => {
                  const filled = i < stamps;
                  return (
                    <motion.div
                      key={i}
                      animate={filled && pulse && i === stamps - 1 ? { scale: [1, 1.35, 1] } : {}}
                      transition={{ duration: 0.45, ease: "backOut" }}
                      className={cx(
                        "relative flex aspect-square items-center justify-center rounded-2xl border-2 transition-colors duration-300",
                        filled ? "border-orange bg-orange/20" : "border-white/12 bg-white/[0.03]"
                      )}
                      data-testid={`loyalty-stamp-${i}`}
                    >
                      {filled ? (
                        <Stamp size={22 - 4} className="text-orange" fill="currentColor" fillOpacity={0.25} />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-white/15" />
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* reward */}
              <div className="relative mt-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={done ? "on" : "off"}
                    initial={reduce ? {} : { scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className={cx(
                      "flex items-center justify-between gap-4 rounded-2xl border p-5 transition-colors duration-500",
                      done ? "border-orange bg-orange/15" : "border-white/10 bg-white/[0.03]"
                    )}
                    data-testid="loyalty-reward-box"
                  >
                    <div className="flex items-center gap-3">
                      <span className={cx("flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-500", done ? "bg-orange text-white" : "bg-white/8 text-mist")}>
                        {done ? <Sparkles size={20} /> : <Coffee size={20} />}
                      </span>
                      <div>
                        <div className={cx("text-sm font-bold", done ? "text-orange" : "text-white/80")}>
                          {done ? t.loyalty.rewardUnlocked : t.loyalty.rewardLocked}
                        </div>
                        {done && <div className="mt-0.5 text-xs text-mist">{t.loyalty.rewardNote}</div>}
                      </div>
                    </div>
                    {done && (
                      <motion.span
                        initial={reduce ? {} : { scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 }}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-white"
                      >
                        <Check size={18} strokeWidth={3} />
                      </motion.span>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={add}
                  disabled={done}
                  data-testid="loyalty-simulate"
                  className="rounded-full bg-orange px-7 py-3.5 text-[15px] font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {t.loyalty.simulate}
                </button>
                <button
                  onClick={reset}
                  data-testid="loyalty-reset"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-[15px] font-semibold text-white/80 transition-colors hover:border-orange hover:text-orange"
                >
                  <RotateCcw size={15} /> {t.loyalty.reset}
                </button>
              </div>
            </div>
          </Reveal>

          {/* benefits + examples */}
          <div className="space-y-8">
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight">{t.loyalty.benefitTitle}</h3>
              <div className="mt-5 space-y-4">
                {t.loyalty.benefits.map((b, i) => (
                  <Reveal key={i} delay={i * 0.08}>
                    <div className="flex items-start gap-4 rounded-2xl border border-white/8 bg-cardd/60 p-5">
                      <span className="text-xs font-bold text-orange">0{i + 1}</span>
                      <div>
                        <div className="font-bold">{b.t}</div>
                        <p className="mt-1 text-sm text-mist">{b.d}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <div>
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-mist">{t.loyalty.examplesTitle}</span>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {t.loyalty.examples.map((e, i) => {
                  const Icon = exampleIcons[i];
                  return (
                    <Reveal key={i} delay={i * 0.08}>
                      <div className="h-full rounded-2xl border border-white/8 bg-cardd/60 p-5 transition-colors duration-300 hover:border-orange/40">
                        <Icon size={18} className="text-orange" />
                        <div className="mt-3 text-sm font-bold">{e.t}</div>
                        <p className="mt-1 text-xs leading-relaxed text-mist">{e.d}</p>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
