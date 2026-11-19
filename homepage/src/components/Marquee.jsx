import { useLang } from "../lang/LanguageContext";

export default function Marquee() {
  const { t } = useLang();
  const items = t.marquee;
  const row = (hidden) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={i} className="flex items-center">
          <span className="whitespace-nowrap px-6 font-display text-2xl font-semibold uppercase tracking-tight text-white/35 sm:px-10 sm:text-3xl">
            {it}
          </span>
          <span className="inline-block h-2.5 w-2.5 rotate-45 bg-orange/80" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden border-y border-white/8 bg-navy py-6">
      <div className="animate-marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-navy to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-navy to-transparent" />
    </div>
  );
}
