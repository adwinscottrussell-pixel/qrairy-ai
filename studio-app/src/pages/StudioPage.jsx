import { useState } from "react";
import { cn } from "../lib/utils";
import { usePage } from "../context/PageContext";
import QrMark from "../components/QrMark";
import BlockList from "../components/editor/BlockList";
import BlockSettings from "../components/editor/BlockSettings";
import AddBlockSheet from "../components/editor/AddBlockSheet";
import PreviewFrame from "../components/editor/PreviewFrame";

export default function StudioPage() {
  const { t, blocks } = usePage();
  const [tab, setTab] = useState("edit");
  const [view, setView] = useState({ kind: "list" });

  const selected = view.kind === "settings" ? blocks.find((b) => b.id === view.id) : null;

  const panel =
    view.kind === "add" ? (
      <AddBlockSheet onBack={() => setView({ kind: "list" })} onAdded={(id) => setView({ kind: "settings", id })} />
    ) : selected ? (
      <BlockSettings block={selected} onBack={() => setView({ kind: "list" })} />
    ) : (
      <BlockList onEdit={(id) => setView({ kind: "settings", id })} onAdd={() => setView({ kind: "add" })} />
    );

  return (
    <div className="h-[100dvh] flex flex-col bg-qr-bg text-qr-ink overflow-hidden" data-testid="studio-page">
      <header className="lg:hidden shrink-0 h-14 border-b border-line flex items-center px-4 gap-3">
        <QrMark size={24} withWordmark />
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-qr-gold border border-qr-gold/40 rounded-full px-2 py-0.5">
          {t("studio.badge")}
        </span>
        <div className="ml-auto flex rounded-full border border-line p-0.5" data-testid="mobile-tabs">
          {["edit", "preview"].map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              data-testid={`tab-${k}`}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors",
                tab === k ? "bg-qr-sun text-black" : "text-qr-dim"
              )}
            >
              {t(`studio.tab${k.charAt(0).toUpperCase() + k.slice(1)}`)}
            </button>
          ))}
        </div>
      </header>

      <div className="flex-1 min-h-0 flex">
        <aside
          className={cn(
            "w-full lg:w-[400px] xl:w-[440px] shrink-0 border-r border-line min-h-0 flex-col",
            tab === "edit" ? "flex" : "hidden lg:flex"
          )}
          data-testid="editor-panel"
        >
          <div className="hidden lg:flex items-center gap-3 h-16 px-5 border-b border-line shrink-0">
            <QrMark size={26} withWordmark />
            <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-qr-gold border border-qr-gold/40 rounded-full px-2 py-0.5">
              {t("studio.badge")}
            </span>
            <span className="ml-auto font-mono text-[10px] text-qr-dim truncate">{t("studio.pageTitle")}</span>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">{panel}</div>
        </aside>

        <main className={cn("flex-1 min-w-0 min-h-0 flex-col", tab === "preview" ? "flex" : "hidden lg:flex")}>
          <PreviewFrame />
        </main>
      </div>
    </div>
  );
}
