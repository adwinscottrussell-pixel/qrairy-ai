import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgePercent, Bell, BellRing, CalendarDays, Gift, Rocket, Send, ShieldCheck, Sparkles } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

const EX_ICONS = [BadgePercent, Gift, CalendarDays, Rocket, Bell];

function PushPhone({ queue, t }) {
  return (
    <div className="relative mx-auto aspect-[9/17] w-full max-w-[300px] overflow-hidden rounded-[2.6rem] border border-white/12 bg-gradient-to-b from-[#0d1322] to-[#070B14] shadow-chip">
      {/* wallpaper hint */}
      <div className="absolute inset-0 opacity-40" style={{ background: "radial-gradient(120% 60% at 50% 0%, rgba(255,107,0,0.25), transparent 60%)" }} />
      <div className="relative flex h-full flex-col">
        <div className="pt-8 text-center">
          <div className="font-display text-5xl font-bold tracking-tight text-white/90">9:41</div>
          <div className="mt-1 text-xs font-semibold text-white/45">
            {new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}
          </div>
        </div>
        <div className="mt-6 flex-1 space-y-2.5 px-3">
          <AnimatePresence>
            {queue.map((n) => {
              const Icon = EX_ICONS[n.idx];
              return (
                <motion.div
                  key={n.key}
                  initial={{ opacity: 0, y: -28, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 60, transition: { duration: 0.3 } }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#141b2b]/95 p-3.5 shadow-chip backdrop-blur-xl"
                  data-testid="push-notification-card"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange text-white">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-bold text-white">{n.site}</span>
                      <span className="text-[9px] text-white/40">now</span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] font-bold text-white">{n.ex.t}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/60">{n.ex.d}</div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        <div className="pb-6 pt-3 text-center text-[9px] uppercase tracking-[0.08em] text-white/30">
          {t.push.demoNote}
        </div>
      </div>
    </div>
  );
}

export default function PushDemo() {
  const { t } = useLang();
  const [queue, setQueue] = useState([]);
  const [idx, setIdx] = useState(0);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const send = (i) => {
    const useIdx = i != null ? i : idx % t.push.examples.length;
    setIdx((v) => v + 1);
    const key = Date.now() + Math.random();
    setQueue((q) => [{ key, idx: useIdx, ex: t.push.examples[useIdx], site: t.push.examples[useIdx].site }, ...q].slice(0, 3));
    timers.current.push(setTimeout(() => setQueue((q) => q.filter((n) => n.key !== key)), 4200));
  };

  return (
    <Section id="push" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute right-[-8%] top-[20%] h-[460px] w-[460px] rounded-full bg-orange/10 blur-[140px]" />
      <Shell>
        <Head dark eyebrow={t.push.eyebrow} title={t.push.title} accent={t.push.accent} sub={t.push.sub} />

        <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          {/* phone */}
          <Reveal className="order-1">
            <PushPhone queue={queue} t={t} />
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => send()}
                data-testid="push-send"
                className="group inline-flex items-center gap-2.5 rounded-full bg-orange px-8 py-4 text-[15px] font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-soft"
              >
                <Send size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                {t.push.send}
              </button>
            </div>
            <div className="mt-4 flex justify-center">
              <DemoTag>{t.demoTag}</DemoTag>
            </div>
          </Reveal>

          {/* examples + notes */}
          <div className="order-2 min-w-0">
            <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-mist">{t.push.queue}</span>
            <div className="mt-4 space-y-3" data-testid="push-examples">
              {t.push.examples.map((e, i) => {
                const Icon = EX_ICONS[i];
                return (
                  <Reveal key={i} delay={i * 0.06}>
                    <button
                      onClick={() => send(i)}
                      data-testid={`push-example-${i}`}
                      className="group flex w-full items-center gap-4 rounded-2xl border border-white/8 bg-cardd/60 p-4 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-orange/50"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange/12 text-orange">
                        <Icon size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-white">{e.t}</span>
                        <span className="block truncate text-xs text-mist">{e.d}</span>
                      </span>
                      <BellRing size={15} className="shrink-0 text-white/25 transition-colors group-hover:text-orange" />
                    </button>
                  </Reveal>
                );
              })}
            </div>

            <div className="mt-8 space-y-3">
              {t.push.notes.map((n, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                    <ShieldCheck size={17} className="mt-0.5 shrink-0 text-orange" />
                    <div>
                      <span className="text-sm font-bold">{n.t}</span>
                      <p className="mt-1 text-xs leading-relaxed text-mist">{n.d}</p>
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
