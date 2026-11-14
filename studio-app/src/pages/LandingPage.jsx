import { useEffect } from "react";
import { Link } from "react-router-dom";
import { PencilLine, Sun, Moon } from "lucide-react";
import SmoothScroll from "../components/SmoothScroll";
import PageRenderer from "../components/PageRenderer";
import QrMark from "../components/QrMark";
import { usePage } from "../context/PageContext";
import { cn } from "../lib/utils";

export default function LandingPage() {
  const { t, lang, setLang, theme, setTheme, source, openDemoPage } = usePage();
  // E5.2: / is always the NOVA demo. A customer draft still in memory (the Studio guards unsaved edits before anyone
  // gets here) leaves memory instead of being shown under the demo frame.
  const draftInMemory = source.mode === "qraivy";
  useEffect(() => {
    if (draftInMemory) openDemoPage();
  }, [draftInMemory, openDemoPage]);
  if (draftInMemory) return null;
  return (
    <div className="min-h-screen bg-qr-bg text-qr-ink">
      <SmoothScroll />
      <div className="grain" aria-hidden="true" />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{ background: "radial-gradient(70% 55% at 50% 0%, rgba(255,106,0,0.13), transparent 70%)" }}
      />
      <main className="relative z-10 pb-16">
        <PageRenderer />
        <footer
          className="w-full max-w-[560px] mx-auto px-6 pt-6 pb-24 border-t border-line mt-6 flex flex-col gap-2.5"
          data-testid="landing-footer"
        >
          <QrMark size={26} withWordmark />
          <p className="text-[12px] leading-relaxed text-qr-dim max-w-[44ch]">{t("landing.madeWith")}</p>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-qr-dim/70">{t("landing.noBackend")}</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex rounded-full border border-line p-0.5">
              {["en", "de"].map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  data-testid={`footer-lang-${l}`}
                  className={cn(
                    "px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors",
                    lang === l ? "bg-qr-sun text-black font-semibold" : "text-qr-dim hover:text-qr-ink"
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="footer-theme-toggle"
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </footer>
      </main>
      <div
        className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-2 rounded-full border border-line bg-qr-surface/80 backdrop-blur px-3.5 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-qr-dim"
        data-testid="demo-badge"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-qr-sun pulse-dot" />
        {t("landing.badge")}
      </div>
      <Link
        to="/studio"
        data-testid="open-studio"
        className="fixed bottom-5 inset-x-0 mx-auto w-fit z-40 inline-flex items-center gap-2 rounded-full bg-qr-sun text-black pl-4 pr-5 py-3 text-[13px] font-semibold shadow-[0_12px_36px_rgba(255,106,0,0.4)] transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        <PencilLine className="w-4 h-4" />
        QRAIVY Studio V3
      </Link>
    </div>
  );
}
