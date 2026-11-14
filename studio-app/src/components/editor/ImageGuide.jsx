// E5: the compact, collapsible Image Guide for one image field of the selected block's CURRENT layout
// (switching the layout updates the sizes). Copy buttons use the clipboard; the ChatGPT link only opens ChatGPT
// with the prompt filled in (nothing is sent by the Studio).
import { useState } from "react";
import { toast } from "sonner";
import { ChevronDown, Copy, Sparkles, ExternalLink, Ruler } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { imageSpecs, dimensionsText, aiPrompt, chatGptUrl, FORMATS_LABEL } from "../../lib/imageGuide";
import { cn } from "../../lib/utils";

async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch (e) {
    toast.info(text);
  }
}

export default function ImageGuide({ block, pageName }) {
  const { t, editLang } = usePage();
  const [open, setOpen] = useState(false);
  const specs = imageSpecs(block.type, block.variant);
  if (!specs.length) return null;
  const main = specs[0];
  return (
    <div className="rounded-xl border border-line bg-qr-bg/40" data-testid="image-guide" data-variant={block.variant}>
      <button
        onClick={() => setOpen((v) => !v)}
        data-testid="image-guide-toggle"
        aria-expanded={open}
        className="w-full flex items-center gap-2 px-3 py-2 text-left font-mono text-[10px] uppercase tracking-[0.14em] text-qr-dim hover:text-qr-ink transition-colors"
      >
        <Ruler className="w-3.5 h-3.5 text-qr-sun" />
        <span className="flex-1 truncate" data-testid="image-guide-summary">
          {t("guide.title")} · {dimensionsText(main)}
        </span>
        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", open ? "rotate-180" : "")} />
      </button>
      {open ? (
        <div className="px-3 pb-3 flex flex-col gap-2 text-[11.5px] leading-relaxed text-qr-dim" data-testid="image-guide-body">
          {specs.map((s, i) => (
            <div key={i} className="flex flex-col gap-0.5" data-testid={`image-guide-spec-${i}`}>
              {s.which ? <span className="font-semibold text-qr-ink">{t(`guide.which.${s.which}`)}</span> : null}
              <span>
                {t("guide.size")}: <span className="font-mono text-qr-ink" data-testid={`image-guide-dims-${i}`}>{s.w} × {s.h} px</span> · {t("guide.ratio")}{" "}
                <span className="font-mono text-qr-ink">{s.ratio}</span>
              </span>
              <span>{t(`guide.crop.${s.crop}`)}</span>
            </div>
          ))}
          <span>
            {t("guide.formats")}: {FORMATS_LABEL} · {t("guide.max")}
          </span>
          <span>{t("guide.aiNote")}</span>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              onClick={() => copy(specs.map(dimensionsText).join(" / "), t("common.copied"))}
              data-testid="image-guide-copy-dims"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-qr-ink hover:border-qr-sun transition-colors"
            >
              <Copy className="w-3 h-3" /> {t("guide.copyDims")}
            </button>
            <button
              onClick={() => copy(aiPrompt(block.type, main, { name: pageName, lang: editLang }), t("common.copied"))}
              data-testid="image-guide-copy-prompt"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-qr-ink hover:border-qr-sun transition-colors"
            >
              <Sparkles className="w-3 h-3" /> {t("guide.copyPrompt")}
            </button>
            <a
              href={chatGptUrl(aiPrompt(block.type, main, { name: pageName, lang: editLang }))}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="image-guide-chatgpt"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[11px] text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
            >
              <ExternalLink className="w-3 h-3" /> {t("guide.chatgpt")}
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
