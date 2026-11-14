import { ArrowLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { usePage } from "../../context/PageContext";
import { BLOCK_MAP, CORE_TYPES, ENGAGEMENT_TYPES } from "../../data/blocksRegistry";
import { NATIVE_BLOCK_TYPES } from "../../lib/nativePage";
import { tx } from "../../lib/utils";

function CatalogItem({ type, onAdded }) {
  const { addBlock, t, lang } = usePage();
  const meta = BLOCK_MAP[type];
  const Icon = meta?.icon;
  return (
    <button
      onClick={() => {
        const nb = addBlock(type);
        if (nb) {
          toast.success(t("studio.added"));
          onAdded(nb.id);
        }
      }}
      data-testid={`add-block-${type}`}
      className="group flex items-center gap-3 rounded-2xl border border-line bg-qr-surface p-3.5 text-left transition-all duration-300 hover:border-qr-sun/60 hover:-translate-y-0.5"
    >
      <span className="w-10 h-10 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
        {Icon ? <Icon className="w-4.5 h-4.5 w-[18px] h-[18px]" /> : null}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold leading-tight">{tx(meta?.name, lang)}</span>
        <span className="mt-0.5 block text-[11px] leading-snug text-qr-dim">{tx(meta?.desc, lang)}</span>
      </span>
      <Plus className="w-4 h-4 text-qr-dim group-hover:text-qr-sun transition-colors" />
    </button>
  );
}

export default function AddBlockSheet({ onBack, onAdded }) {
  const { t, source } = usePage();
  // E4B: a native Studio V3 page offers only the QRAIVY blocks (neutral content); the demo keeps the full catalog
  const native = source.mode === "qraivy";
  return (
    <div className="flex flex-col gap-5" data-testid="add-block-sheet">
      <div className="flex items-center gap-2.5">
        <button
          onClick={onBack}
          data-testid="add-block-back"
          className="w-9 h-9 rounded-xl border border-line flex items-center justify-center text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="font-display text-xl font-semibold">{t("studio.addTitle")}</div>
      </div>

      {native ? (
        <div className="flex flex-col gap-2" data-testid="qraivy-add-catalog">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-qr-sun">{t("qraivy.addTitle")}</div>
          {NATIVE_BLOCK_TYPES.map((type) => (
            <CatalogItem key={type} type={type} onAdded={onAdded} />
          ))}
        </div>
      ) : (
      <>
      <div className="flex flex-col gap-2">
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-qr-sun">{t("studio.core")}</div>
        {CORE_TYPES.map((type) => (
          <CatalogItem key={type} type={type} onAdded={onAdded} />
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-qr-gold">{t("studio.engagement")}</div>
          <div className="mt-0.5 text-[11px] text-qr-dim">{t("studio.engagementHint")}</div>
        </div>
        {ENGAGEMENT_TYPES.map((type) => (
          <CatalogItem key={type} type={type} onAdded={onAdded} />
        ))}
      </div>
      </>
      )}
    </div>
  );
}
