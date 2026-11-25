import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Signal, Wifi, BatteryFull, X } from "lucide-react";
import { PREVIEWS } from "@/login/previewRegistry";
import { useLogin } from "../LoginContext";

const EASE = [0.22, 1, 0.36, 1];

export default function Lightbox({ preview, onClose }) {
    const { t } = useLogin();
    const closeRef = useRef(null);
    const reduce =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [[index, dir], setNav] = useState([0, 0]);
    const scrollRef = useRef(null);
    const current = preview ? PREVIEWS[index] : null;

    useEffect(() => {
        if (!preview) return;
        scrollRef.current?.querySelectorAll("img").forEach((img) => {
            img.draggable = false;
            img.loading = "eager";
            img.decoding = "async";
        });
    }, [preview, index]);

    useEffect(() => {
        if (!preview) return;
        setNav([Math.max(0, PREVIEWS.findIndex((p) => p.id === preview.id)), 0]);
    }, [preview]);

    const go = (d) =>
        setNav(([i]) => [(i + d + PREVIEWS.length) % PREVIEWS.length, d]);

    useEffect(() => {
        if (!preview) return;
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowRight") go(1);
            else if (e.key === "ArrowLeft") go(-1);
        };
        window.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        document.body.classList.add("lightbox-open");
        closeRef.current?.focus();
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
            document.body.classList.remove("lightbox-open");
        };
    }, [preview, onClose]);

    return (
        <AnimatePresence>
            {preview && current && (
                <motion.div
                    key={preview.id}
                    data-testid="preview-lightbox"
                    role="dialog"
                    aria-modal="true"
                    aria-label={current.name}
                    className="fixed inset-0 z-[100] flex items-center justify-center px-4 py-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                >
                    <div
                        data-testid="lightbox-backdrop"
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        className="relative flex w-[min(88vw,390px)] flex-col items-center"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
                        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="relative">
                            <motion.div
                                className="relative w-full overflow-hidden rounded-[2.4rem] border border-white/[0.14] bg-[#17171A]"
                                style={{
                                    height: "min(78vh, 700px)",
                                    boxShadow:
                                        "0 60px 140px -40px rgba(0,0,0,0.95), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.12)",
                                }}
                                drag={reduce ? false : "x"}
                                dragConstraints={{ left: 0, right: 0 }}
                                dragElastic={0.12}
                                dragDirectionLock
                                onDragEnd={(e, info) => {
                                    if (info.offset.x < -70) go(1);
                                    else if (info.offset.x > 70) go(-1);
                                }}
                            >
                                <div
                                    ref={scrollRef}
                                    data-testid="lightbox-scroll"
                                    className="no-scrollbar h-full overflow-y-auto overscroll-contain"
                                >
                                    <motion.div
                                        key={current.id}
                                        initial={reduce ? { opacity: 0 } : { x: dir * 60, opacity: 0 }}
                                        animate={reduce ? { opacity: 1 } : { x: 0, opacity: 1 }}
                                        transition={{ duration: 0.28, ease: EASE }}
                                        className="h-full"
                                    >
                                        {/* LOGIN-03a a11y: example page content is not focusable (navigation via the buttons and arrow keys) */}
                                        <div inert className="contents"><current.Component /></div>
                                    </motion.div>
                                </div>
                                <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-6 pt-4 text-white">
                                    <span className="text-[11px] font-semibold tracking-wide">9:41</span>
                                    <span className="flex items-center gap-1.5">
                                        <Signal size={12} strokeWidth={2.4} />
                                        <Wifi size={12} strokeWidth={2.4} />
                                        <BatteryFull size={15} strokeWidth={2} />
                                    </span>
                                </div>
                                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                                <div className="pointer-events-none absolute bottom-2 left-1/2 z-10 h-1 w-16 -translate-x-1/2 rounded-full bg-white/30" />
                            </motion.div>
                            <button
                                data-testid="lightbox-close-button"
                                ref={closeRef}
                                onClick={onClose}
                                aria-label={t.closePreview}
                                className="absolute -right-1 -top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#1C1C21] text-zinc-300 shadow-xl transition-colors duration-200 hover:border-white/35 hover:text-white"
                            >
                                <X size={17} />
                            </button>
                            <button
                                data-testid="lightbox-prev-side"
                                onClick={() => go(-1)}
                                aria-label={t.previousExample}
                                className="absolute -left-[58px] top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1C1C21]/90 text-zinc-300 shadow-xl backdrop-blur-md transition-colors duration-200 hover:border-white/35 hover:text-white sm:flex"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                data-testid="lightbox-next-side"
                                onClick={() => go(1)}
                                aria-label={t.nextExample}
                                className="absolute -right-[58px] top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#1C1C21]/90 text-zinc-300 shadow-xl backdrop-blur-md transition-colors duration-200 hover:border-white/35 hover:text-white sm:flex"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                        <div className="mt-3 flex w-full items-center gap-3">
                            <button
                                data-testid="lightbox-prev-button"
                                onClick={() => go(-1)}
                                aria-label={t.previousExample}
                                className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-zinc-300 backdrop-blur-md transition-colors duration-200 hover:border-white/30 hover:text-white"
                            >
                                <ChevronLeft size={15} />
                            </button>
                            <p data-testid="lightbox-caption" className="min-w-0 flex-1 text-center text-xs text-zinc-500">
                                {current.name} — {t.exampleCaption}{" "}
                                <span data-testid="lightbox-counter" className="text-zinc-600">
                                    · {index + 1}/{PREVIEWS.length}
                                </span>
                            </p>
                            <button
                                data-testid="lightbox-next-button"
                                onClick={() => go(1)}
                                aria-label={t.nextExample}
                                className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-zinc-300 backdrop-blur-md transition-colors duration-200 hover:border-white/30 hover:text-white"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
