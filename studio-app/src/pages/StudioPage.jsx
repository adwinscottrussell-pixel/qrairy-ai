import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, Outlet, useBlocker, useLocation, useMatch, useNavigate, useParams } from "react-router-dom";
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
import { QraivyRouteStatus, QraivyDraftPreview } from "../components/editor/QraivyRoute";
import { currentConnection } from "../config/connection";
import { useQraivyStudio } from "../lib/useQraivyStudio";
import { UploadContext } from "../lib/uploadContext";
import { STUDIO, editorPath, legacyRedirect, keepsDraft, isValidSlug } from "../lib/studioRoutes";

// open states that are not a refusal (a refusal is shown, not retried)
const SETTLED = ["loading", "ok", "idle"];

export default function StudioPage() {
  const { t, blocks, source, openQraivyPage, openDemoPage, markSaved, dirty } = usePage();
  const [tab, setTab] = useState("edit");
  // connected Studio (config/connection.js): QRAIVY sign-in and read-only pages; demo everywhere else
  const connection = useMemo(() => currentConnection(), []);
  const navigate = useNavigate();
  const location = useLocation();
  // E5.2: the address names the draft (/studio/pages/:slug[/preview]); opening follows the address (below)
  const { slug: routeSlug } = useParams();
  const isPreview = !!useMatch("/studio/pages/:slug/preview");
  const q = useQraivyStudio({ connection, openQraivyPage, openDemoPage, markSaved, initialSlug: null });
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
  const openSlug = source.mode === "qraivy" ? source.page.slug : null;
  const signedIn = q.authState === "signedIn";
  const openState = routeSlug && q.open.slug === routeSlug ? q.open.state : null;
  const openPage = q.openPage;

  // address -> draft: a draft address opens that draft once signed in (a direct link, a refresh, Back/Forward).
  // The server checks sign-in and ownership as before; a refusal is shown (not retried, never the demo).
  useEffect(() => {
    if (!q.connected || !signedIn || !routeSlug || !isValidSlug(routeSlug) || openSlug === routeSlug) return;
    if (openState === "loading" || (openState && !SETTLED.includes(openState))) return;
    openPage(routeSlug);
  }, [q.connected, signedIn, routeSlug, openSlug, openState, openPage]);
  // which panel the address shows: the page list at /studio, the blocks at a draft address
  useEffect(() => {
    if (q.connected) setView(routeSlug ? { kind: "list" } : { kind: "pages" });
  }, [q.connected, routeSlug]);
  // a QRAIVY page opened: show its blocks. Keyed on the opened page itself, not on every source update: a Save Draft
  // (markSaved) keeps the same page and must leave the block editor open (E5.1)
  const openedPage = source.mode === "qraivy" ? source.page : null;
  useEffect(() => {
    if (q.connected && openedPage) setView({ kind: "list" });
  }, [q.connected, openedPage]);
  // the session changed while signed in (another account, or signed out): back to the page list. Signing in from a
  // direct link keeps the address, so that draft opens next.
  const wasSignedIn = useRef(false);
  useEffect(() => {
    if (!q.connected || q.sessionEpoch === 0 || !wasSignedIn.current) return;
    setView({ kind: "pages" });
    navigate(STUDIO, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.sessionEpoch]);
  useEffect(() => {
    wasSignedIn.current = signedIn;
  }, [signedIn]);
  // unsaved edits: leaving for an address that would replace them (another draft, the demo, outside the Studio) asks
  // first, for Back/Forward, links and buttons alike. The page list and this draft's preview keep the edits.
  const blocker = useBlocker(({ nextLocation }) => q.connected && dirty && !keepsDraft(nextLocation.pathname, openSlug));
  // a page the picker just opened (after its own unsaved-changes decision) gets its address after this render, so the
  // guard above already sees the new page and does not ask a second time. Declared after useBlocker on purpose.
  const [navTo, setNavTo] = useState(null);
  useEffect(() => {
    if (!navTo) return;
    setNavTo(null);
    navigate(navTo);
  }, [navTo, navigate]);

  const selected = view.kind === "settings" ? blocks.find((b) => b.id === view.id) : null;
  // the picker opened a page (or kept the open one): its blocks at its address; the demo is edited at /studio
  const onOpened = (slug) => {
    setView({ kind: "list" });
    if (slug && slug !== routeSlug) setNavTo(editorPath(slug));
  };

  // E5.1: Save Draft (status, confirmation, refusals) also while a block is edited or added
  const withSave = (node) => (source.mode === "qraivy" ? (
    <div className="flex flex-col gap-3">
      <QraivySaveMessages q={q} />
      {node}
    </div>
  ) : node);
  const editor =
    view.kind === "add" ? (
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
  let panel;
  if (view.kind === "pages" && q.connected) {
    // the page list (also for the moment between choosing it and the address following)
    panel = <PagePicker q={q} onOpened={onOpened} />;
  } else if (q.connected && routeSlug) {
    if (!signedIn) panel = <PagePicker q={q} onOpened={onOpened} showDemo={false} />; // checking / sign in; the draft opens afterwards
    else if (!isValidSlug(routeSlug)) panel = <QraivyRouteStatus state="notfound" slug={routeSlug} />;
    else if (openSlug === routeSlug) panel = editor;
    else if (openState && !SETTLED.includes(openState)) panel = <QraivyRouteStatus state={openState} slug={routeSlug} />;
    else panel = <QraivyRouteStatus state="loading" />;
  } else {
    panel = editor;
  }

  // E5: image uploads go to the open QRAIVY page (never in the demo)
  const uploadImage = q.uploadImage;
  const uploader = useMemo(() => (openSlug ? { upload: (file) => uploadImage(openSlug, file) } : null), [openSlug, uploadImage]);

  const pagesButton = q.connected ? (
    <button
      onClick={() => {
        setView({ kind: "pages" }); // the list at once (the address follows)
        navigate(STUDIO);
      }}
      data-testid="qraivy-pages-button"
      aria-label={t("qraivy.pagesButton")}
      className="shrink-0 inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-full border border-line text-[11.5px] font-medium text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
    >
      <FolderOpen className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">{t("qraivy.pagesButton")}</span>
    </button>
  ) : null;

  const guard =
    blocker.state === "blocked" ? (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" data-testid="qraivy-route-guard">
        <div className="w-full max-w-[420px] rounded-2xl border border-qr-gold/50 bg-qr-surface p-4 flex flex-col gap-2.5 shadow-2xl">
          <div className="text-[13px] font-semibold">{t("qraivy.unsaved.title").replace("{page}", source.mode === "qraivy" ? source.page.name : "")}</div>
          <div className="text-[12px] leading-relaxed text-qr-dim">{t("qraivy.unsaved.body")}</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => blocker.reset()} data-testid="qraivy-route-guard-keep" className="inline-flex items-center rounded-xl bg-qr-sun text-black px-3.5 py-2 text-[12px] font-semibold">
              {t("qraivy.unsaved.keep")}
            </button>
            <button onClick={() => blocker.proceed()} data-testid="qraivy-route-guard-discard" className="inline-flex items-center rounded-xl border border-qr-rose/60 text-qr-rose px-3.5 py-2 text-[12px] font-medium hover:bg-qr-rose/10 transition-colors">
              {t("qraivy.unsaved.discard")}
            </button>
          </div>
        </div>
      </div>
    ) : null;

  const draftPending = q.connected && !!routeSlug && openSlug !== routeSlug;
  // older links (/studio?page=:slug) and draft addresses outside the connected Studio
  const legacy = location.pathname.replace(/\/+$/, "") === STUDIO ? legacyRedirect(location.search) : null;
  if (legacy) return <Navigate to={legacy} replace />;
  if (!q.connected && routeSlug) return <Navigate to={STUDIO} replace />;
  if (isPreview && signedIn && openSlug === routeSlug) {
    return (
      <UploadContext.Provider value={uploader}>
        <QraivyDraftPreview q={q} />
        {guard}
        <Outlet />
      </UploadContext.Provider>
    );
  }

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
                  {source.mode === "qraivy" && !draftPending ? source.page.name : draftPending ? routeSlug : t("studio.pageTitle")}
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
          {draftPending ? (
            // a draft address whose draft is not open (yet): no demo page in its place
            <div className="flex-1 min-h-0 flex items-center justify-center p-6" data-testid="qraivy-route-preview-empty">
              <div className="flex flex-col items-center gap-3 text-center text-qr-dim">
                <QrMark size={30} />
                <span className="font-mono text-[10px] uppercase tracking-[0.18em]">{t("qraivy.route.previewEmpty")}</span>
              </div>
            </div>
          ) : (
            <PreviewFrame toolbarStart={source.mode === "qraivy" ? <QraivySaveButton q={q} variant="toolbar" /> : null} />
          )}
        </main>
      </div>
      {guard}
      <Outlet />
    </div>
    </UploadContext.Provider>
  );
}
