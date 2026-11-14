// Shown above the block list while a QRAIVY page is open: which page, that it is
// read-only, and what the conversion could not show (field names only).
import { useState } from "react";
import { Lock, ChevronDown } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { summarize } from "../../lib/qraivyAdapter";
import { cn } from "../../lib/utils";

export default function QraivyPageBar() {
  const { source, t } = usePage();
  const [open, setOpen] = useState(false);
  if (source.mode !== "qraivy") return null;
  const { page, report, meta } = source;
  const s = summarize(report);
  const label = (entry) => {
    const block = entry.type === "unknown" ? null : entry.type;
    return block || t("qraivy.blockName");
  };

  return (
    <div className="rounded-2xl border border-line bg-qr-surface p-3.5 flex flex-col gap-2.5" data-testid="qraivy-page-bar">
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
          <Lock className="w-4 h-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold leading-tight truncate" data-testid="qraivy-page-name">{page.name}</span>
          <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim truncate">
            {t("qraivy.readOnly")} · {page.live ? t("qraivy.live") : t("qraivy.draft")} ·{" "}
            {meta.source === "draft" ? t("qraivy.fromDraft") : t("qraivy.fromLegacy")}
          </span>
        </span>
      </div>
      <div className="text-[11.5px] text-qr-dim" data-testid="qraivy-read-only-hint">{t("qraivy.readOnlyHint")}</div>
      <button
        onClick={() => setOpen((v) => !v)}
        data-testid="qraivy-report-toggle"
        className="flex items-center gap-2 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-qr-dim hover:text-qr-ink transition-colors"
      >
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open ? "rotate-180" : "")} />
        {t("qraivy.report")}: {s.converted} {t("qraivy.reportConverted")} · {s.partial} {t("qraivy.reportPartial")} · {s.placeholder}{" "}
        {t("qraivy.reportPlaceholder")}
      </button>
      {open ? (
        <ul className="flex flex-col gap-1.5 text-[11.5px] text-qr-dim" data-testid="qraivy-report">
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
