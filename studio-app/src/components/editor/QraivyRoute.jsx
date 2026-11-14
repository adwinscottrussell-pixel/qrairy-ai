// E5.2: what a draft address shows while its draft is not (yet) in the editor, and the full-page draft preview.
// A missing, foreign or malformed draft shows this panel, never the NOVA demo.
import { useNavigate } from "react-router-dom";
import { Loader2, AlertTriangle, ArrowLeft, FolderOpen, Eye } from "lucide-react";
import { usePage } from "../../context/PageContext";
import PageRenderer from "../PageRenderer";
import QrMark from "../QrMark";
import { QraivySaveButton } from "./QraivySave";
import { STUDIO, editorPath } from "../../lib/studioRoutes";

const KNOWN = ["forbidden", "notfound", "invalid", "limit", "error", "offline", "timeout"];

export function QraivyRouteStatus({ state, slug }) {
  const { t } = usePage();
  const navigate = useNavigate();
  if (state === "loading") {
    return (
      <div className="rounded-2xl border border-line bg-qr-surface p-4 flex items-center gap-3 text-[12.5px] text-qr-dim" data-testid="qraivy-route-loading">
        <Loader2 className="w-4 h-4 animate-spin text-qr-sun" />
        {t("qraivy.route.loading")}
      </div>
    );
  }
  const key = state === "unsupported" ? "invalid" : KNOWN.includes(state) ? state : "error";
  return (
    <div className="rounded-2xl border border-qr-rose/40 bg-qr-rose/10 p-4 flex flex-col gap-2.5" data-testid="qraivy-route-error" data-state={key}>
      <div className="flex items-center gap-2 text-[13.5px] font-semibold">
        <AlertTriangle className="w-4 h-4 text-qr-rose shrink-0" />
        {t("qraivy.route.title")}
      </div>
      <div className="text-[12px] leading-relaxed">{t(`qraivy.state.${key}`)}</div>
      {slug ? <div className="font-mono text-[10px] text-qr-dim break-all">{slug}</div> : null}
      <button
        onClick={() => navigate(STUDIO)}
        data-testid="qraivy-route-back"
        className="self-start inline-flex items-center gap-1.5 rounded-xl border border-line px-3.5 py-2 text-[12px] font-medium text-qr-ink hover:border-qr-dim transition-colors"
      >
        <FolderOpen className="w-3.5 h-3.5" />
        {t("qraivy.route.back")}
      </button>
    </div>
  );
}

// the open draft as visitors would see it, including edits not saved yet (nothing is discarded here)
export function QraivyDraftPreview({ q }) {
  const { t, source, dirty } = usePage();
  const navigate = useNavigate();
  return (
    <div className="min-h-[100dvh] bg-qr-bg text-qr-ink" data-testid="qraivy-draft-preview">
      <header className="sticky top-0 z-40 h-14 lg:h-16 border-b border-line bg-qr-bg/90 backdrop-blur flex items-center gap-3 px-4 sm:px-6">
        <QrMark size={24} withWordmark />
        <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim min-w-0">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate" data-testid="qraivy-preview-label">{t("qraivy.preview.label")} · {source.page.name}</span>
        </span>
        <span className="ml-auto flex items-center gap-2">
          <QraivySaveButton q={q} variant="toolbar" />
          <button
            onClick={() => navigate(editorPath(source.page.slug))}
            data-testid="qraivy-preview-back"
            className="h-9 px-3.5 rounded-full border border-line inline-flex items-center gap-1.5 text-[12px] font-medium text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t("qraivy.preview.back")}</span>
          </button>
        </span>
      </header>
      {dirty ? (
        <div className="max-w-[560px] mx-auto px-6 pt-4" data-testid="qraivy-preview-unsaved">
          <div className="rounded-xl border border-qr-gold/50 bg-qr-gold/10 px-3.5 py-2.5 text-[12px] leading-relaxed">{t("qraivy.preview.unsaved")}</div>
        </div>
      ) : null}
      <main className="relative pb-16">
        <PageRenderer />
      </main>
    </div>
  );
}
