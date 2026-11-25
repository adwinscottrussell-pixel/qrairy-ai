import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import PhoneCard from "./PhoneCard";
import { COLUMNS } from "@/login/previewRegistry";
import { useLogin } from "../LoginContext";

const SPEEDS = [25, 23, 24];

export default function ShowcasePanel({ onOpen }) {
    const { t } = useLogin();
    const MARQUEE_ITEMS = t.marquee;
    const trackRefs = useRef([]);
    const hoverRef = useRef(null);
    const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    useEffect(() => {
        if (reduce) return;
        const factors = [1, 1, 1];
        const offsets = [0, 0, 0];
        let last = performance.now();
        let raf;
        const tick = (now) => {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            const lightboxOpen = document.body.classList.contains("lightbox-open");
            trackRefs.current.forEach((track, i) => {
                if (!track) return;
                const half = track.scrollHeight / 2;
                if (half < 50) return;
                const target = lightboxOpen ? 0 : hoverRef.current === i ? 0.15 : 1;
                factors[i] += (target - factors[i]) * Math.min(1, dt * 6);
                offsets[i] = (offsets[i] + SPEEDS[i] * factors[i] * dt) % half;
                track.style.transform =
                    i % 2 === 1
                        ? `translateY(${-(half - offsets[i])}px)`
                        : `translateY(${-offsets[i]}px)`;
            });
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [reduce]);

    return (
        <section
            data-testid="showcase-panel"
            className="relative hidden h-full select-none overflow-hidden md:block md:w-[55%]"
        >
            <div className="pointer-events-none absolute -top-40 right-[-10%] h-[480px] w-[480px] rounded-full bg-[#FF5A1F]/[0.12] blur-[140px]" />
            <div className="pointer-events-none absolute bottom-[-15%] left-[-8%] h-[380px] w-[380px] rounded-full bg-white/[0.04] blur-[130px]" />

            <motion.div
                className="absolute inset-x-0 bottom-0 top-[68px] flex items-center justify-center"
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 90 }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            >
                <motion.div
                    className="showcase-grid"
                    style={{ transform: "rotate(-5deg) scale(1.06)" }}
                >
                    {COLUMNS.map((col, ci) => (
                        <div
                            key={ci}
                            data-testid={`showcase-col-${ci + 1}`}
                            className={`col-wrap ${ci === 2 ? "hidden xl:block" : ""} ${
                                ci === 1 ? "mt-[-56px]" : ci === 2 ? "mt-[24px]" : ""
                            }`}
                            onMouseEnter={() => (hoverRef.current = ci)}
                            onMouseLeave={() => (hoverRef.current = null)}
                        >
                            <div ref={(el) => (trackRefs.current[ci] = el)} className="col-track">
                                {[0, 1].map((dupIdx) => (
                                    <div key={dupIdx} className="flex flex-col gap-7 pb-7">
                                        {col.map((p) => (
                                            <PhoneCard
                                                key={p.id}
                                                id={p.id}
                                                height={p.height}
                                                dup={dupIdx === 1}
                                                onOpen={() => onOpen(p)}
                                            >
                                                <p.Component />
                                            </PhoneCard>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </motion.div>
            </motion.div>

            <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-14 bg-gradient-to-r from-[#0B0B0D]/90 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-16 bg-gradient-to-l from-[#0B0B0D]/90 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 top-12 z-20 h-16 bg-gradient-to-b from-[#0B0B0D]/90 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/50 to-transparent" />

            <div className="relative z-30 flex justify-center pt-4 pb-2">
                <div
                    data-testid="showcase-chip"
                    className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/10 bg-[#1C1C21]/90 px-4 py-2 text-[13px] font-medium shadow-xl"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF5A1F] opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF5A1F]" />
                    </span>
                    <span className="font-semibold text-white">{t.chipTitle}</span>
                    <span className="flex items-center gap-1 font-semibold text-[#4ADE80]">
                        · {t.chipAction}
                        <ArrowUpRight size={13} strokeWidth={2.5} className="text-[#4ADE80]" />
                    </span>
                </div>
            </div>

            <div
                data-testid="showcase-marquee"
                className="marquee-wrap absolute inset-x-0 bottom-0 z-30 overflow-hidden border-t border-white/5 bg-[#0B0B0D]/85 py-3.5"
            >
                <div className="marquee-track" style={{ "--dur": "64s" }}>
                    {[0, 1].map((d) => (
                        <div key={d} className="flex items-center" aria-hidden={d === 1 || undefined}>
                            {MARQUEE_ITEMS.map((t) => (
                                <span key={t} className="flex items-center">
                                    <span className="px-6 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-400">
                                        {t}
                                    </span>
                                    <span className="text-[8px] text-[#FF5A1F]/80">✦</span>
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
                <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#0B0B0D] to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#0B0B0D] to-transparent" />
            </div>
        </section>
    );
}
