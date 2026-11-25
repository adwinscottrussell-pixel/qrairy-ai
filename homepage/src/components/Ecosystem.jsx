import { MousePointerClick, Repeat, Smartphone, Wallet, Gift } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Btn, Head, Reveal, Section, Shell } from "./kit";

const ICONS = [Smartphone, MousePointerClick, Wallet, Gift, Repeat];

export default function Ecosystem() {
  const { t } = useLang();
  return (
    <Section id="ecosystem" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.eco.eyebrow} title={t.eco.title} accent={t.eco.accent} sub={t.eco.sub} />
        <div className="relative mt-16">
          {/* connector line desktop */}
          <div className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-orange/50 to-transparent lg:block" />
          <div className="absolute bottom-4 left-9 top-4 w-px bg-gradient-to-b from-orange/50 via-orange/25 to-transparent lg:hidden" />
          <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
            {t.eco.stages.map((s, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={i} delay={i * 0.1} className="relative">
                  <div className="group flex gap-5 lg:flex-col lg:gap-0">
                    <div className="relative z-10 flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-3xl border border-navy/8 bg-white shadow-premium transition-all duration-300 group-hover:-translate-y-1 group-hover:border-orange/40">
                      <Icon size={26} className="text-orange-deep" strokeWidth={1.8} />
                      <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-navy text-[10px] font-bold text-orange">
                        {s.k}
                      </span>
                    </div>
                    <div className="lg:mt-6">
                      <h3 className="font-display text-lg font-semibold leading-snug tracking-tight sm:text-xl">{s.t}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-navy/60">{s.d}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
        <Reveal delay={0.2} className="mt-14">
          <Btn href="#how" variant="ghost" testid="ecosystem-cta">{t.eco.cta}</Btn>
        </Reveal>
      </Shell>
    </Section>
  );
}
