import { usePage } from "../../context/PageContext";
import { useTx, BlockHead, PlayBadge, openDemo } from "./shared";

function Thumb({ src, alt, className = "" }) {
  return (
    <span className={`relative block overflow-hidden rounded-xl bg-qr-surface2 ${className}`}>
      <img src={src} alt={alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
      <span className="absolute inset-0 flex items-center justify-center">
        <PlayBadge className="scale-[0.82]" />
      </span>
    </span>
  );
}

export default function VideosBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="VIDEOS" title={t(c.title)} />
      {block.variant === "list" ? (
        <div className="flex flex-col gap-2.5">
          {(c.videos || []).map((v, i) => (
            <a
              key={i}
              href={v.url || "#"}
              onClick={(e) => {
                e.preventDefault();
                openDemo(v.url, lang);
              }}
              target="_blank"
              rel="noreferrer"
              data-testid={`video-row-${i}`}
              className="group flex items-center gap-3.5 rounded-2xl border border-line bg-qr-surface p-2.5 transition-colors duration-300 hover:border-qr-sun/50"
            >
              <Thumb src={v.thumb} alt={t(v.title)} className="w-32 sm:w-40 aspect-video shrink-0 group-hover:scale-[1.0] transition-transform" />
              <span className="text-[13px] font-medium leading-snug line-clamp-2">{t(v.title)}</span>
            </a>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {(c.videos || []).map((v, i) => (
            <a
              key={i}
              href={v.url || "#"}
              onClick={(e) => {
                e.preventDefault();
                openDemo(v.url, lang);
              }}
              target="_blank"
              rel="noreferrer"
              data-testid={`video-card-${i}`}
              className="group block"
            >
              <Thumb src={v.thumb} alt={t(v.title)} className="aspect-video w-full transition-transform duration-500 group-hover:scale-[1.02]" />
              <div className="mt-2 text-[12px] font-medium leading-snug line-clamp-2 text-qr-ink/90">{t(v.title)}</div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
