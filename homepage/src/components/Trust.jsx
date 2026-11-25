import { BellRing, Database, FileCheck, KeyRound, ScrollText, ShieldCheck, Trash2 } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Head, Reveal, Section, Shell } from "./kit";

const ICONS = [ShieldCheck, BellRing, KeyRound, Database, Trash2, ScrollText];

export default function Trust() {
  const { t } = useLang();
  return (
    <Section dark className="grain py-12 sm:py-24 lg:py-28">
      <Shell>
        <Head dark eyebrow={t.trust.eyebrow} title={t.trust.title} sub={t.trust.sub} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.trust.items.map((it, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal key={i} delay={i * 0.06}>
                <div className="group flex h-full items-start gap-4 rounded-3xl border border-white/8 bg-cardd/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-orange/40">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange/12 text-orange transition-colors duration-300 group-hover:bg-orange group-hover:text-white">
                    <Icon size={18} />
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold">{it.t}</div>
                    <p className="mt-1.5 text-sm leading-relaxed text-mist">{it.d}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal delay={0.2}>
          <p className="mt-8 text-xs text-mist">{t.trust.note}</p>
        </Reveal>
      </Shell>
    </Section>
  );
}
