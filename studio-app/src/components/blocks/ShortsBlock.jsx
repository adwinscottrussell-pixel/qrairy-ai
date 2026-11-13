import { motion } from "framer-motion";
import { usePage } from "../../context/PageContext";
import { EASE } from "../../lib/utils";
import { useTx, BlockHead, PlayBadge, openDemo } from "./shared";

export default function ShortsBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  const videos = c.videos || [];

  const card = (v, i, cls) => (
    <a
      key={i}
      href={v.url || "#"}
      onClick={(e) => {
        e.preventDefault();
        openDemo(v.url, lang);
      }}
      target="_blank"
      rel="noreferrer"
      data-testid={`shorts-card-${i}`}
      className={`group relative block shrink-0 overflow-hidden rounded-2xl border border-line bg-qr-surface ${cls}`}
    >
      <img
        src={v.thumb}
        alt={t(v.title)}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
      {v.duration ? (
        <span className="absolute top-2.5 right-2.5 font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-black/45 backdrop-blur text-white/90">
          {v.duration}
        </span>
      ) : null}
      <span className="absolute inset-0 flex items-center justify-center opacity-90 transition-transform duration-300 group-hover:scale-110">
        <PlayBadge />
      </span>
      <span className="absolute bottom-2.5 left-3 right-3 text-[11.5px] leading-snug font-medium text-white line-clamp-2">
        {t(v.title)}
      </span>
    </a>
  );

  return (
    <section className="py-8 sm:py-10">
      <div className="px-4 sm:px-6">
        <BlockHead index={index} code="SHORTS" title={t(c.title)} />
      </div>
      {block.variant === "stack" ? (
        <div className="px-4 sm:px-6 grid grid-cols-2 gap-3">
          {videos.map((v, i) => card(v, i, "w-full aspect-[9/16]"))}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory px-4 sm:px-6 pb-1 -mx-0">
          {videos.map((v, i) => card(v, i, "w-[138px] sm:w-[152px] aspect-[9/16] snap-start"))}
        </div>
      )}
    </section>
  );
}
