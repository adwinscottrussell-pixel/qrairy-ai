import { CalendarDays, Compass, MapPin, Percent, Store, Users } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { DemoTag, Head, Phone, Reveal, Section, Shell } from "./kit";
import { MEDIA } from "../media";

function StadtPhone({ t }) {
  const sp = t.stadt.phone;
  return (
    <div className="flex h-full flex-col bg-white text-navy">
      <div className="relative shrink-0 px-4 pt-12">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-[15px] font-semibold">{sp.title}</div>
            <div className="text-[9px] font-semibold text-navy/45">{t.stadt.city}</div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-orange text-white">
            <Compass size={15} />
          </span>
        </div>
        <div className="mt-3 flex gap-1.5">
          {sp.tabs.map((tab, i) => (
            <span key={i} className={i === 0 ? "rounded-full bg-navy px-3 py-1 text-[9px] font-bold text-white" : "rounded-full bg-navy/6 px-3 py-1 text-[9px] font-bold text-navy/50"}>
              {tab}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 flex-1 space-y-2 px-4 pb-6">
        <div className="relative h-24 overflow-hidden rounded-2xl">
          <img src={MEDIA.cityLamp} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
          <span className="absolute bottom-2.5 left-3 text-[11px] font-bold text-white">{sp.tabs[0]}</span>
        </div>
        <div className="space-y-1.5">
          {sp.offers.map((o, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl border border-navy/6 bg-paper p-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-pale text-orange-deep">
                <Percent size={13} />
              </span>
              <span className="flex-1 text-[10px] font-bold">{o}</span>
              <MapPin size={11} className="text-navy/30" />
            </div>
          ))}
        </div>
        <div className="space-y-1.5">
          {sp.events.map((e, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl border border-navy/6 bg-paper p-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy/5 text-navy/60">
                <CalendarDays size={13} />
              </span>
              <span className="flex-1 text-[10px] font-bold">{e}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-dashed border-orange/50 bg-orange/5 px-3 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-orange" />
          <span className="text-[9px] font-bold text-orange-deep">{sp.concierge}</span>
        </div>
      </div>
    </div>
  );
}

export default function StadtPocket() {
  const { t } = useLang();
  const fIcons = [MapPin, Percent, Store, Users, CalendarDays, Compass];
  return (
    <Section id="stadtpocket" className="overflow-hidden py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.stadt.eyebrow} title={t.stadt.title} accent={t.stadt.accent} sub={t.stadt.sub} />

        <div className="mt-14 grid items-center gap-14 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
                <MapPin size={11} className="text-orange" /> {t.stadt.city}
              </span>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {t.stadt.features.map((f, i) => {
                const Icon = fIcons[i];
                return (
                  <Reveal key={i} delay={i * 0.06}>
                    <div className="h-full rounded-3xl border border-navy/8 bg-white p-5 shadow-premium transition-all duration-300 hover:-translate-y-1 hover:border-orange/40">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-pale text-orange-deep">
                        <Icon size={16} />
                      </span>
                      <div className="mt-3 text-sm font-bold">{f.t}</div>
                      <p className="mt-1 text-xs leading-relaxed text-navy/55">{f.d}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
            <Reveal delay={0.2}>
              <p className="mt-6 flex items-start gap-2.5 text-sm leading-relaxed text-navy/55">
                <Users size={15} className="mt-0.5 shrink-0 text-orange-deep" />
                {t.stadt.manager}
              </p>
            </Reveal>
            <Reveal delay={0.26} className="mt-7 flex flex-wrap items-center gap-4">
              {/* HP3.2B: StadtPocket is not available yet, so this is a status label, not a link. */}
              <span
                data-testid="stadtpocket-status"
                className="inline-flex items-center rounded-full border border-orange-deep/25 bg-orange-pale px-4 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-orange-deep"
              >
                {t.stadt.cta}
              </span>
              <span className="text-xs font-medium text-navy/45">{t.stadt.note}</span>
            </Reveal>
          </div>

          <div className="relative flex justify-center">
            <Reveal>
              <div className="relative rounded-[2.5rem] p-2">
                <img src={MEDIA.cityStreet} alt={t.stadt.city} className="h-[440px] w-[340px] rounded-[2rem] object-cover sm:w-[380px]" />
                <div className="absolute inset-0 rounded-[2.5rem] bg-gradient-to-t from-navy/40 to-transparent" />
                <div className="absolute -right-8 top-8 sm:-right-14">
                  <Phone screenClass="bg-white">
                    <StadtPhone t={t} />
                  </Phone>
                </div>
                <div className="absolute -left-4 bottom-10 sm:-left-10">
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
