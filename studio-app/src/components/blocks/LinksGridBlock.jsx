import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useTx, BlockHead, useLinkProps } from "./shared";

// E6.3: a card without a picture gets a warm, dark panel (the same in light and dark theme, so the white title stays
// readable) instead of an empty <img>; never a broken-image icon. NOVA's cards all have pictures, so NOVA is unchanged.
export const GRID_PLACEHOLDER_BG =
  "radial-gradient(120% 80% at 85% 0%, rgba(255,106,0,0.30), transparent 60%), linear-gradient(160deg, #3A2414 0%, #1B110A 100%)";
// E6.3: on a QRAIVY page an odd last card spans both columns, at about the height of the other cards (no stretched picture:
// object-cover crops the centre). 3:4 cards -> 3:2 across two columns, 16:10 cards -> 16:5.
export function cardAspect(variant, wide) {
  if (variant === "compact") return wide ? "col-span-2 aspect-[16/5]" : "aspect-[16/10]";
  return wide ? "col-span-2 aspect-[3/2]" : "aspect-[3/4]";
}

export default function LinksGridBlock({ block, index }) {
  const t = useTx();
  const c = block.content;
  const linkProps = useLinkProps();
  const { source } = usePage();
  const links = c.links || [];
  const oddLastWide = !!source && source.mode === "qraivy" && links.length % 2 === 1;

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="LINKS" title={t(c.title)} />
      <div className="grid grid-cols-2 gap-3">
        {links.map((l, i) => (
          <a
            key={i}
            {...linkProps(l.url)}
            data-testid={`grid-link-${i}`}
            className={`group relative block overflow-hidden rounded-2xl border border-line bg-qr-surface ${cardAspect(
              block.variant,
              oddLastWide && i === links.length - 1
            )}`}
          >
            {l.image ? (
              <img
                src={l.image}
                alt={t(l.title)}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
              />
            ) : (
              <span className="absolute inset-0" style={{ background: GRID_PLACEHOLDER_BG }} data-testid="grid-link-placeholder" aria-hidden="true">
                <ImageIcon className="absolute top-3 left-3 w-4 h-4 text-white/35" />
              </span>
            )}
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
