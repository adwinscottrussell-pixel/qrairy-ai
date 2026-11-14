// Save Draft everywhere a QRAIVY page is edited (E5.1): one status rule, a compact toolbar control (desktop preview
// toolbar + phone header) and the confirmation / error messages, shared by the page bar and the block editor.
// All of it calls the one existing q.saveDraft (revision check, sign-in, conflict handling unchanged).
import { Save, Loader2, Check, AlertTriangle } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { summarize } from "../../lib/qraivyAdapter";
import { cn } from "../../lib/utils";

export const ERROR_STATES = ["conflict", "invalid", "unverified", "forbidden", "notfound", "limit", "unavailable", "error", "offline", "timeout"];

// the one status rule: saving > unsaved changes > error > saved > clean
export function saveStatus({ save, dirty, savedV2, t }) {
  if (save.state === "saving") return { key: "saving", tone: "dim", icon: Loader2, spin: true, text: t("qraivy.save.saving") };
  if (dirty) return { key: "unsaved", tone: "warn", icon: AlertTriangle, text: t("qraivy.save.unsaved") };
  if (save.state === "saved") return { key: "saved", tone: "ok", icon: Check, text: t("qraivy.save.saved") };
  return { key: "clean", tone: "dim", icon: Check, text: savedV2 ? t("qraivy.save.upToDate") : t("qraivy.save.notInNewFormat") };
}
// Save is offered only when it would change something (or the page is not yet in the new format)
export const canSave = ({ save, dirty, savedV2 }) => !(save.state === "saving" || save.state === "confirm" || (!dirty && savedV2));

export function useQraivySave(q) {
  const { source, t, blocks, dirty } = usePage();
  if (!q || source.mode !== "qraivy") return null;
  const save = q.save || { state: "idle" };
  const savedV2 = source.meta.schemaVersion === 2;
  const failed = ERROR_STATES.includes(save.state);
  return {
    save, dirty, savedV2, t, source, failed,
    status: saveStatus({ save, dirty, savedV2, t }),
    enabled: canSave({ save, dirty, savedV2 }),
    doSave: (confirm) => q.saveDraft({ blocks, source, confirm }),
  };
}

// compact control: status (text from sm up, dot on phones) + Save button. variant "toolbar" | "mobile"
export function QraivySaveButton({ q, variant = "toolbar" }) {
  const s = useQraivySave(q);
  if (!s) return null;
  const { status, enabled, failed, t } = s;
  const id = variant === "mobile" ? "mobile" : "toolbar";
  const dot = failed ? "bg-qr-rose" : status.key === "unsaved" ? "bg-qr-gold" : status.key === "saved" ? "bg-emerald-400" : "bg-qr-dim/60";
  return (
    <span className="inline-flex items-center gap-2 min-w-0" data-testid={`${id}-save`}>
      <span
        data-testid={`${id}-save-status`}
        data-state={failed && status.key !== "saving" ? "error" : status.key}
        title={failed ? t(`qraivy.save.${s.save.state}`) : status.text}
        className={cn(
          "min-w-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] truncate",
          variant === "mobile" ? "hidden" : "hidden 2xl:inline-flex",
          failed ? "text-qr-rose" : status.tone === "warn" ? "text-qr-gold" : status.tone === "ok" ? "text-emerald-400" : "text-qr-dim"
        )}
      >
        <status.icon className={cn("w-3.5 h-3.5 shrink-0", status.spin ? "animate-spin" : "")} />
        <span className="truncate">{failed && status.key !== "saving" ? t("qraivy.save.failedShort") : status.text}</span>
      </span>
      <button
        onClick={() => s.doSave(false)}
        disabled={!enabled}
        data-testid={`${id}-save-draft`}
        aria-label={t("qraivy.save.button") + " · " + status.text}
        title={status.text}
        className={cn(
          "relative shrink-0 inline-flex items-center gap-1.5 rounded-full bg-qr-sun text-black font-semibold transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100",
          variant === "mobile" ? "h-8 w-8 justify-center" : "h-9 w-9 justify-center xl:w-auto xl:px-3.5 text-[12px]"
        )}
      >
        {status.key === "saving" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
        {variant === "mobile" ? null : <span className="hidden xl:inline">{t("qraivy.save.button")}</span>}
        {/* unsaved / failed / saved marker, visible even when the text label is hidden */}
        <span aria-hidden="true" className={cn("absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-qr-bg", dot, status.key === "clean" ? "hidden" : "")} />
      </button>
    </span>
  );
}

// first-save confirmation and refusals; rendered by the page bar and above the block editor (never both at once)
export function QraivySaveMessages({ q }) {
  const s = useQraivySave(q);
  if (!s) return null;
  const { save, t, source } = s;
  const sum = summarize(source.report);
  return (
    <>
      {save.state === "confirm" ? (
        <div className="rounded-xl border border-qr-gold/50 bg-qr-gold/10 p-3 flex flex-col gap-2" data-testid="qraivy-save-confirm">
          <div className="text-[12.5px] font-semibold">{t("qraivy.confirm.title")}</div>
          <ul className="text-[11.5px] leading-relaxed text-qr-dim list-disc pl-4">
            <li>{t("qraivy.confirm.kept")}</li>
            <li>{t("qraivy.confirm.notEditable").replace("{n}", String(sum.partial + sum.placeholder))}</li>
            <li>{t("qraivy.confirm.legacy")}</li>
            <li>{t("qraivy.confirm.notPublished")}</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => s.doSave(true)}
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

      {s.failed ? (
        <div className="rounded-xl border border-qr-rose/40 bg-qr-rose/10 p-3 text-[12px] leading-relaxed" data-testid={`qraivy-save-${save.state}`}>
          <div>{t(`qraivy.save.${save.state}`)}</div>
          <div className="mt-1 text-[11px] text-qr-dim" data-testid="qraivy-save-kept">{t("qraivy.save.keptEdits")}</div>
          {save.state === "invalid" && save.errors && save.errors.length ? (
            <div className="mt-1 font-mono text-[10px] text-qr-dim break-all">
              {save.errors.slice(0, 5).map((e) => (e.path ? e.path + ": " : "") + e.code).join(" · ")}
            </div>
          ) : null}
          {save.state === "conflict" ? (
            <button
              onClick={() => q.openPage(source.page.slug)}
              data-testid="qraivy-save-reload"
              className="mt-2 inline-flex items-center rounded-xl border border-line px-3 py-1.5 text-[11.5px] font-medium text-qr-ink hover:border-qr-dim transition-colors"
            >
              {t("qraivy.save.reload")}
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
