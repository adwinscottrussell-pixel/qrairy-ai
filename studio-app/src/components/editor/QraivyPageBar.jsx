// Shown above the block list while a QRAIVY page is open: which page, Save Draft (E4) with its states,
// the one-time confirmation before the first save in the new format, and what the editor cannot show.
// Field names only, never stored content.
import { useState } from "react";
import { FileText, ChevronDown, Save, Loader2, Check, AlertTriangle } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { summarize } from "../../lib/qraivyAdapter";
import { exampleContent } from "../../lib/nativePage";
import { cn } from "../../lib/utils";

const ERROR_STATES = ["conflict", "invalid", "unverified", "forbidden", "notfound", "limit", "unavailable", "error", "offline", "timeout"];

export default function QraivyPageBar({ q }) {
  const { source, t, blocks, dirty } = usePage();
  const [open, setOpen] = useState(false);
  if (source.mode !== "qraivy") return null;
  const { page, report, meta } = source;
  const s = summarize(report);
  const save = (q && q.save) || { state: "idle" };
  const label = (entry) => (entry.type === "unknown" ? t("qraivy.blockName") : entry.type);
  const savedV2 = meta.schemaVersion === 2;
  // E4B review: template example content still on the page (reviewed before anything can be published)
  const examples = exampleContent(blocks);
  const exampleHours = examples.some((e) => e.kind === "example_hours");
  const aiPhotos = examples.filter((e) => e.kind === "ai_photo").reduce((n, e) => n + e.count, 0);

  let status;
  if (save.state === "saving") status = { tone: "dim", icon: Loader2, spin: true, text: t("qraivy.save.saving") };
  else if (dirty) status = { tone: "warn", icon: AlertTriangle, text: t("qraivy.save.unsaved") };
  else if (save.state === "saved") status = { tone: "ok", icon: Check, text: t("qraivy.save.saved") };
  else status = { tone: "dim", icon: Check, text: savedV2 ? t("qraivy.save.upToDate") : t("qraivy.save.notInNewFormat") };

  const doSave = (confirm) => q && q.saveDraft({ blocks, source, confirm });

  return (
    <div className="rounded-2xl border border-line bg-qr-surface p-3.5 flex flex-col gap-2.5" data-testid="qraivy-page-bar">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
          <FileText className="w-4 h-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold leading-tight truncate" data-testid="qraivy-page-name">{page.name}</span>
          <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim truncate">
            {t("qraivy.draftNotPublished")} · {page.live ? t("qraivy.live") : t("qraivy.draft")} ·{" "}
            {meta.native ? t("qraivy.fromNative") : savedV2 ? t("qraivy.fromNewFormat") : meta.source === "draft" ? t("qraivy.fromDraft") : t("qraivy.fromLegacy")}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span
          data-testid="qraivy-save-status"
          data-state={save.state === "saving" ? "saving" : dirty ? "unsaved" : save.state === "saved" ? "saved" : "clean"}
          className={cn(
            "min-w-0 flex-1 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] truncate",
            status.tone === "warn" ? "text-qr-gold" : status.tone === "ok" ? "text-emerald-400" : "text-qr-dim"
          )}
        >
          <status.icon className={cn("w-3.5 h-3.5 shrink-0", status.spin ? "animate-spin" : "")} />
          <span className="truncate">{status.text}</span>
        </span>
        <button
          onClick={() => doSave(false)}
          disabled={save.state === "saving" || save.state === "confirm" || (!dirty && savedV2)}
          data-testid="qraivy-save-draft"
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-qr-sun text-black px-3.5 py-2 text-[12.5px] font-semibold transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100"
        >
          <Save className="w-3.5 h-3.5" />
          {t("qraivy.save.button")}
        </button>
      </div>

      {examples.length ? (
        <div className="rounded-xl border border-qr-gold/50 bg-qr-gold/10 p-3 flex flex-col gap-1" data-testid="qraivy-example-content">
          <div className="text-[12px] font-semibold">{t("qraivy.example.title")}</div>
          <ul className="text-[11.5px] leading-relaxed text-qr-dim list-disc pl-4">
            {exampleHours ? <li data-testid="qraivy-example-hours">{t("qraivy.example.hours")}</li> : null}
            {aiPhotos ? <li data-testid="qraivy-example-ai">{t("qraivy.example.ai").replace("{n}", String(aiPhotos))}</li> : null}
          </ul>
          <div className="text-[11px] text-qr-dim">{t("qraivy.example.review")}</div>
        </div>
      ) : null}

      {save.state === "confirm" ? (
        <div className="rounded-xl border border-qr-gold/50 bg-qr-gold/10 p-3 flex flex-col gap-2" data-testid="qraivy-save-confirm">
          <div className="text-[12.5px] font-semibold">{t("qraivy.confirm.title")}</div>
          <ul className="text-[11.5px] leading-relaxed text-qr-dim list-disc pl-4">
            <li>{t("qraivy.confirm.kept")}</li>
            <li>{t("qraivy.confirm.notEditable").replace("{n}", String(s.partial + s.placeholder))}</li>
            <li>{t("qraivy.confirm.legacy")}</li>
            <li>{t("qraivy.confirm.notPublished")}</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => doSave(true)}
              data-testid="qraivy-save-confirm-yes"
              className="inline-flex items-center gap-1.5 rounded-xl bg-qr-sun text-black px-3.5 py-2 text-[12px] font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              {t("qraivy.confirm.yes")}
            </button>
            <button
              onClick={() => q.clearSaveState()}
              data-testid="qraivy-save-confirm-cancel"
              className="inline-flex items-center rounded-xl border border-line px-3.5 py-2 text-[12px] font-medium text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
            >
              {t("qraivy.confirm.cancel")}
            </button>
          </div>
        </div>
      ) : null}

      {ERROR_STATES.includes(save.state) ? (
        <div className="rounded-xl border border-qr-rose/40 bg-qr-rose/10 p-3 text-[12px] leading-relaxed" data-testid={`qraivy-save-${save.state}`}>
          <div>{t(`qraivy.save.${save.state}`)}</div>
          {save.state === "invalid" && save.errors && save.errors.length ? (
            <div className="mt-1 font-mono text-[10px] text-qr-dim break-all">
              {save.errors.slice(0, 5).map((e) => (e.path ? e.path + ": " : "") + e.code).join(" · ")}
            </div>
          ) : null}
          {save.state === "conflict" ? (
            <button
              onClick={() => q.openPage(page.slug)}
              data-testid="qraivy-save-reload"
              className="mt-2 inline-flex items-center rounded-xl border border-line px-3 py-1.5 text-[11.5px] font-medium text-qr-ink hover:border-qr-dim transition-colors"
            >
              {t("qraivy.save.reload")}
            </button>
          ) : null}
        </div>
      ) : null}

      {meta.native ? null : (
      <button
        onClick={() => setOpen((v) => !v)}
        data-testid="qraivy-report-toggle"
        className="flex items-center gap-2 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-qr-dim hover:text-qr-ink transition-colors"
      >
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open ? "rotate-180" : "")} />
        {t("qraivy.report")}: {s.converted} {t("qraivy.reportConverted")} · {s.partial} {t("qraivy.reportPartial")} · {s.placeholder}{" "}
        {t("qraivy.reportPlaceholder")}
      </button>
      )}
      {open && !meta.native ? (
        <ul className="flex flex-col gap-1.5 text-[11.5px] text-qr-dim" data-testid="qraivy-report">
          {report.savedInNewFormat ? (
            <li className="rounded-xl border border-line px-3 py-2 text-[11px]" data-testid="qraivy-report-preserved">{t("qraivy.reportPreserved")}</li>
          ) : null}
          {report.sections.map((e) => (
            <li key={e.index} className="rounded-xl border border-line px-3 py-2" data-testid={`qraivy-report-${e.index}`}>
              <span className="font-semibold text-qr-ink">{label(e)}</span>
              {e.shownAs ? <span> → {e.shownAs}</span> : null}
              <span> · {e.status === "placeholder" ? t("qraivy.reportPlaceholder") : e.status === "partial" ? t("qraivy.reportPartial") : t("qraivy.reportConverted")}</span>
              {e.hidden ? <span> · {t("qraivy.hidden")}</span> : null}
              {e.notShown && e.notShown.length ? (
                <span className="block font-mono text-[10px]">{t("qraivy.notShown")}: {e.notShown.join(", ")}</span>
              ) : null}
              {e.notes && e.notes.length ? (
                <span className="block font-mono text-[10px]">{e.notes.map((n) => t(`qraivy.note.${n}`)).join(", ")}</span>
              ) : null}
            </li>
          ))}
          {report.design.length ? (
            <li className="rounded-xl border border-line px-3 py-2 font-mono text-[10px]" data-testid="qraivy-report-design">
              {t("qraivy.designNotShown")}: {report.design.join(", ")}
            </li>
          ) : null}
          {report.pagesNotShown ? (
            <li className="rounded-xl border border-line px-3 py-2 font-mono text-[10px]">
              {t("qraivy.morePages")}: {report.pagesNotShown}
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
