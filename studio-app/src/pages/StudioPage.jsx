import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FolderOpen } from "lucide-react";
import { cn } from "../lib/utils";
import { usePage } from "../context/PageContext";
import QrMark from "../components/QrMark";
import BlockList from "../components/editor/BlockList";
import BlockSettings from "../components/editor/BlockSettings";
import AddBlockSheet from "../components/editor/AddBlockSheet";
import PreviewFrame from "../components/editor/PreviewFrame";
import PagePicker from "../components/editor/PagePicker";
import QraivyPageBar from "../components/editor/QraivyPageBar";
import { QraivySaveButton, QraivySaveMessages } from "../components/editor/QraivySave";
import { currentConnection } from "../config/connection";
import { useQraivyStudio } from "../lib/useQraivyStudio";
import { UploadContext } from "../lib/uploadContext";

export default function StudioPage() {
  const { t, blocks, source, openQraivyPage, openDemoPage, markSaved, dirty } = usePage();
  const [tab, setTab] = useState("edit");
  // connected Studio (config/connection.js): QRAIVY sign-in and read-only pages; demo everywhere else
  const connection = useMemo(() => currentConnection(), []);
  const [params, setParams] = useSearchParams();
  const q = useQraivyStudio({ connection, openQraivyPage, openDemoPage, markSaved, initialSlug: params.get("page") });
  // E4: leaving the page with unsaved changes asks first (the browser's own prompt)
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const [view, setView] = useState(q.connected ? { kind: "pages" } : { kind: "list" });

  // a QRAIVY page opened: show its blocks, keep its slug in the address. Keyed on the opened page itself, not on
  // every source update: a Save Draft (markSaved) keeps the same page and must leave the block editor open (E5.1)
  const openedPage = source.mode === "qraivy" ? source.page : null;
  useEffect(() => {
    if (!q.connected) return;
    if (source.mode === "qraivy") {
      setView({ kind: "list" });
      if (params.get("page") !== source.page.slug) setParams({ page: source.page.slug }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.connected, openedPage]);
  // signed out (or sign-in unavailable): back to the page list, nothing of the page left in the address
  useEffect(() => {
    if (!q.connected || q.authState === "signedIn" || q.authState === "loading") return;
    setView({ kind: "pages" });
    if (params.get("page")) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.connected, q.authState]);
  // the session changed (another account, or signed in again): nothing of the previous page stays open
  useEffect(() => {
    if (!q.connected || q.sessionEpoch === 0) return;
    setView({ kind: "pages" });
    if (params.get("page")) setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.sessionEpoch]);

  const selected = view.kind === "settings" ? blocks.find((b) => b.id === view.id) : null;

  // E5.1: Save Draft (status, confirmation, refusals) also while a block is edited or added
  const withSave = (node) => (source.mode === "qraivy" ? (
    <div className="flex flex-col gap-3">
      <QraivySaveMessages q={q} />
      {node}
    </div>
  ) : node);
  const panel =
    view.kind === "pages" && q.connected ? (
      <PagePicker
        q={q}
        onOpened={(slug) => {
          if (!slug && params.get("page")) setParams({}, { replace: true });
          setView({ kind: "list" });
        }}
      />
    ) : view.kind === "add" ? (
      withSave(<AddBlockSheet onBack={() => setView({ kind: "list" })} onAdded={(id) => setView({ kind: "settings", id })} />)
    ) : selected ? (
      withSave(<BlockSettings block={selected} onBack={() => setView({ kind: "list" })} />)
    ) : source.mode === "qraivy" ? (
      <div className="flex flex-col gap-3">
        <QraivyPageBar q={q} />
        <BlockList onEdit={(id) => setView({ kind: "settings", id })} onAdd={() => setView({ kind: "add" })} />
      </div>
    ) : (
      <BlockList onEdit={(id) => setView({ kind: "settings", id })} onAdd={() => setView({ kind: "add" })} />
    );

  // E5: image uploads go to the open QRAIVY page (never in the demo)
  const openSlug = source.mode === "qraivy" ? source.page.slug : null;
  const uploadImage = q.uploadImage;
  const uploader = useMemo(() => (openSlug ? { upload: (file) => uploadImage(openSlug, file) } : null), [openSlug, uploadImage]);

  const pagesButton = q.connected ? (
    <button
      onClick={() => setView({ kind: "pages" })}
      data-testid="qraivy-pages-button"
      aria-label={t("qraivy.pagesButton")}
      className="shrink-0 inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-full border border-line text-[11.5px] font-medium text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
    >
      <FolderOpen className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">{t("qraivy.pagesButton")}</span>
    </button>
  ) : null;

  return (
    <UploadContext.Provider value={uploader}>
    <div className="h-[100dvh] flex flex-col bg-qr-bg text-qr-ink overflow-hidden" data-testid="studio-page">
      <header className="lg:hidden shrink-0 h-14 border-b border-line flex items-center px-4 gap-3">
        <QrMark size={24} withWordmark />
        <span className={cn("font-mono text-[9px] uppercase tracking-[0.18em] text-qr-gold border border-qr-gold/40 rounded-full px-2 py-0.5", q.connected ? "max-[420px]:hidden" : "")}>
          {t("studio.badge")}
        </span>
        {pagesButton ? <div className="ml-auto flex items-center gap-2">{source.mode === "qraivy" ? <QraivySaveButton q={q} variant="mobile" /> : null}{pagesButton}</div> : null}
        <div className={cn(pagesButton ? "" : "ml-auto", "flex rounded-full border border-line p-0.5")} data-testid="mobile-tabs">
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
            {q.connected ? (
              <span className="ml-auto flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] text-qr-dim truncate" data-testid="studio-page-title">
                  {source.mode === "qraivy" ? source.page.name : t("studio.pageTitle")}
                </span>
                {pagesButton}
              </span>
            ) : (
              <span className="ml-auto font-mono text-[10px] text-qr-dim truncate">{t("studio.pageTitle")}</span>
            )}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">{panel}</div>
        </aside>

        <main className={cn("flex-1 min-w-0 min-h-0 flex-col", tab === "preview" ? "flex" : "hidden lg:flex")}>
          <PreviewFrame toolbarStart={source.mode === "qraivy" ? <QraivySaveButton q={q} variant="toolbar" /> : null} />
        </main>
      </div>
    </div>
    </UploadContext.Provider>
  );
}
