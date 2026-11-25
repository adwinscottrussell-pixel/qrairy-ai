import { LayoutTemplate, PanelsTopLeft, TrendingUp, Users } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Btn, Head, Reveal, Section, Shell } from "./kit";
import { LINKS } from "../links";

const ICONS = [LayoutTemplate, PanelsTopLeft, Users, TrendingUp];

export default function HowItWorks() {
  const { t } = useLang();
  return (
    <Section id="how" dark className="grain overflow-hidden py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-orange/8 blur-[130px]" />
      <Shell>
        <Head dark eyebrow={t.how.eyebrow} title={t.how.title} sub={t.how.sub} align="center" className="mx-auto" />
        <div className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-orange/40 to-transparent lg:block" />
          {t.how.steps.map((s, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={i} delay={i * 0.12}>
                <div className="group relative text-center lg:text-left">
                  <div className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-orange/35 bg-cardd2 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-glow lg:mx-0">
                    <Icon size={24} className="text-orange" strokeWidth={1.8} />
                    <span className="absolute -right-2.5 -top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-orange text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold tracking-tight">{s.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{s.d}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.3} className="mt-14 flex justify-center">
          <Btn href={LINKS.signup} testid="how-cta">{t.how.cta}</Btn>
        </Reveal>
      </Shell>
    </Section>
  );
}
