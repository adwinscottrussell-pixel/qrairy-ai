import { BadgePercent, BarChart3, QrCode, Stamp, Wallet } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Btn, DemoTag, Head, Phone, Reveal, Section, Shell, cx } from "./kit";

// HP3.6B: global customer-retention section (replaces the former StadtPocket section, same position).
// Shows only capabilities that exist today: smart pages, Wallet passes, digital stamp cards, offers on
// the smart page and visit/scan analytics. No photos; the phone shows a fictional demo customer view.

function CustomerPhone({ t }) {
  const ph = t.retention.phone;
  const stamps = 8;
  const filled = 5;
  return (
    <div className="flex h-full min-h-[520px] flex-col bg-paper px-4 pb-8 pt-12 text-navy">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-display text-[15px] font-semibold">{ph.brand}</div>
          <div className="text-[9px] font-semibold text-navy/45">{ph.welcome}</div>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange text-white">
          <QrCode size={15} />
        </span>
      </div>

      {/* pass card */}
      <div className="mt-4 rounded-2xl bg-navy p-4 text-white shadow-chip">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-semibold uppercase tracking-[0.08em] text-white/60">{ph.passLabel}</span>
          <Wallet size={13} className="text-orange" />
        </div>
        <div className="mt-2 font-display text-[15px] font-semibold">{ph.brand}</div>
        <div className="mt-3 grid grid-cols-8 gap-1">
          {Array.from({ length: stamps }).map((_, i) => (
            <span key={i} className={cx("h-2 rounded-full", i < filled ? "bg-orange" : "bg-white/15")} />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between text-[9px] text-white/70">
          <span>{ph.progress}</span>
          <span>{ph.reward}</span>
        </div>
      </div>

      {/* offer on the smart page */}
      <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-navy/6 bg-white p-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-pale text-orange-deep">
          <BadgePercent size={14} />
        </span>
        <div className="flex-1">
          <div className="text-[9px] font-semibold uppercase tracking-[0.06em] text-navy/45">{ph.offerLabel}</div>
          <div className="text-[11px] font-bold">{ph.offer}</div>
        </div>
      </div>

      {/* returning-visit summary */}
      <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-navy/6 bg-white p-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy/5 text-navy/60">
          <Stamp size={14} />
        </span>
        <div className="flex-1 text-[11px] font-bold">{ph.lastVisit}</div>
      </div>

      <div className="mt-auto rounded-full bg-orange px-4 py-2.5 text-center text-[11px] font-bold text-white">{ph.cta}</div>
    </div>
  );
}

export default function Retention() {
  const { t } = useLang();
  const r = t.retention;
  const icons = [QrCode, Wallet, Stamp, BadgePercent, BarChart3];
  return (
    <Section id="retention" className="overflow-hidden py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={r.eyebrow} title={r.title} accent={r.accent} sub={r.sub} />

        <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div className="min-w-0">
            <ol className="grid gap-4 sm:grid-cols-2">
              {r.steps.map((s, i) => {
                const Icon = icons[i];
                return (
                  <li key={i} className={cx(i === r.steps.length - 1 && r.steps.length % 2 === 1 && "sm:col-span-2")}>
                    <Reveal delay={i * 0.06} className="h-full">
                      <div className="h-full rounded-3xl border border-navy/8 bg-white p-5 shadow-premium transition-all duration-300 hover:-translate-y-1 hover:border-orange/40">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-pale text-orange-deep">
                            <Icon size={16} />
                          </span>
                          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-navy/40">0{i + 1}</span>
                        </div>
                        <div className="mt-3 text-sm font-bold">{s.t}</div>
                        <p className="mt-1 text-xs leading-relaxed text-navy/55">{s.d}</p>
                      </div>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
            <Reveal delay={0.2}>
              <p className="mt-6 text-xs leading-relaxed text-navy/50">{r.note}</p>
            </Reveal>
            <Reveal delay={0.26} className="mt-7">
              <Btn href="#how" variant="ghost" dark={false} testid="retention-cta">
                {r.cta}
              </Btn>
            </Reveal>
          </div>

          <div className="relative flex justify-center">
            <Reveal>
              <div className="flex flex-col items-center">
                <Phone screenClass="bg-paper">
                  <CustomerPhone t={t} />
                </Phone>
                <div className="mt-5">
                  <DemoTag dark={false}>{t.demo}</DemoTag>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
