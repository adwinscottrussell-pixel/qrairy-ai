import { motion } from "framer-motion";
import { CalendarDays, Check, Disc3, Instagram, Mail, Music2, Play, ShoppingBag, Ticket, Youtube } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Btn, DemoTag, Head, Phone, Photo, Reveal, Section, Shell, cx } from "./kit";
import { MEDIA } from "../media";
import { LINKS } from "../links";

function CreatorPhone({ t }) {
  const p = t.creator.profile;
  return (
    <div className="flex h-full flex-col bg-[#0B0E17] text-white">
      <div className="relative h-28 shrink-0">
        <Photo img={MEDIA.creatorPortrait} sizes="300px" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E17] via-transparent to-transparent" />
      </div>
      <div className="relative -mt-10 flex-1 px-4 pb-6">
        <div className="flex items-end gap-3">
          <div aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-orange bg-orange font-display text-lg font-extrabold tracking-wide text-white">
            {p.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
          </div>
          <div className="pb-1">
            <div className="font-display text-base font-semibold leading-tight">{p.name}</div>
            <div className="text-[10px] font-semibold text-mist">{p.tag}</div>
          </div>
        </div>
        <div className="mt-1 text-[10px] text-white/40">{p.followers}</div>

        {/* videos */}
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {[MEDIA.creatorCam, MEDIA.cityStreet].map((img, i) => (
            <div key={i} className="relative h-16 overflow-hidden rounded-xl">
              <Photo img={img} sizes="140px" className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                <Play size={16} fill="currentColor" className="text-white" />
              </span>
              <span className="absolute bottom-1 left-1.5 text-[8px] font-bold text-white/90">{i === 0 ? t.creator.blocks.videos : "Shorts"}</span>
            </div>
          ))}
        </div>

        {/* single */}
        <div className="mt-2 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange to-orange-soft">
            <Disc3 size={18} className="animate-[spin_5s_linear_infinite] text-white" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-bold">"Nachtzug" — Single</div>
            <div className="mt-1 h-1 w-full rounded-full bg-white/10"><div className="h-1 w-2/5 rounded-full bg-orange" /></div>
          </div>
          <Play size={14} className="text-orange" fill="currentColor" />
        </div>

        {/* merch + event */}
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <div className="rounded-xl border border-white/10 bg-white/5 p-2">
            <div className="flex h-10 items-center justify-center rounded-lg bg-white/8"><ShoppingBag size={14} className="text-orange" /></div>
            <div className="mt-1.5 text-[9px] font-bold">{t.creator.blocks.merch} −30%</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-2">
            <div className="flex h-10 items-center justify-center rounded-lg bg-white/8"><Ticket size={14} className="text-orange" /></div>
            <div className="mt-1.5 text-[9px] font-bold truncate">{t.creator.blocks.events}: Fr 19:00</div>
          </div>
        </div>

        {/* newsletter + wallet */}
        <div className="mt-2 flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 p-1 pl-3.5">
          <Mail size={11} className="text-mist" />
          <span className="flex-1 text-[9px] text-white/35">{t.creator.newsletterPh}</span>
          <span className="rounded-full bg-orange px-3 py-1.5 text-[9px] font-bold text-white">{t.creator.newsletterCta}</span>
        </div>
        <div className="mt-2 rounded-full bg-white py-2 text-center text-[10px] font-bold text-navy">
           {t.creator.walletCta}
        </div>
      </div>
    </div>
  );
}

export default function Creator() {
  const { t } = useLang();
  return (
    <Section id="creator" className="overflow-hidden py-12 sm:py-24 lg:py-32">
      <Shell>
        <Head eyebrow={t.creator.eyebrow} title={t.creator.title} accent={t.creator.accent} sub={t.creator.sub} />
        <div className="mt-14 grid items-center gap-14 lg:grid-cols-2">
          <div className="flex justify-center lg:justify-start">
            <motion.div
              whileHover={{ rotate: 0, scale: 1.02 }}
              initial={{ rotate: -2 }}
              transition={{ duration: 0.5 }}
            >
              <Phone screenClass="bg-[#0B0E17]">
                <CreatorPhone t={t} />
              </Phone>
            </motion.div>
          </div>
          <div>
            <Reveal>
              <DemoTag dark={false}>LENA NOVA · {t.demo}</DemoTag>
            </Reveal>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {t.creator.chips.map((c, i) => (
                <Reveal key={i} delay={i * 0.03}>
                  <span
                    className={cx(
                      "inline-block rounded-full border px-4 py-2 text-[13px] font-bold transition-all duration-300",
                      i < 5
                        ? "border-navy bg-navy text-white hover:-translate-y-0.5"
                        : "border-navy/15 text-navy/70 hover:-translate-y-0.5 hover:border-orange hover:text-orange-deep"
                    )}
                  >
                    {c}
                  </span>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <div className="mt-8 flex items-start gap-3 rounded-3xl border border-navy/8 bg-white p-6 shadow-premium">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-pale text-orange-deep">
                  <Instagram size={16} />
                </span>
                <p className="text-sm leading-relaxed text-navy/60">{t.creator.note}</p>
              </div>
            </Reveal>
            <Reveal delay={0.28} className="mt-6">
              <Btn href={LINKS.signup} variant="ghost" dark={false} testid="creator-cta">{t.nav.start}</Btn>
            </Reveal>
          </div>
        </div>
      </Shell>
    </Section>
  );
}
