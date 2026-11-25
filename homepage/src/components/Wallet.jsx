import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, MapPin, RefreshCw, ShieldCheck } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, QR, Reveal, Section, Shell, cx } from "./kit";

const COLORS = {
  coffee: { bg: "#3B2A1E", band: "#8B5E3C" },
  restaurant: { bg: "#2A130C", band: "#C2551D" },
  bakery: { bg: "#3A2A12", band: "#D98E4A" },
  salon: { bg: "#241A2E", band: "#8A5C9E" },
  retail: { bg: "#0E2624", band: "#2E9E94" },
  creator: { bg: "#0D0F18", band: "#FF6B00" },
};

function PassCard({ pass, platform, labels }) {
  const c = COLORS[pass.id];
  const isApple = platform === "apple";
  const stampDots = pass.stamps != null && (
    <div className="mt-3 flex items-center gap-1.5">
      {[...Array(pass.goal)].map((_, i) => (
        <span key={i} className={cx("h-2 flex-1 rounded-full", i < pass.stamps ? (isApple ? "bg-white" : c.band) : isApple ? "bg-white/20" : "bg-navy/15")} />
      ))}
    </div>
  );
  return (
    <motion.div
      key={`${pass.id}-${platform}`}
      initial={{ opacity: 0, y: 26, scale: 0.96, rotate: isApple ? 1 : -1 }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, y: -26, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cx(
        "relative mx-auto aspect-[1.7/1] w-full max-w-[440px] overflow-hidden rounded-3xl shadow-chip",
        isApple ? "text-white" : "border border-navy/10 bg-white text-navy"
      )}
      style={!isApple ? { borderTop: `10px solid ${c.band}` } : { background: c.bg }}
      data-testid="wallet-pass-card"
    >
      {isApple && (
        <div className="flex h-10 items-center justify-between px-5" style={{ background: c.band }}>
          <span className="text-[10px] font-bold uppercase tracking-widest text-white/90">Store Card</span>
          <span className="text-[10px] font-semibold text-white/70">····{pass.goal}826</span>
        </div>
      )}
      <div className={cx("flex h-full flex-col p-5", isApple && "pt-4")}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-xs font-bold text-white"
              style={{ background: isApple ? "rgba(255,255,255,0.14)" : c.band }}
            >
              {pass.brand.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div className="text-[14px] font-bold leading-tight">{pass.brand}</div>
              <div className={cx("text-[10px] font-semibold uppercase tracking-wider", isApple ? "text-white/55" : "text-navy/45")}>
                {pass.type}
              </div>
            </div>
          </div>
          <span className={cx("flex h-9 w-9 items-center justify-center rounded-full", isApple ? "bg-white/10" : "bg-navy/5")}>
            <QR size={26} dark={isApple ? "#fff" : "#0A0E17"} />
          </span>
        </div>

        {stampDots}

        <div className={cx("mt-auto flex items-end justify-between", pass.stamps == null && "pt-4")}>
          <div>
            <div className={cx("text-[10px] font-semibold uppercase tracking-wider", isApple ? "text-white/55" : "text-navy/45")}>
              {pass.member}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-bold">
              <ShieldCheck size={13} className="text-orange" />
              {pass.perk}
            </div>
          </div>
          <span className={cx("flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-bold", isApple ? "bg-white/10 text-white/80" : "bg-navy/5 text-navy/60")}>
            {isApple ? <RefreshCw size={9} /> : <MapPin size={9} />}
            {isApple ? "Updates" : "Near you*"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function Wallet() {
  const { t } = useLang();
  const [platform, setPlatform] = useState("apple");
  const [passIdx, setPassIdx] = useState(0);
  const pass = t.wallet.passes[passIdx];

  return (
    <Section id="wallet" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.wallet.eyebrow} title={t.wallet.title} accent={t.wallet.accent} sub={t.wallet.sub} />

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
          {/* features */}
          <div className="order-2 grid gap-4 sm:grid-cols-2 lg:order-1">
            {t.wallet.features.map((f, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="h-full rounded-3xl border border-navy/8 bg-white p-6 shadow-premium transition-all duration-300 hover:-translate-y-1 hover:border-orange/40">
                  <div className="font-display text-base font-semibold leading-snug">{f.t}</div>
                  <p className="mt-2 text-sm leading-relaxed text-navy/60">{f.d}</p>
                </div>
              </Reveal>
            ))}
            <p className="col-span-full mt-2 text-xs leading-relaxed text-navy/45">* {t.wallet.disclaimer}</p>
          </div>

          {/* pass showcase */}
          <div className="order-1 rounded-[2rem] bg-navy p-6 sm:p-10 lg:order-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex rounded-full border border-white/15 bg-white/5 p-1" data-testid="wallet-platform-toggle">
                {["apple", "google"].map((p) => (
                  <button
                    key={p}
                    data-testid={`wallet-platform-${p}`}
                    onClick={() => setPlatform(p)}
                    className={cx(
                      "min-h-11 rounded-full px-4 py-2 text-xs font-bold transition-all duration-300 sm:min-h-0",
                      platform === p ? "bg-orange text-white" : "text-white/60 hover:text-white"
                    )}
                  >
                    {p === "apple" ? t.wallet.apple : t.wallet.google}
                  </button>
                ))}
              </div>
              <DemoTag>{t.demoTag}</DemoTag>
            </div>

            <div className="mt-8">
              <AnimatePresence mode="wait">
                <PassCard pass={pass} platform={platform} labels={t.wallet} />
              </AnimatePresence>
            </div>

            <div className="mt-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar" data-testid="wallet-pass-list">
              {t.wallet.passes.map((p, i) => (
                <button
                  key={p.id}
                  data-testid={`wallet-pass-${p.id}`}
                  onClick={() => setPassIdx(i)}
                  className={cx(
                    "min-h-11 shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300 sm:min-h-0",
                    i === passIdx ? "border-orange bg-orange/15 text-orange" : "border-white/12 text-white/60 hover:border-white/30 hover:text-white"
                  )}
                >
                  {p.brand}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
