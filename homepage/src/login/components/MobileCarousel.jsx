import PhoneCard from "./PhoneCard";
import { MOBILE_IDS } from "@/login/previewRegistry";
import { useLogin } from "../LoginContext";

export default function MobileCarousel({ onOpen }) {
    const { t } = useLogin();
    return (
        <section data-testid="mobile-carousel" className="relative overflow-hidden pb-10 pt-2 md:hidden">
            <p className="px-7 pb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-500">
                {t.carouselLabel}
            </p>
            <div className="marquee-wrap overflow-hidden">
                <div className="marquee-track" style={{ "--dur": "48s" }}>
                    {[0, 1].map((d) => (
                        <div key={d} className="flex gap-5 pr-5" aria-hidden={d === 1 || undefined}>
                            {MOBILE_IDS.map((p) => (
                                <div key={p.id} className="w-[228px] flex-none">
                                    <PhoneCard
                                        id={p.id}
                                        height={486}
                                        dup={d === 1}
                                        onOpen={() => onOpen(p)}
                                    >
                                        <p.Component />
                                    </PhoneCard>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#0B0B0D] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0B0B0D] to-transparent" />
        </section>
    );
}
