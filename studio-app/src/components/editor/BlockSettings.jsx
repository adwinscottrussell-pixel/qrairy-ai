import { useState } from "react";
import { ArrowLeft, Trash2, Eye, EyeOff } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { BLOCK_MAP } from "../../data/blocksRegistry";
import { cn, tx } from "../../lib/utils";
import { PLACEHOLDER_TYPE } from "../../lib/qraivyAdapter";
import { imageSpecs, dimensionsText } from "../../lib/imageGuide";

export const QRAIVY_HIDDEN_FIELDS = { hero: ["ctaLabel", "ctaTarget"] };
// E6.3.1: block types whose recommended picture size is shown right under the layout buttons (QRAIVY pages only)
export const SIZE_UNDER_LAYOUT = ["linksGrid"];
import { Field, FieldControl } from "./fields";

export default function BlockSettings({ block, onBack }) {
  const { setContent, updateBlock, removeBlock, t, lang, editLang, setEditLang, source } = usePage();
  // a QRAIVY page: the hero button only scrolls to demo blocks (music, events, newsletter), so it is not offered
  const hidden = source && source.mode === "qraivy" ? QRAIVY_HIDDEN_FIELDS[block.type] || [] : [];
  const meta = BLOCK_MAP[block.type];
  const [confirmDelete, setConfirmDelete] = useState(false);
  const Icon = meta?.icon;
  const sizeSpec = source && source.mode === "qraivy" && SIZE_UNDER_LAYOUT.includes(block.type) ? imageSpecs(block.type, block.variant)[0] : null;

  const doDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    removeBlock(block.id);
    onBack();
  };

  return (
    <div className="flex flex-col gap-4" data-testid="block-settings">
      <div className="flex items-center gap-2.5">
        <button
          onClick={onBack}
          data-testid="settings-back"
          className="w-9 h-9 rounded-xl border border-line flex items-center justify-center text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[14.5px] font-semibold leading-tight">
            {Icon ? <Icon className="w-4 h-4 text-qr-sun shrink-0" /> : null}
            <span className="truncate">{meta ? tx(meta.name, lang) : block.type === PLACEHOLDER_TYPE ? tx(block.content?.label, lang) : block.type}</span>
          </div>
          <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim truncate">
            {block.id}
          </div>
        </div>
        <button
          onClick={() => updateBlock(block.id, (b) => ({ visible: b.visible === false }))}
          data-testid="settings-visibility"
          aria-label="Toggle visibility"
          className="w-9 h-9 rounded-xl border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors"
        >
          {block.visible === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>

      {meta && meta.variants.length > 1 ? (
        <Field label={t("common.layout")}>
          <div className="flex flex-wrap gap-1.5">
            {meta.variants.map((v) => (
              <button
                key={v.key}
                onClick={() => updateBlock(block.id, { variant: v.key })}
                data-testid={`variant-${v.key}`}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                  block.variant === v.key
                    ? "border-qr-sun text-qr-sun bg-qr-sun/10"
                    : "border-line text-qr-dim hover:border-qr-dim"
                )}
              >
                {t(`variant.${v.key}`)}
              </button>
            ))}
          </div>
          {sizeSpec ? (
            <span className="text-[11.5px] font-medium leading-snug text-[color:var(--qr-ok)]" data-testid="layout-image-size">
              {t("guide.size")}: {dimensionsText(sizeSpec)}
            </span>
          ) : null}
        </Field>
      ) : null}

      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim">{t("studio.editLang")}</span>
        <div className="ml-auto flex rounded-full border border-line p-0.5">
          {["en", "de"].map((l) => (
            <button
              key={l}
              onClick={() => setEditLang(l)}
              data-testid={`edit-lang-${l}`}
              className={cn(
                "px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors",
                editLang === l ? "bg-qr-sun text-black font-semibold" : "text-qr-dim hover:text-qr-ink"
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      {(meta?.fields || []).filter((f) => !hidden.includes(f.key)).map((f, i) => (
        <Field key={f.key} label={`${tx(f.label, editLang)}`}>
          <FieldControl field={f} block={block} value={block.content?.[f.key]} onChange={(v) => setContent(block.id, f.key, v)} />
        </Field>
      ))}

      <button
        onClick={doDelete}
        data-testid="settings-delete"
        className={cn(
          "mt-2 inline-flex items-center justify-center gap-2 rounded-xl border py-3 text-[12.5px] font-semibold transition-colors",
          confirmDelete
            ? "border-qr-rose text-qr-rose bg-qr-rose/10"
            : "border-line text-qr-dim hover:text-qr-rose hover:border-qr-rose"
        )}
      >
        <Trash2 className="w-4 h-4" />
        {confirmDelete ? t("studio.deleteHint") : t("common.remove")}
      </button>
    </div>
  );
}
