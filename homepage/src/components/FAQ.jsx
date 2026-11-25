import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Head, Reveal, Section, Shell, cx } from "./kit";

export default function FAQ() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq" className="py-12 sm:py-24 lg:py-32">
      <Shell>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <Head eyebrow="FAQ" title={t.faq.title} />
            <Reveal delay={0.2}>
              <div className="mt-8 hidden rounded-[2rem] bg-navy p-7 text-white lg:block">
                <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-orange-soft">QRAIVY · Ulm</span>
                <p className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight">hello@qraivy.app</p>
                <p className="mt-2 text-xs text-mist">{t.footer.placeholder}</p>
              </div>
            </Reveal>
          </div>
          <div className="space-y-3" data-testid="faq-list">
            {t.faq.items.map((f, i) => {
              const isOpen = open === i;
              return (
                <Reveal key={i} delay={i * 0.04}>
                  <div
                    className={cx(
                      "overflow-hidden rounded-3xl border transition-colors duration-300",
                      isOpen ? "border-orange/50 bg-white shadow-premium" : "border-navy/8 bg-white/60 hover:border-navy/25"
                    )}
                  >
                    <button
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      data-testid={`faq-item-${i}`}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="font-display text-[17px] font-semibold tracking-tight">{f.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.3 }}
                        className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full", isOpen ? "bg-orange text-white" : "bg-navy/5 text-navy/50")}
                      >
                        <Plus size={16} />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <p className="px-6 pb-6 text-[15px] leading-relaxed text-navy/65">{f.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Shell>
    </Section>
  );
}
