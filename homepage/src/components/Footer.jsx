import { Instagram, Linkedin, Music2, Youtube } from "lucide-react";
import { useLang } from "../lang/LanguageContext";
import { Logo } from "./kit";
import { LangToggle } from "./Navbar";
import { FOOTER_TARGETS } from "../links";

export default function Footer() {
  const { t } = useLang();
  const socials = [Instagram, Music2, Youtube, Linkedin];
  return (
    <footer className="border-t border-white/8 bg-ink pb-10 pt-16 text-white">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">{t.footer.tagline}</p>
            <div className="mt-6">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white/40">{t.footer.langLabel}</span>
              <div className="mt-3">
                <LangToggle />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              {socials.map((S, i) => (
                <a
                  key={i}
                  href="#top"
                  data-testid={`footer-social-${i}`}
                  aria-label="Social placeholder"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-white/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange hover:text-orange"
                >
                  <S size={16} />
                </a>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {t.footer.cols.map((col, ci) => (
              <div key={ci}>
                <h4 className="text-[10px] font-semibold uppercase tracking-[0.08em] text-orange-soft">{col.t}</h4>
                <ul className="mt-4 space-y-2.5">
                  {col.l.map((l, li) => (
                    <li key={li}>
                      <a
                        href={(FOOTER_TARGETS[ci] && FOOTER_TARGETS[ci][li]) || "#top"}
                        data-testid={`footer-link-${ci}-${li}`}
                        className="text-sm font-medium text-white/60 transition-colors hover:text-orange"
                      >
                        {l}
                        {ci === 3 && <span className="ml-1.5 align-middle text-[8px] uppercase tracking-wide text-white/30">{t.footer.placeholder}</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-7 sm:flex-row sm:items-center">
          <span className="text-xs text-white/40">{t.footer.rights}</span>
          <span className="rounded-full border border-white/12 px-3 py-1.5 text-[10px] uppercase tracking-[0.06em] text-white/40">
            {t.footer.prototypeNote}
          </span>
        </div>
      </div>
    </footer>
  );
}
