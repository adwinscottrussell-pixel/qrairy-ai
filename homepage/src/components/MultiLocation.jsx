import { Building2, ChevronRight, MapPin, ShieldCheck, TrendingUp } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

const BARS = [
  [40, 55, 45, 70, 62, 80],
  [30, 42, 38, 52, 48, 58],
  [18, 24, 20, 30, 26, 34],
];

export default function MultiLocation() {
  const { t } = useLang();
  return (
    <Section id="multi" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head dark eyebrow={t.multi.eyebrow} title={t.multi.title} accent={t.multi.accent} sub={t.multi.sub} />

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            {t.multi.features.map((f, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <div className="h-full rounded-3xl border border-white/8 bg-cardd/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange/40">
                  <div className="font-display text-base font-semibold">{f.t}</div>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{f.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          {/* dashboard mock */}
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-b from-cardd2 to-cardd">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange text-white">
                    <Building2 size={16} />
                  </span>
                  <span className="text-sm font-bold">{t.multi.ui.title}</span>
                </div>
                <DemoTag>{t.demoTag}</DemoTag>
              </div>
              <div className="space-y-3 p-6" data-testid="multi-location-dashboard">
                {t.multi.ui.locs.map((l, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-white/8 bg-white/[0.03] p-4 transition-colors hover:border-orange/30">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/6 text-mist">
                      <MapPin size={16} />
                    </span>
                    <div className="min-w-0 flex-1 basis-32">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="truncate text-sm font-bold">{l.n}</span>
                        <span className={cx("rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide", l.st === 0 ? "bg-emerald-400/15 text-emerald-400" : "bg-amber-400/15 text-amber-400")}>
                          {l.st === 0 ? t.multi.ui.published : t.multi.ui.draft}
                        </span>
                      </div>
                      <div className="text-xs text-mist">{l.city}</div>
                    </div>
                    <div className="hidden items-end gap-1 sm:flex">
                      {BARS[i].map((h, j) => (
                        <span key={j} className={cx("w-1.5 rounded-full", i === 0 ? "bg-orange" : "bg-white/20")} style={{ height: `${h * 0.36}px` }} />
                      ))}
                    </div>
                    <div className="ml-auto text-right">
                      <div className="font-display text-lg font-semibold leading-none text-white">{l.kpi}</div>
                      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] font-semibold text-mist">
                        <TrendingUp size={10} className="text-orange" /> {t.multi.ui.visits}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between border-t border-white/8 px-6 py-4">
                <span className="flex items-center gap-2 text-xs font-semibold text-mist">
                  <ShieldCheck size={14} className="text-orange" /> {t.multi.ui.roles}
                </span>
                <ChevronRight size={16} className="text-white/30" />
              </div>
            </div>
            <p className="mt-4 text-xs text-mist">{t.multi.note}</p>
          </Reveal>
        </div>
      </Shell>
    </Section>
  );
}
