import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Reveal, Shell } from "./kit";
import { LINKS } from "../links";

export default function FinalCTA() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const line = (txt, d, cls = "") =>
    reduce ? (
      <span className={`block ${cls}`}>{txt}</span>
    ) : (
      <motion.span
        className="block overflow-hidden pb-[0.08em]"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.span
          className={`block ${cls}`}
          variants={{
            hidden: { y: "115%" },
            show: { y: 0, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {txt}
        </motion.span>
      </motion.span>
    );

  return (
    <section id="final" className="grain relative overflow-hidden bg-navy py-28 lg:py-40">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange/15 blur-[160px]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage: "radial-gradient(ellipse 60% 60% at 50% 50%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 60% at 50% 50%, black 20%, transparent 75%)",
        }}
      />
      <Shell className="text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-orange/25 bg-orange/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-orange-soft">
            QRAIVY
          </span>
        </Reveal>
        <h2 className="mx-auto mt-8 max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-7xl">
          {line(t.final.title, 0.1)}
          {line(t.final.accent, 0.25, "shine-text")}
        </h2>
        <Reveal delay={0.35}>
          <p className="mx-auto mt-6 max-w-xl text-base text-mist sm:text-lg">{t.final.sub}</p>
        </Reveal>
        <Reveal delay={0.45}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={LINKS.signup}
              data-testid="final-cta-primary"
              className="group inline-flex items-center gap-2.5 rounded-full bg-orange px-9 py-4 text-base font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-1 hover:bg-orange-soft"
            >
              {t.final.cta1}
              <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a
              href="#ecosystem"
              data-testid="final-cta-secondary"
              className="rounded-full border border-white/20 px-9 py-4 text-base font-semibold text-white transition-all duration-300 hover:border-orange hover:text-orange"
            >
              {t.final.cta2}
            </a>
          </div>
          <p className="mt-6 text-[11px] uppercase tracking-[0.08em] text-mist">{t.final.note}</p>
        </Reveal>
      </Shell>
    </section>
  );
}
