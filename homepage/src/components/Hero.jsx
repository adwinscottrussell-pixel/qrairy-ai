import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight, BadgePercent, Bell, CalendarCheck, Check, ChevronDown, Clock,
  Ellipsis, Heart, Star, UtensilsCrossed, Wallet,
} from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Phone, Photo, cx } from "./kit";
import { MEDIA } from "../media";
import { LINKS } from "../links";

function MaskLine({ children, delay = 0 }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <motion.span
        className="block"
        initial={{ y: "115%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function HeroPhone() {
  const { t } = useLang();
  const p = t.hero.phone;
  const actions = [
    { i: UtensilsCrossed, l: p.actions[0] },
    { i: CalendarCheck, l: p.actions[1] },
    { i: BadgePercent, l: p.actions[2] },
    { i: Ellipsis, l: p.actions[3] },
  ];
  return (
    <div className="flex h-full flex-col bg-white text-navy">
      <div className="relative h-32 shrink-0">
        <Photo img={MEDIA.restaurant} sizes="300px" priority className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/75 to-transparent" />
      </div>
      <div className="relative z-10 -mt-9 px-4">
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange font-display text-lg font-semibold text-white shadow-chip">TL</div>
            <div>
              <div className="text-[15px] font-semibold leading-tight">{p.name}</div>
              <div className="text-[11px] font-medium text-navy/50">{p.tag}</div>
            </div>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[11px] font-bold text-amber-600">
            <Star size={11} fill="currentColor" /> {p.rating}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {actions.map((a, i) => (
            <div key={i} className="flex flex-col items-center gap-1 rounded-2xl border border-navy/5 bg-paper py-2">
              <a.i size={15} className="text-orange-deep" />
              <span className="text-[9px] font-bold">{a.l}</span>
            </div>
          ))}
        </div>
        <div className="mt-2.5 rounded-2xl bg-navy p-3 text-white">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold">{p.walletBtn}</span>
            <Wallet size={13} className="text-orange" />
          </div>
          <div className="mt-2 flex items-center gap-1">
            {[...Array(8)].map((_, i) => (
              <span key={i} className={cx("h-2 flex-1 rounded-full", i < 3 ? "bg-orange" : "bg-white/15")} />
            ))}
          </div>
          <div className="mt-1.5 text-[9px] text-white/60">{p.loyaltyProgress}</div>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-[10px] font-semibold text-navy/60">
          <Clock size={11} className="text-orange-deep" /> {p.hoursVal}
        </div>
        <div className="mt-2.5">
          <div className="text-[10px] font-bold text-navy/45">{p.galleryTitle}</div>
          <div className="mt-1 grid flex-1 grid-cols-3 gap-1.5">
            <Photo img={MEDIA.restaurantWarm} sizes="96px" className="h-14 w-full rounded-xl object-cover" />
            <Photo img={MEDIA.latteArt} sizes="96px" className="h-14 w-full rounded-xl object-cover" />
            <Photo img={MEDIA.bakery} sizes="96px" className="h-14 w-full rounded-xl object-cover" />
          </div>
        </div>
        <div className="mt-3 pb-6">
          <div className="rounded-full bg-orange py-2.5 text-center text-xs font-bold text-white shadow-glow">{p.reserve}</div>
        </div>
      </div>
    </div>
  );
}

function Chip({ c, i, className }) {
  const icons = [Wallet, Heart, BadgePercent, Bell, CalendarCheck, Star];
  const Icon = icons[i % icons.length];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.1 + i * 0.14, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cx("absolute z-20", className)}
    >
      <div
        className="animate-floaty rounded-2xl border border-white/12 bg-[#111827]/80 px-3.5 py-2.5 shadow-chip backdrop-blur-xl"
        style={{ animationDelay: `${i * 0.7}s`, animationDuration: `${5.5 + (i % 3)}s` }}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange/15 text-orange">
            <Icon size={15} />
          </span>
          <div>
            <div className="text-[11px] font-bold text-white leading-tight">{c.t}</div>
            <div className="text-[10px] text-mist leading-tight">{c.s}</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const { t } = useLang();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yPhone = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const yGlow = useTransform(scrollYProgress, [0, 1], [0, 120]);

  const line = (txt, d) =>
    reduce ? <span className="block">{txt}</span> : <MaskLine delay={d}>{txt}</MaskLine>;

  return (
    <section id="top" ref={ref} className="grain relative overflow-hidden bg-navy pb-16 pt-28 sm:pt-32 lg:min-h-screen lg:pb-0 lg:pt-0">
      {/* backdrop */}
      <motion.div style={{ y: yGlow }} className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 right-[-10%] h-[560px] w-[560px] rounded-full bg-orange/25 blur-[140px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-[480px] w-[480px] rounded-full bg-[#1c2b5c]/50 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 30%, black 30%, transparent 75%)",
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-4 sm:px-8 lg:min-h-screen lg:grid-cols-2 lg:gap-6 lg:px-12">
        {/* copy */}
        <div className="min-w-0 pt-6 lg:pt-24">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange/25 bg-orange/10 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-orange-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" />
              {t.hero.badge}
            </span>
          </motion.div>

          <h1 className="mt-6 font-display text-[length:clamp(2.25rem,12vw,3rem)] font-bold leading-[1.06] tracking-[-0.01em] sm:text-6xl lg:text-[4.25rem] xl:text-[4.65rem]">
            {line(t.hero.h1a, 0.15)}
            {line(
              <span className="text-outline">{t.hero.h1b}</span>,
              0.28
            )}
            {line(<span className="shine-text">{t.hero.h1c}</span>, 0.41)}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.7 }}
            className="mt-6 max-w-md text-base leading-relaxed text-mist sm:text-lg"
          >
            {t.hero.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7 }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <a
              href={LINKS.signup}
              data-testid="hero-cta-primary"
              className="group inline-flex items-center gap-2 rounded-full bg-orange px-7 py-3.5 text-[15px] font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-soft"
            >
              {t.hero.cta1}
              <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
            </a>
            <a
              href="#ecosystem"
              data-testid="hero-cta-secondary"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3.5 text-[15px] font-semibold text-white transition-all duration-300 hover:border-orange hover:text-orange"
            >
              {t.hero.cta2}
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.05, duration: 0.7 }}
            className="mt-6 flex items-center gap-2 text-sm font-medium text-mist"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
              <Check size={12} strokeWidth={3} />
            </span>
            {t.hero.note}
          </motion.div>
        </div>

        {/* phone cluster */}
        <div className="relative flex justify-center pb-8 lg:pb-0">
          <motion.div style={{ y: reduce ? 0 : yPhone }} className="relative py-10">
            {/* rotating dashed orbit */}
            {!reduce && (
              <motion.svg
                width="620" height="620" viewBox="0 0 620 620"
                className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 md:block"
                animate={{ rotate: 360 }}
                transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
              >
                <ellipse cx="310" cy="310" rx="296" ry="296" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" strokeDasharray="2 14" />
                <circle cx="310" cy="14" r="5" fill="#FF6B00" />
                <circle cx="606" cy="310" r="3.5" fill="#FF9B40" />
              </motion.svg>
            )}
            <motion.div
              initial={{ opacity: 0, y: 60, rotate: reduce ? 0 : 3 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <Phone>
                <HeroPhone />
              </Phone>
            </motion.div>

            {t.hero.chips.map((c, i) => (
              <Chip
                key={i}
                c={c}
                i={i}
                className={cx(
                  i === 0 && "-left-6 top-8 hidden md:flex xl:-left-24",
                  i === 1 && "-right-4 top-20 sm:-right-10 xl:-right-28",
                  i === 2 && "-left-8 bottom-36 hidden sm:flex xl:-left-28",
                  i === 3 && "-right-3 bottom-24 hidden md:flex xl:-right-24",
                  i === 4 && "-left-4 top-1/2 hidden lg:flex xl:-left-32",
                  i === 5 && "-right-6 bottom-2 hidden lg:flex xl:-right-20"
                )}
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* scroll hint */}
      <motion.a
        href="#ecosystem"
        className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-mist lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
      >
        <span className="text-[10px] uppercase tracking-[0.25em]">{t.hero.scroll}</span>
        <motion.span animate={reduce ? {} : { y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
          <ChevronDown size={16} />
        </motion.span>
      </motion.a>
    </section>
  );
}
