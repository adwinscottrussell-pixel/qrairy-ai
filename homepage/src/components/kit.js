import { motion, useReducedMotion } from "framer-motion";

export const cx = (...c) => c.filter(Boolean).join(" ");

/* ---------- Photo (local responsive WebP from ../media) ---------- */
// img: { src, srcSet } from MEDIA. sizes: rendered CSS width of the slot. priority: above-the-fold image.
export function Photo({ img, sizes, alt = "", className = "", priority = false }) {
  if (!img) return null;
  return (
    <img
      src={img.src}
      srcSet={img.srcSet}
      sizes={sizes}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
    />
  );
}

/* ---------- Logo ---------- */
export function Mark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#0A0E17" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
      <rect x="12" y="12" width="16" height="16" rx="5" fill="#FFFFFF" />
      <rect x="36" y="12" width="16" height="16" rx="5" fill="#FFFFFF" />
      <rect x="12" y="36" width="16" height="16" rx="5" fill="#FFFFFF" />
      <rect x="36" y="36" width="16" height="16" rx="5" fill="#FF6B00" />
    </svg>
  );
}

export function Logo({ dark = true, className = "" }) {
  return (
    <a href="#top" className={cx("flex items-center gap-2.5 group", className)} data-testid="qraivy-logo" aria-label="QRAIVY home">
      <span className="transition-transform duration-300 group-hover:rotate-6">
        <Mark />
      </span>
      <span
        className={cx(
          "font-display font-extrabold tracking-tight text-xl leading-none",
          dark ? "text-white" : "text-navy"
        )}
      >
        QR<span className="text-orange">AI</span>VY
      </span>
    </a>
  );
}

/* ---------- Scroll reveal ---------- */
export function Reveal({ children, delay = 0, y = 28, className = "", once = true }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- Section scaffolding ---------- */
export function Section({ id, dark = false, className = "", children }) {
  return (
    <section id={id} className={cx("relative scroll-mt-20", dark ? "bg-navy text-white" : "bg-paper text-navy", className)}>
      {children}
    </section>
  );
}

export function Shell({ className = "", children }) {
  return <div className={cx("relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12", className)}>{children}</div>;
}

export function Eyebrow({ children, dark = false }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.08em]",
        dark ? "text-orange-soft" : "text-orange-deep"
      )}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-orange" />
      {children}
    </span>
  );
}

export function Head({ dark = false, eyebrow, title, accent, sub, align = "left", className = "" }) {
  return (
    <div className={cx("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <Reveal>
        <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
          {title} {accent && <span className="text-orange">{accent}</span>}
        </h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.16}>
          <p className={cx("mt-5 max-w-2xl text-base leading-relaxed sm:text-lg", align === "center" && "mx-auto", dark ? "text-mist" : "text-navy/65")}>
            {sub}
          </p>
        </Reveal>
      )}
    </div>
  );
}

/* ---------- Buttons ---------- */
export function Btn({ children, variant = "primary", href = "#", onClick, testid, className = "", small = false, dark = true }) {
  const base = cx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0",
    small ? "px-5 py-2.5 text-sm" : "px-7 py-3.5 text-[15px]",
    className
  );
  const styles = {
    primary: "bg-orange text-white shadow-glow hover:bg-orange-soft",
    ghost: cx("border", dark ? "border-white/20 text-white hover:border-orange hover:text-orange" : "border-navy/15 text-navy hover:border-orange-deep hover:text-orange-deep"),
  };
  const style = variant === "primary" ? styles.primary : styles.ghost;
  return (
    <a href={href} onClick={onClick} data-testid={testid} className={cx(base, style)}>
      {children}
    </a>
  );
}

/* ---------- Demo tag ---------- */
export function DemoTag({ dark = true, children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-medium uppercase tracking-[0.08em]",
        dark ? "border-orange/30 bg-orange/10 text-orange-soft" : "border-orange-deep/30 bg-orange-pale text-orange-deep"
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange" />
      </span>
      {children}
    </span>
  );
}

/* ---------- Phone mockup ---------- */
export function Phone({ children, className = "", screenClass = "bg-white" }) {
  return (
    <div className={cx("relative w-[280px] shrink-0 sm:w-[300px]", className)}>
      <div className="relative rounded-[3rem] border border-white/15 bg-[#10141f] p-[10px] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.65)]">
        <div className={cx("relative overflow-hidden rounded-[2.4rem]", screenClass)}>
          {/* status bar */}
          <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-current">
            <span>9:41</span>
            <span className="absolute left-1/2 top-2.5 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <svg width="14" height="10" viewBox="0 0 16 12" fill="currentColor"><rect x="0" y="7" width="3" height="5" rx="1" /><rect x="4.5" y="4.5" width="3" height="7.5" rx="1" /><rect x="9" y="2" width="3" height="10" rx="1" /></svg>
              <svg width="20" height="10" viewBox="0 0 24 12" fill="none"><rect x="0.5" y="0.5" width="19" height="11" rx="3.5" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="14" height="8" rx="2" fill="currentColor" /><path d="M21.5 4v4c1-.3 1.5-.9 1.5-2s-.5-1.7-1.5-2z" fill="currentColor" opacity="0.4" /></svg>
            </span>
          </div>
          {children}
          {/* home indicator */}
          <div className="absolute bottom-1.5 left-1/2 z-20 h-1 w-24 -translate-x-1/2 rounded-full bg-current opacity-30" />
        </div>
      </div>
    </div>
  );
}

/* ---------- QR mock (deterministic pattern) ---------- */
export function QR({ size = 64, dark = "#0A0E17" }) {
  const cells = [];
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let y = 0; y < 12; y++)
    for (let x = 0; x < 12; x++) {
      const corner = (x < 3 && y < 3) || (x > 8 && y < 3) || (x < 3 && y > 8);
      if (corner ? (x % 3 === 1 && y % 3 === 1) || x === 0 || y === 0 || x === 2 || y === 2 || x === 11 || y === 11 || x === 9 || y === 9 || x === 10 || y === 10 : rnd() > 0.52)
        cells.push(<rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="3.4" height="3.4" fill={dark} />);
    }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {cells}
      <rect x="18" y="18" width="12" height="12" rx="2" fill="#fff" />
      <rect x="21" y="21" width="6" height="6" rx="1" fill={dark} />
    </svg>
  );
}
