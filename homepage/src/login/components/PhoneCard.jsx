import { useEffect, useRef } from "react";
import { Signal, Wifi, BatteryFull } from "lucide-react";
import { useLogin } from "../LoginContext";

export default function PhoneCard({ id, height, dup = false, onOpen, children }) {
    const { t } = useLogin();
    const ref = useRef(null);
    const interactive = !!onOpen;
    const keyboard = interactive && !dup;
    useEffect(() => {
        ref.current?.querySelectorAll("img").forEach((img) => {
            img.draggable = false;
            img.loading = "eager";
            img.decoding = "async";
        });
    }, []);
    return (
        <div
            ref={ref}
            data-testid={`phone-card-${id}${dup ? "-copy" : ""}`}
            onClick={interactive ? onOpen : undefined}
            role={keyboard ? "button" : undefined}
            tabIndex={keyboard ? 0 : undefined}
            aria-label={keyboard ? t.openPreview : undefined}
            onKeyDown={
                keyboard
                    ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              onOpen();
                          }
                      }
                    : undefined
            }
            className={`phone-card group relative shrink-0 overflow-hidden rounded-[2.1rem] border border-white/[0.14] bg-[#17171A] ${interactive ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F]/60" : "cursor-default"}`}
            style={{
                height,
                boxShadow:
                    "0 45px 95px -32px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.12)",
            }}
        >
            <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 pt-3.5 text-white">
                <span className="text-[10px] font-semibold tracking-wide">9:41</span>
                <span className="flex items-center gap-1.5">
                    <Signal size={11} strokeWidth={2.4} />
                    <Wifi size={11} strokeWidth={2.4} />
                    <BatteryFull size={14} strokeWidth={2} />
                </span>
            </div>
            {/* LOGIN-03a a11y: the example page is decoration; the card itself is the control */}
            <div inert className="contents">{children}</div>
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-30 h-1 w-14 -translate-x-1/2 rounded-full bg-white/30" />
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>
    );
}

