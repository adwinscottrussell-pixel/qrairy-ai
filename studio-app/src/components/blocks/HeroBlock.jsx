import { useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import { Instagram, Youtube, Music2, AudioLines, Cloud, ArrowDown } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { fontCss } from "../../data/blocksRegistry";
import { EASE, smoothScrollTo } from "../../lib/utils";
import MaskLines from "../MaskLines";
import { useTx, Marquee } from "./shared";
import { isAiStarterPhoto, AI_LABEL } from "../../lib/nativePage";

const SOCIALS = [
  { key: "instagram", icon: Instagram, url: "https://instagram.com" },
  { key: "tiktok", icon: Music2, url: "https://tiktok.com" },
  { key: "youtube", icon: Youtube, url: "https://youtube.com" },
  { key: "spotify", icon: AudioLines, url: "https://open.spotify.com" },
  { key: "soundcloud", icon: Cloud, url: "https://soundcloud.com" },
];

const OVERLAYS = {
  sunset:
    "linear-gradient(180deg, rgba(18,12,8,0.06) 20%, rgba(24,10,4,0.42) 62%, rgba(18,12,8,0.86) 100%), radial-gradient(120% 60% at 50% 100%, rgba(255,106,0,0.28), transparent 65%)",
  dim: "rgba(10,6,3,0.42)",
  none: "transparent",
};

const ALIGN = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

export default function HeroBlock({ block }) {
  const t = useTx();
  const { blocks, lang } = usePage();
  const c = block.content;

  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yImg = useTransform(scrollYProgress, [0, 1], [0, 64]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(my, { stiffness: 90, damping: 16 });
  const rotY = useSpring(mx, { stiffness: 90, damping: 16 });

  const onTilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 5);
    my.set(((e.clientY - r.top) / r.height - 0.5) * -5);
  };
  const resetTilt = () => {
    mx.set(0);
    my.set(0);
  };

  const nameFont = fontCss(c.fontKey);
  const nameStyle = {
    fontFamily: nameFont,
    fontSize: `min(${c.nameSize}px, ${(c.nameSize / 5.4).toFixed(1)}vw)`,
    lineHeight: 0.94,
    letterSpacing: c.fontKey === "unbounded" ? "-0.02em" : "-0.015em",
  };

  const scrollToTarget = () => {
    const target = blocks.find((b) => b.type === c.ctaTarget);
    if (target) smoothScrollTo(document.getElementById(target.id));
  };

  const socialsOn = SOCIALS.filter((s) => c.socials?.[s.key]);
  const bgTone =
    c.bgTone === "surface"
      ? { background: "var(--qr-surface)" }
      : c.bgTone === "gradient"
      ? { background: "linear-gradient(165deg, rgba(255,106,0,0.16), var(--qr-bg) 60%)" }
      : {};

  const Image = ({ rounded = "" }) => (
    <motion.div
      className={`absolute inset-0 overflow-hidden ${rounded}`}
      style={{ y: yImg, rotateX: block.variant === "spotlight" ? rotX : 0, rotateY: block.variant === "spotlight" ? rotY : 0, transformPerspective: 900 }}
      onMouseMove={block.variant === "spotlight" ? onTilt : undefined}
      onMouseLeave={block.variant === "spotlight" ? resetTilt : undefined}
      data-testid="hero-image"
    >
      {c.portrait ? <motion.img
        src={c.portrait}
        alt={t(c.name)}
        className="w-full h-full object-cover will-change-transform"
        style={{ objectPosition: `50% ${c.focusY}%` }}
        initial={{ scale: 1.16, opacity: 0.4 }}
        animate={{ scale: (c.zoom || 100) / 100, opacity: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
      /> : null}
      <div className="absolute inset-0" style={{ background: OVERLAYS[c.overlay] || "transparent" }} />
      {/* E4B review: QRAIVY starter photos are AI-generated and always labelled (never on the demo's photos) */}
      {isAiStarterPhoto(c.portrait) ? (
        <span className="absolute top-3 right-3 rounded-full bg-black/55 backdrop-blur px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] text-white/90" data-testid="ai-label">
          {AI_LABEL}
        </span>
      ) : null}
    </motion.div>
  );

  const SocialsRow = ({ light = true }) => (
    <div className={`flex items-center gap-2 ${light ? "" : ""}`}>
      {socialsOn.map((s) => (
        <a
          key={s.key}
          href={s.url}
          target="_blank"
          rel="noreferrer"
          aria-label={s.key}
          data-testid={`hero-social-${s.key}`}
          className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all duration-300 hover:-translate-y-0.5 ${
            light
              ? "border-white/25 bg-black/30 backdrop-blur text-white hover:bg-qr-sun hover:text-black hover:border-qr-sun"
              : "border-line bg-qr-surface text-qr-ink hover:bg-qr-sun hover:text-black"
          }`}
        >
          <s.icon className="w-4 h-4" />
        </a>
      ))}
    </div>
  );

  const Cta = ({ light = true }) => !t(c.ctaLabel) ? null : (
    <button
      onClick={scrollToTarget}
      data-testid="hero-cta"
      className="group inline-flex items-center gap-2.5 rounded-full bg-qr-sun text-black pl-6 pr-5 py-3 text-sm font-semibold tracking-tight shadow-[0_10px_30px_rgba(255,106,0,0.35)] transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
    >
      {t(c.ctaLabel)}
      <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" />
    </button>
  );

  const Eyebrow = ({ light = true }) => !t(c.eyebrow) ? null : (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] ${
        light ? "bg-black/35 backdrop-blur border border-white/15 text-white/90" : "border border-line bg-qr-surface text-qr-dim"
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-qr-sun pulse-dot" />
      {t(c.eyebrow)}
    </div>
  );

  if (block.variant === "spotlight") {
    return (
      <section ref={ref} style={bgTone} className="relative overflow-hidden">
        <div className="relative" style={{ height: "min(88svh, 760px)" }}>
          <Image />
          <div className="absolute inset-x-0 bottom-0 px-5 sm:px-6 pb-9 flex flex-col gap-4" data-testid="hero-content">
            <motion.div
              className={`flex flex-col gap-4 ${ALIGN[c.align]}`}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}
            >
              <Eyebrow />
              <h1 style={nameStyle} className={`font-semibold uppercase flex flex-col ${ALIGN[c.align].split(" ")[0]}`}>
                <MaskLines text={t(c.name)} delay={0.12} />
              </h1>
              <p className="font-display italic text-lg sm:text-xl text-white/85 max-w-[24ch]">{t(c.headline)}</p>
              <p className="text-[13px] sm:text-sm leading-relaxed text-white/70 max-w-[44ch]">{t(c.bio)}</p>
              <div className={`flex flex-wrap items-center gap-4 pt-1 ${ALIGN[c.align].split(" ")[0] === "items-center" ? "justify-center" : ALIGN[c.align].split(" ")[0] === "items-end" ? "justify-end" : ""}`}>
                <SocialsRow />
                <Cta />
              </div>
            </motion.div>
          </div>
        </div>
        <Marquee items={(c.marquee?.[lang] || c.marquee?.en || []).slice(0, 6)} />
      </section>
    );
  }

  if (block.variant === "poster") {
    return (
      <section style={bgTone} className="relative overflow-hidden">
        <div className="px-4 sm:px-6 pt-5">
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden border border-line">
            <Image />
            <div className="absolute top-4 left-4"><Eyebrow /></div>
          </div>
        </div>
        <motion.div
          className={`px-5 sm:px-6 pt-7 pb-9 flex flex-col gap-4 ${ALIGN[c.align]}`}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
          data-testid="hero-content"
        >
          <h1 style={nameStyle} className="font-semibold uppercase">
            <MaskLines text={t(c.name)} delay={0.1} />
          </h1>
          <p className="font-display italic text-lg sm:text-xl text-qr-ink/85">{t(c.headline)}</p>
          <p className="text-[13px] sm:text-sm leading-relaxed text-qr-dim max-w-[46ch]">{t(c.bio)}</p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <SocialsRow light={false} />
            <Cta />
          </div>
        </motion.div>
        <Marquee items={(c.marquee?.[lang] || c.marquee?.en || []).slice(0, 6)} />
      </section>
    );
  }

  return (
    <section style={bgTone} className="relative overflow-hidden">
      <div className="px-4 sm:px-6 pt-5">
        <div className="relative aspect-square rounded-[2rem] overflow-hidden border border-line">
          <Image />
          <div className="absolute top-4 left-4"><Eyebrow /></div>
        </div>
      </div>
      <motion.div
        className={`px-5 sm:px-6 pt-7 pb-9 flex flex-col gap-4 ${ALIGN[c.align]}`}
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        data-testid="hero-content"
      >
        <h1 style={nameStyle} className="font-semibold uppercase">
          <MaskLines text={t(c.name)} delay={0.1} />
        </h1>
        <p className="font-display italic text-lg sm:text-xl text-qr-ink/85">{t(c.headline)}</p>
        <p className="text-[13px] sm:text-sm leading-relaxed text-qr-dim max-w-[46ch]">{t(c.bio)}</p>
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <SocialsRow light={false} />
          <Cta />
        </div>
      </motion.div>
      <Marquee items={(c.marquee?.[lang] || c.marquee?.en || []).slice(0, 6)} />
    </section>
  );
}

