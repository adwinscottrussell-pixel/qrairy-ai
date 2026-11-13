import { ArrowRight } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useTx, BlockHead, openDemo } from "./shared";

export default function LinksListBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="LINKS" title={t(c.title)} />
      <div className="flex flex-col gap-2.5">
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
            data-testid={`list-link-${i}`}
            className="group flex items-center gap-3.5 rounded-2xl border border-line bg-qr-surface p-3 transition-all duration-300 hover:border-qr-sun/50 hover:-translate-y-0.5"
          >
            {l.image ? (
              <img src={l.image} alt="" loading="lazy" className="w-12 h-12 rounded-xl object-cover shrink-0" />
            ) : null}
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold leading-tight">{t(l.title)}</span>
              {block.variant !== "compact" && l.subtitle ? (
                <span className="mt-0.5 block text-[11.5px] text-qr-dim truncate">{t(l.subtitle)}</span>
              ) : null}
            </span>
            <span className="w-8 h-8 rounded-full border border-line flex items-center justify-center text-qr-dim transition-all duration-300 group-hover:bg-qr-sun group-hover:text-black group-hover:border-qr-sun">
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
