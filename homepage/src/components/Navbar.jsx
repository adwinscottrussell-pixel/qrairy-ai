import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "../lang/LanguageContext";
import { Logo, cx } from "./kit";
import { LINKS } from "../links";

const SECTIONS = [
  { key: "product", id: "ecosystem" },
  { key: "solutions", id: "industries" },
  { key: "how", id: "how" },
  { key: "pricing", id: "pricing" },
  { key: "retention", id: "retention" },
];

// HP-LANG-01: one order everywhere (desktop header, mobile header, mobile menu, footer): DE | EN.
const LANGS = ["de", "en"];

export function LangToggle({ dark = true, header = false }) {
  const { lang, setLang, t } = useLang();
  if (header) {
    // HP-LANG-01: the mobile header switcher (below 640 px), before the hamburger. 88 x 44 px overall: two 44 x 44 px
    // touch targets; the 1 px border is drawn inside the control (ring-inset), so it takes no space. Active language: QRAIVY orange pill.
    return (
      <div
        className="flex h-11 items-center rounded-full bg-white/5 ring-1 ring-inset ring-white/15"
        data-testid="lang-toggle-header"
        role="group"
        aria-label={t.footer.langLabel}
      >
        {LANGS.map((l) => (
          <button
            key={l}
            data-testid={`header-lang-${l}`}
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className="group flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none"
          >
            <span
              className={cx(
                "flex h-[34px] w-[38px] items-center justify-center rounded-full text-[12px] font-semibold uppercase tracking-[0.04em] transition-colors duration-300 group-focus-visible:ring-2 group-focus-visible:ring-white/70",
                lang === l ? "bg-orange text-white" : "text-white/60 group-hover:text-white"
              )}
            >
              {l}
            </span>
          </button>
        ))}
      </div>
    );
  }
  return (
    <div
      className={cx(
        "flex items-center rounded-full border p-0.5 text-[11px] font-semibold",
        dark ? "border-white/15 bg-white/5" : "border-navy/15 bg-white"
      )}
      data-testid="lang-toggle"
      role="group"
      aria-label={t.footer.langLabel}
    >
      {LANGS.map((l) => (
        <button
          key={l}
          data-testid={`lang-${l}`}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={cx(
            "min-h-11 min-w-11 rounded-full px-2.5 py-1 uppercase transition-all duration-300 sm:min-h-0 sm:min-w-0",
            lang === l
              ? "bg-orange text-white"
              : dark
              ? "text-white/60 hover:text-white"
              : "text-navy/50 hover:text-navy"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const headerRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // HP3.2B: menu accessibility. Escape closes the menu; focus moves to the first menu link on open
  // and back to the menu button on close.
  // HP-MOBILE-04: while the menu is open, Tab and Shift+Tab stay within the visible header controls and
  // the menu (the page behind the full-screen overlay is not reachable by keyboard).
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const raf = requestAnimationFrame(() => {
        const first = menuRef.current && menuRef.current.querySelector("a");
        if (first) first.focus({ preventScroll: true });
      });
      const onKey = (e) => {
        if (e.key === "Escape") {
          setOpen(false);
          return;
        }
        if (e.key !== "Tab" || !menuRef.current || !headerRef.current) return;
        const visible = (el) => el.getClientRects().length > 0;
        const items = [...headerRef.current.querySelectorAll("a[href], button"), ...menuRef.current.querySelectorAll("a[href], button")].filter(visible);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        const inside = items.includes(active);
        if (e.shiftKey && (active === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      };
      window.addEventListener("keydown", onKey);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("keydown", onKey);
      };
    }
    if (wasOpen.current) {
      wasOpen.current = false;
      if (toggleRef.current) toggleRef.current.focus({ preventScroll: true });
    }
    return undefined;
  }, [open]);

  const navLinks = SECTIONS.map((s) => ({ label: t.nav[s.key], id: s.id }));

  return (
    <>
      <header
        ref={headerRef}
        className={cx(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled ? "border-b border-white/10 bg-navy py-3 backdrop-blur-xl lg:bg-navy/80" : "bg-transparent py-5"
        )}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
          <Logo />
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" data-testid="nav-links">
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                data-testid={`nav-link-${l.id}`}
                className="whitespace-nowrap text-sm font-semibold text-white/70 transition-colors duration-200 hover:text-orange"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block">
              <LangToggle />
            </div>
            {/* HP-LANG-01: below 640 px the header shows its own compact switcher (the one above is hidden there) */}
            <div className="sm:hidden">
              <LangToggle header />
            </div>
            <a
              href={LINKS.login}
              data-testid="nav-login"
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:text-orange md:inline-flex"
            >
              {t.nav.login}
            </a>
            <a
              href={LINKS.signup}
              data-testid="nav-cta"
              className="hidden rounded-full bg-orange px-5 py-2.5 text-sm font-bold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-soft sm:inline-flex"
            >
              {t.nav.start}
            </a>
            <button
              ref={toggleRef}
              data-testid="nav-toggle"
              aria-label={open ? t.nav.close : t.nav.menu}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
              className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full border border-white/15 lg:hidden"
            >
              <span className={cx("h-0.5 w-4 bg-white transition-transform duration-300", open && "translate-y-1 rotate-45")} />
              <span className={cx("h-0.5 w-4 bg-white transition-transform duration-300", open && "-translate-y-1 -rotate-45")} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col bg-navy/95 px-6 pb-8 pt-28 backdrop-blur-2xl lg:hidden"
            data-testid="mobile-menu"
          >
            <nav className="flex flex-col gap-2">
              {navLinks.map((l, i) => (
                <motion.a
                  key={l.id}
                  href={`#${l.id}`}
                  data-testid={`mobile-link-${l.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i }}
                  className="border-b border-white/10 py-4 font-display text-3xl font-bold tracking-tight text-white transition-colors hover:text-orange"
                >
                  {l.label}
                </motion.a>
              ))}
            </nav>
            <div className="mt-8 flex items-center justify-between gap-4">
              {/* HP-LANG-01a: below 640 px the header switcher stays visible above the open menu, so no second one here */}
              <div className="hidden sm:block">
                <LangToggle />
              </div>
              <a
                href={LINKS.signup}
                onClick={() => setOpen(false)}
                data-testid="mobile-cta"
                className="flex-1 rounded-full bg-orange px-6 py-3.5 text-center text-base font-semibold text-white shadow-glow"
              >
                {t.nav.start}
              </a>
            </div>
            <a href={LINKS.login} onClick={() => setOpen(false)} data-testid="mobile-login" className="mt-1 py-3 text-center text-sm font-semibold text-white/60">
              {t.nav.login}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
