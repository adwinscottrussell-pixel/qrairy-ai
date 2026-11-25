import { Check, Clock3, ShieldCheck, Users, Wallet, X } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Reveal, Section, Shell, cx } from "./kit";

const ST = [
  { c: "bg-emerald-100 text-emerald-700", i: Check },
  { c: "bg-amber-100 text-amber-700", i: Clock3 },
  { c: "bg-navy/8 text-navy/50", i: X },
];

export default function Subscribers() {
  const { t } = useLang();
  return (
    <Section id="subscribers" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.subs.eyebrow} title={t.subs.title} accent={t.subs.accent} sub={t.subs.sub} />

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* table */}
          <Reveal>
            <div className="h-full overflow-hidden rounded-[2rem] border border-navy/8 bg-white shadow-premium">
              <div className="flex items-center justify-between border-b border-navy/8 px-7 py-5">
                <h3 className="font-display text-lg font-semibold tracking-tight">{t.subs.tableTitle}</h3>
                <span className="flex items-center gap-2 text-xs font-bold text-navy/45">
                  <Users size={14} className="text-orange-deep" /> 4
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm" data-testid="subscribers-table">
                  <thead>
                    <tr className="text-[10px] uppercase tracking-[0.06em] text-navy/40">
                      {t.subs.cols.map((c) => (
                        <th key={c} className="px-7 py-3 font-semibold">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.subs.rows.map((r, i) => {
                      const s = ST[r.st];
                      const SIcon = s.i;
                      return (
                        <tr key={i} className="border-t border-navy/6 transition-colors hover:bg-paper">
                          <td className="px-7 py-4">
                            <span className="flex items-center gap-3">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-pale font-display text-xs font-bold text-orange-deep">
                                {r.n.slice(0, 1)}
                              </span>
                              <span className="font-bold">{r.n}</span>
                            </span>
                          </td>
                          <td className="px-7 py-4">
                            <span className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold", s.c)}>
                              <SIcon size={11} strokeWidth={3} /> {t.subs.statuses[r.st]}
                            </span>
                          </td>
                          <td className="px-7 py-4 text-navy/60">{r.src}</td>
                          <td className="px-7 py-4 text-navy/45">{r.d}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-navy/8 px-7 py-4">
                {t.subs.gdpr.map((g, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-[11px] font-bold text-navy/60">
                    <ShieldCheck size={12} className="text-orange-deep" /> {g}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* insights */}
          <div className="space-y-6">
            <Reveal delay={0.1}>
              <div className="rounded-[2rem] bg-navy p-8 text-white">
                <h3 className="font-display text-xl font-semibold tracking-tight">{t.subs.insightsTitle}</h3>
                <div className="mt-6 space-y-4" data-testid="subscriber-insights">
                  {t.subs.insights.map((s, i) => (
                    <div key={i} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                      <span className="min-w-0 flex-1 break-words text-sm font-semibold text-mist">{s.t}</span>
                      <span className="max-w-[40%] text-right font-display text-lg font-semibold text-orange sm:max-w-none">{s.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="flex items-start gap-3 rounded-3xl border border-navy/8 bg-white p-6 shadow-premium">
                <Wallet size={18} className="mt-0.5 shrink-0 text-orange-deep" />
                <p className="text-xs leading-relaxed text-navy/55">{t.subs.note}</p>
              </div>
            </Reveal>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
