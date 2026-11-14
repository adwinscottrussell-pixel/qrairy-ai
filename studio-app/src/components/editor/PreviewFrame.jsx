import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { previewPath } from "../../lib/studioRoutes";
import { Sun, Moon, Monitor, Smartphone, ExternalLink, RotateCcw } from "lucide-react";
import { usePage } from "../../context/PageContext";
import PageRenderer from "../PageRenderer";
import { cn } from "../../lib/utils";

export default function PreviewFrame({ toolbarStart = null }) {
  const { theme, setTheme, lang, setLang, resetAll, t, source } = usePage();
  const qraivy = source.mode === "qraivy";
  const [device, setDevice] = useState("mobile");
  const [confirmReset, setConfirmReset] = useState(false);
  const navigate = useNavigate();

  const doReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    resetAll();
    setConfirmReset(false);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col" data-testid="preview-area">
      <div className="h-14 lg:h-16 shrink-0 border-b border-line flex items-center gap-2 px-4 sm:px-6">
        <div className="flex rounded-full border border-line p-0.5">
          {[
            { key: "mobile", icon: Smartphone, label: t("studio.deviceMobile") },
            { key: "desktop", icon: Monitor, label: t("studio.deviceDesktop") },
          ].map((d) => (
            <button
              key={d.key}
              onClick={() => setDevice(d.key)}
              data-testid={`preview-device-${d.key}`}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium transition-colors",
                device === d.key ? "bg-qr-sun text-black" : "text-qr-dim hover:text-qr-ink"
              )}
            >
              <d.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{d.label}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {toolbarStart}
          <button
            onClick={() => setLang(lang === "en" ? "de" : "en")}
            data-testid="lang-toggle"
            title="EN / DE"
            className="h-9 px-3 rounded-full border border-line font-mono text-[11px] uppercase tracking-[0.14em] text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
          >
            {lang === "en" ? "EN" : "DE"}
          </button>
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            data-testid="theme-toggle"
            aria-label={theme === "dark" ? "Light theme" : "Dark theme"}
            className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => navigate(qraivy ? previewPath(source.page.slug) : "/")}
            data-testid="open-page"
            className="h-9 px-3.5 rounded-full border border-line inline-flex items-center gap-1.5 text-[12px] font-medium text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t("studio.openSite")}</span>
          </button>
          <button
            onClick={doReset}
            data-testid="reset-demo"
            className={cn(
              "h-9 px-3.5 rounded-full border inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors",
              confirmReset ? "border-qr-rose text-qr-rose bg-qr-rose/10" : "border-line text-qr-dim hover:text-qr-rose hover:border-qr-rose"
            )}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{confirmReset ? t("studio.deleteHint") : qraivy ? t("qraivy.discard") : t("studio.reset")}</span>
          </button>
        </div>
      </div>

      <div
        className="flex-1 min-h-0 overflow-hidden flex items-start justify-center p-4 sm:p-6 lg:p-8"
        style={{ background: "radial-gradient(80% 60% at 50% 0%, rgba(255,106,0,0.08), transparent 70%)" }}
      >
        {device === "mobile" ? (
          <div className="w-[400px] max-w-full rounded-[2.8rem] border border-line bg-black/50 p-2.5 shadow-2xl" data-testid="phone-frame">
            <div className="rounded-[2.2rem] overflow-hidden bg-qr-bg h-[min(78vh,800px)] flex flex-col relative">
              <div className="h-9 shrink-0 flex items-center justify-between px-6 font-mono text-[10px] text-qr-dim">
                <span>9:41</span>
                <span className="w-20 h-5 rounded-full bg-black/60" />
                <span>QRAIVY</span>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar" data-preview-frame="true" data-testid="preview-scroll">
                <PageRenderer />
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-[1120px] h-full rounded-2xl border border-line bg-qr-surface2/60 p-2 shadow-2xl" data-testid="desktop-frame">
            <div className="h-full rounded-xl overflow-hidden bg-qr-bg flex flex-col">
              <div className="h-9 shrink-0 flex items-center gap-2 px-4 border-b border-line">
                <span className="w-2.5 h-2.5 rounded-full bg-qr-rose/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-qr-gold/70" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                <span className="ml-3 flex-1 max-w-xs rounded-full bg-qr-surface border border-line px-3 py-1 font-mono text-[10px] text-qr-dim truncate">
                  {qraivy ? source.page.slug : "qrivy.page/nova-studio"}
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar" data-preview-frame="true" data-testid="preview-scroll">
                <PageRenderer />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
