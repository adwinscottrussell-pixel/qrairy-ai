// A QRAIVY section the new Studio cannot show yet (lib/qraivyAdapter.js).
// Fixed texts only: no customer content, no links, no demo content.
import { Info } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { tx } from "../../lib/utils";

const REASONS = ["live_data", "no_equivalent", "unknown_type", "malformed"];

export default function QraivyPlaceholderBlock({ block }) {
  const { t, lang } = usePage();
  const c = block.content || {};
  const reason = REASONS.includes(c.reason) ? c.reason : "unknown_type";
  return (
    <section className="py-6 px-4 sm:px-6" data-testid="qraivy-placeholder">
      <div className="rounded-2xl border border-dashed border-line bg-qr-surface/60 p-4 flex items-start gap-3">
        <span className="w-8 h-8 rounded-full bg-qr-surface2 border border-line flex items-center justify-center text-qr-dim shrink-0">
          <Info className="w-3.5 h-3.5" />
        </span>
        <span className="min-w-0">
          <span className="block font-mono text-[9.5px] uppercase tracking-[0.18em] text-qr-dim">{t("qraivy.placeholderTitle")}</span>
          <span className="mt-0.5 block text-[13.5px] font-semibold" data-testid="qraivy-placeholder-label">{tx(c.label, lang)}</span>
          <span className="mt-1 block text-[12px] leading-relaxed text-qr-dim">{t(`qraivy.reason.${reason}`)}</span>
        </span>
      </div>
    </section>
  );
}
