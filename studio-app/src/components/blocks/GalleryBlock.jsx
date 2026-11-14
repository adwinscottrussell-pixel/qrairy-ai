import { useState } from "react";
import { Expand } from "lucide-react";
import Lightbox from "../Lightbox";
import { useTx, BlockHead } from "./shared";
import { isAiStarterPhoto, AI_LABEL } from "../../lib/nativePage";

export default function GalleryBlock({ block, index }) {
  const t = useTx();
  const [open, setOpen] = useState(null);
  const c = block.content;
  const images = c.images || [];

  const cell = (src, i, cls) => (
    <button
      key={i}
      onClick={() => setOpen(src)}
      data-testid={`gallery-image-${i}`}
      className={`group relative overflow-hidden rounded-2xl border border-line bg-qr-surface ${cls}`}
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
      />
      {isAiStarterPhoto(src) ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-black/55 backdrop-blur px-2 py-0.5 font-mono text-[9px] tracking-[0.08em] text-white/90" data-testid="ai-label">
          {AI_LABEL}
        </span>
      ) : null}
      <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 backdrop-blur border border-white/20 text-white flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <Expand className="w-3.5 h-3.5" />
      </span>
    </button>
  );

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="GALLERY" title={t(c.title)} />
      {block.variant === "carousel" ? (
        <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:-mx-6 sm:px-6">
          {images.map((src, i) =>
            cell(src, i, "snap-center shrink-0 w-[240px] sm:w-[280px] aspect-[4/5]")
          )}
        </div>
      ) : block.variant === "grid" ? (
        <div className="grid grid-cols-2 gap-3">
          {images.map((src, i) => cell(src, i, "aspect-square w-full"))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {images[0] ? cell(images[0], 0, "col-span-2 aspect-[2/1] w-full") : null}
          {images.slice(1).map((src, i) => cell(src, i + 1, "aspect-square w-full"))}
        </div>
      )}
      <Lightbox src={open} onClose={() => setOpen(null)} />
    </section>
  );
}
