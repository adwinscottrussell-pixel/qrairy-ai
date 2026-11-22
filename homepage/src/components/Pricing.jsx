import { Check, Sparkles } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Head, Reveal, Section, Shell, cx } from "./kit";
import { LINKS } from "../links";

export default function Pricing() {
  const { t } = useLang();
  return (
    <Section id="pricing" className="py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.pricing.eyebrow} title={t.pricing.title} sub={t.pricing.sub} align="center" />

        <Reveal delay={0.1}>
          <div className="mx-auto mt-10 flex max-w-3xl items-start gap-4 rounded-3xl border border-orange/30 bg-orange-pale/60 p-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange text-white">
              <Sparkles size={17} />
            </span>
            <div>
              <div className="font-display text-base font-semibold">{t.pricing.freeNote.t}</div>
              <p className="mt-1 text-sm leading-relaxed text-navy/60">{t.pricing.freeNote.d}</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {t.pricing.plans.map((p, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div
                className={cx(
                  "flex h-full flex-col rounded-[2rem] border p-7 transition-all duration-300 hover:-translate-y-1.5",
                  p.hi
                    ? "border-navy bg-navy text-white shadow-[0_32px_64px_-24px_rgba(10,14,23,0.5)]"
                    : "border-navy/10 bg-white shadow-premium"
                )}
                data-testid={`pricing-plan-${i}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold tracking-tight">{p.t}</h3>
                  {p.hi && <span className="rounded-full bg-orange px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">★</span>}
                </div>
                <p className={cx("mt-1 text-xs font-semibold", p.hi ? "text-mist" : "text-navy/50")}>{p.d}</p>
                <div className="mt-5">
                  <span className={cx("inline-flex rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.06em]", p.hi ? "border-orange/40 bg-orange/10 text-orange-soft" : "border-orange-deep/25 bg-orange-pale text-orange-deep")}>
                    {t.pricing.badge}
                  </span>
                </div>
                <ul className="mt-6 flex-1 space-y-3">
                  {p.f.map((f, j) => (
                    <li key={j} className="flex items-start gap-2.5 text-sm font-medium">
                      <span className={cx("mt-0.5 flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full", p.hi ? "bg-orange/20 text-orange" : "bg-orange-pale text-orange-deep")}>
                        <Check size={11} strokeWidth={3.5} />
                      </span>
                      <span className={p.hi ? "text-white/85" : "text-navy/75"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={i === 0 ? LINKS.signup : LINKS.support}
                  data-testid={`pricing-cta-${i}`}
                  className={cx(
                    "mt-8 rounded-full py-3 text-center text-sm font-bold transition-all duration-300 hover:-translate-y-0.5",
                    p.hi ? "bg-orange text-white shadow-glow hover:bg-orange-soft" : "border border-navy/15 text-navy hover:border-orange hover:text-orange-deep"
                  )}
                >
                  {p.cta}
                </a>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-navy/45">{t.pricing.noPayment}</p>
      </Shell>
    </Section>
  );
}
