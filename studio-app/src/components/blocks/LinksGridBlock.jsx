import { ArrowUpRight } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useTx, BlockHead, openDemo } from "./shared";

export default function LinksGridBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="LINKS" title={t(c.title)} />
      <div className="grid grid-cols-2 gap-3">
        {(c.links || []).map((l, i) => (
          <a
            key={i}
            href={l.url || "#"}
            onClick={(e) => {
              e.preventDefault();
              openDemo(l.url, lang);
            }}
            target="_blank"
            rel="noreferrer"
            data-testid={`grid-link-${i}`}
            className={`group relative block overflow-hidden rounded-2xl border border-line bg-qr-surface ${
              block.variant === "compact" ? "aspect-[16/10]" : "aspect-[3/4]"
            }`}
          >
            <img
              src={l.image}
              alt={t(l.title)}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/40 backdrop-blur border border-white/20 text-white flex items-center justify-center opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
            <div className="absolute bottom-0 inset-x-0 p-3">
              <div className="text-[13px] font-semibold text-white leading-tight">{t(l.title)}</div>
              {block.variant !== "compact" && l.subtitle ? (
                <div className="mt-0.5 text-[11px] text-white/70 leading-snug">{t(l.subtitle)}</div>
              ) : null}
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
