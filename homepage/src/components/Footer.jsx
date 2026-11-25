import { useLang } from "../lang/LanguageContext";
import { Logo } from "./kit";
import { LangToggle } from "./Navbar";
import { FOOTER_TARGETS } from "../links";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="border-t border-white/8 bg-ink pb-10 pt-16 text-white">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">{t.footer.tagline}</p>
            <div className="mt-6">
              <span className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-white/40">{t.footer.langLabel}</span>
              <div className="mt-3">
                <LangToggle />
              </div>
            </div>
            {/* HP3.2B: social icons are hidden until real profile URLs exist (they linked to #top). */}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {t.footer.cols.map((col, ci) => (
              <div key={ci}>
                <h4 className="text-[12px] font-semibold uppercase tracking-[0.08em] sm:text-[10px] text-orange-soft">{col.t}</h4>
                <ul className="mt-4 space-y-0 sm:space-y-2.5">
                  {col.l.map((l, li) => (
                    <li key={li}>
                      <a
                        href={(FOOTER_TARGETS[ci] && FOOTER_TARGETS[ci][li]) || "#top"}
                        data-testid={`footer-link-${ci}-${li}`}
                        className="inline-flex min-h-11 min-w-11 flex-col justify-center text-sm font-medium text-white/60 transition-colors hover:text-orange sm:inline sm:min-h-0 sm:min-w-0"
                      >
                        {l}
                        {ci === 3 && <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-white/30 sm:text-[8px]">{t.footer.placeholder}</span>}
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
          <span className="rounded-full border border-white/12 px-3 py-1.5 text-[12px] uppercase tracking-[0.06em] text-white/40 sm:text-[10px]">
            {t.footer.prototypeNote}
          </span>
        </div>
      </div>
    </footer>
  );
}
