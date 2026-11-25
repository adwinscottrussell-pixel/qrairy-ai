import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Building2, BedDouble, Compass, Scissors, Send, Sparkles, UtensilsCrossed } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

const UC_ICONS = [UtensilsCrossed, Scissors, BedDouble, Compass, Building2];

export default function Concierge() {
  const { t } = useLang();
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [used, setUsed] = useState([]);
  const bodyRef = useRef(null);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, typing]);

  const ask = (i) => {
    if (typing || used.includes(i)) return;
    setUsed((u) => [...u, i]);
    setMsgs((m) => [...m, { who: "user", txt: t.concierge.questions[i] }]);
    setTyping(true);
    timers.current.push(
      setTimeout(() => {
        setTyping(false);
        setMsgs((m) => [...m, { who: "ai", txt: t.concierge.answers[i] }]);
      }, 1400)
    );
  };

  return (
    <Section id="concierge" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute left-[-8%] bottom-[10%] h-[440px] w-[440px] rounded-full bg-orange/10 blur-[130px]" />
      <Shell>
        <Head dark eyebrow={t.concierge.eyebrow} title={t.concierge.title} sub={t.concierge.sub} />

        <div className="mt-14 grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          {/* chat */}
          <Reveal>
            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-cardd2 to-cardd">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-6 py-4 lg:flex-nowrap lg:gap-0">
                <div className="flex items-center gap-3">
                  <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-orange text-white">
                    <Bot size={19} />
                    <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-cardd2 bg-emerald-400" />
                  </span>
                  <div>
                    <div className="text-sm font-bold">QRAIVY Concierge</div>
                    <div className="text-[11px] font-semibold text-emerald-400">● online</div>
                  </div>
                </div>
                <DemoTag>{t.concierge.demoTag}</DemoTag>
              </div>

              <div ref={bodyRef} className="h-[300px] space-y-3 overflow-y-auto scroll-smooth p-6" data-testid="concierge-chat-body">
                <div className="flex items-start gap-2.5">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange/20 text-orange"><Sparkles size={12} /></span>
                  <div className="max-w-[80%] rounded-2xl rounded-tl-md bg-white/8 px-4 py-3 text-[13px] leading-relaxed text-white/85">
                    {t.concierge.sub}
                  </div>
                </div>
                <AnimatePresence>
                  {msgs.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      className={cx("flex items-start gap-2.5", m.who === "user" && "justify-end")}
                    >
                      {m.who === "ai" && (
                        <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange/20 text-orange"><Sparkles size={12} /></span>
                      )}
                      <div
                        className={cx(
                          "max-w-[80%] px-4 py-3 text-[13px] leading-relaxed",
                          m.who === "user"
                            ? "rounded-2xl rounded-tr-md bg-orange text-white"
                            : "rounded-2xl rounded-tl-md bg-white/8 text-white/85"
                        )}
                      >
                        {m.txt}
                      </div>
                    </motion.div>
                  ))}
                  {typing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange/20 text-orange"><Sparkles size={12} /></span>
                      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-white/8 px-4 py-3.5" data-testid="concierge-typing">
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="h-1.5 w-1.5 rounded-full bg-mist"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: d * 0.2 }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="border-t border-white/8 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {t.concierge.questions.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => ask(i)}
                      disabled={used.includes(i) || typing}
                      data-testid={`concierge-question-${i}`}
                      className={cx(
                        "min-h-11 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300 sm:min-h-0",
                        used.includes(i)
                          ? "border-white/8 text-white/30"
                          : "border-orange/40 text-orange hover:bg-orange hover:text-white disabled:opacity-40"
                      )}
                    >
                      {q}
                    </button>
                  ))}
                  <span className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/8 text-white/40">
                    <Send size={14} />
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-mist">{t.concierge.note}</p>
          </Reveal>

          {/* use cases */}
          <div>
            <Reveal delay={0.1}>
              <span className="inline-flex items-center gap-2 rounded-full border border-orange/30 bg-orange/10 px-4 py-1.5 text-[12px] font-semibold uppercase sm:text-[10px] tracking-[0.08em] text-orange-soft">
                <Sparkles size={12} /> {t.concierge.badge}
              </span>
            </Reveal>
            <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">{t.concierge.useCasesTitle}</h3>
            <div className="mt-6 space-y-3">
              {t.concierge.useCases.map((u, i) => {
                const Icon = UC_ICONS[i];
                return (
                  <Reveal key={i} delay={i * 0.07}>
                    <div className="group flex items-center gap-4 rounded-2xl border border-white/8 bg-cardd/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange/40">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange/12 text-orange transition-colors group-hover:bg-orange group-hover:text-white">
                        <Icon size={18} />
                      </span>
                      <div>
                        <div className="text-sm font-bold">{u.t}</div>
                        <div className="text-xs text-mist">{u.d}</div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
