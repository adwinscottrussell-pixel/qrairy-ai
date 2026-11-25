import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BarChart3, Check } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

const DATA = {
  0: [58, 62, 60, 70, 74, 72, 80, 86, 84, 92, 98, 104],
  1: [22, 25, 24, 28, 30, 29, 34, 33, 38, 40, 42, 45],
  2: [40, 44, 52, 48, 56, 60, 58, 62, 60, 66, 64, 70],
  3: [10, 12, 11, 14, 16, 18, 17, 20, 22, 24, 26, 28],
  4: [3, 4, 5, 4, 6, 7, 8, 7, 9, 10, 11, 12],
};
const W = 600, H = 200, PAD = 10;

function pathFrom(data) {
  const max = Math.max(...data) * 1.15;
  const step = (W - 2 * PAD) / (data.length - 1);
  const pts = data.map((v, i) => [PAD + i * step, H - PAD - (v / max) * (H - 2 * PAD)]);
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  return { d, pts };
}

function AreaChart({ data }) {
  const reduce = useReducedMotion();
  const { d } = pathFrom(data);
  const area = `${d} L ${W - PAD} ${H - PAD} L ${PAD} ${H - PAD} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" preserveAspectRatio="none" data-testid="analytics-chart">
      <defs>
        <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF6B00" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FF6B00" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="rgba(10,14,23,0.07)" strokeDasharray="3 6" />
      ))}
      <motion.path
        d={area}
        fill="url(#ag)"
        initial={reduce ? {} : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay: 0.4 }}
      />
      <motion.path
        d={d}
        fill="none"
        stroke="#FF6B00"
        strokeWidth="3"
        strokeLinecap="round"
        initial={reduce ? {} : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: "easeOut" }}
      />
    </svg>
  );
}

function LocBars() {
  const rows = [
    { n: "Zentrum", v: 92 },
    { n: "Bahnhof", v: 64 },
    { n: "Wissenschaftsstadt", v: 24 },
  ];
  return (
    <div className="flex h-56 flex-col justify-center gap-6 px-2" data-testid="analytics-chart">
      {rows.map((r, i) => (
        <div key={i}>
          <div className="flex items-center justify-between text-xs font-bold text-navy/60">
            <span>{r.n}</span>
            <span className="text-navy/40">{r.v}%</span>
          </div>
          <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-navy/6">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-orange to-orange-soft"
              initial={{ width: 0 }}
              whileInView={{ width: `${r.v}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const { t } = useLang();
  const [tab, setTab] = useState(0);
  return (
    <Section id="analytics" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.analytics.eyebrow} title={t.analytics.title} accent={t.analytics.accent} sub={t.analytics.sub} />

        <Reveal delay={0.1} className="mt-12">
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar" data-testid="analytics-tabs">
            {t.analytics.tabs.map((tb, i) => (
              <button
                key={i}
                onClick={() => setTab(i)}
                data-testid={`analytics-tab-${i}`}
                className={cx(
                  "min-h-11 shrink-0 rounded-full border px-5 py-2.5 text-[13px] font-bold transition-all duration-300 sm:min-h-0",
                  tab === i ? "border-navy bg-navy text-white shadow-premium" : "border-navy/12 text-navy/55 hover:border-navy/40 hover:text-navy"
                )}
              >
                {tb}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <div className="rounded-[2rem] border border-navy/8 bg-white p-7 shadow-premium">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-bold text-navy/70">
                  <BarChart3 size={16} className="text-orange-deep" /> {t.analytics.chartLabel}
                </span>
                <DemoTag dark={false}>{t.demo}</DemoTag>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                >
                  {tab === 5 ? <LocBars /> : <AreaChart data={DATA[tab]} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>

          <div className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {t.analytics.kpis.map((k, i) => (
              <Reveal key={i} delay={i * 0.05} className={cx(cx(), i === tab && "sm:col-span-2 lg:col-span-1 xl:col-span-2")}>
                <div
                  className={cx(
                    "flex h-full flex-col justify-between rounded-3xl border p-5 transition-all duration-300",
                    i === tab ? "border-orange bg-orange/5 shadow-premium" : "border-navy/8 bg-white shadow-premium"
                  )}
                  data-testid={`analytics-kpi-${i}`}
                >
                  <span className="text-xs font-bold uppercase tracking-wide text-navy/45">{k.t}</span>
                  <span className="mt-2 font-display text-2xl font-semibold tracking-tight">{k.v}</span>
                  <span className={cx("mt-1 text-xs font-bold", k.d.startsWith("−") || k.d.startsWith("-") ? "text-red-500" : "text-emerald-600")}>{k.d}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={0.15}>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2">
            {t.analytics.honesty.map((h, i) => (
              <span key={i} className="flex items-center gap-2 text-xs font-semibold text-navy/50">
                <Check size={13} strokeWidth={3} className="text-orange-deep" /> {h}
              </span>
            ))}
          </div>
        </Reveal>
      </Shell>
    </Section>
  );
}
