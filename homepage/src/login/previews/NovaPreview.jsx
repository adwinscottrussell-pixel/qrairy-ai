import { Play, Users, Youtube, Instagram, Twitter, ShoppingBag, ChevronRight } from "lucide-react";
import { MEDIA } from "../media";
import { Cta, Rule, SocialRow, SectionLabel } from "./ui";

const HERO =
    MEDIA["nova-1"];
const V1 = MEDIA["nova-2"];
const V2 = MEDIA["nova-3"];

export default function NovaPreview() {
    return (
        <div className="flex h-full flex-col bg-[#0F0B16] text-white">
            <div className="relative h-52 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#0F0B16]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-unbounded text-[16px] font-bold tracking-wide">NOVA</h3>
                    <p className="mt-0.5 text-[8px] font-medium text-zinc-300">@nova — creator & dj</p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Cta
                    testid="preview-nova-cta"
                    icon={Users}
                    className="mt-2 text-white"
                >
                    <span
                        className="absolute inset-0 -z-10 rounded-full"
                        style={{ background: "linear-gradient(90deg,#7C3AED,#FF5A1F)" }}
                    />
                    Join the community
                </Cta>

                <SectionLabel className="mt-4 text-zinc-400">Latest drops</SectionLabel>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    {[{ img: V1, t: "Night set — live" }, { img: V2, t: "Studio tour" }].map((v) => (
                        <div key={v.t} className="relative">
                            <img src={v.img} alt="" className="h-28 w-full rounded-xl object-cover" loading="lazy" />
                            <span className="absolute inset-0 flex items-center justify-center">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 backdrop-blur-md">
                                    <Play size={12} className="fill-white text-white" />
                                </span>
                            </span>
                            <p className="mt-1 text-[9px] text-zinc-400">{v.t}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-2 flex flex-col">
                    {[
                        { icon: Youtube, t: "New video — Midnight set" },
                        { icon: ShoppingBag, t: "Drop 02 — hoodies" },
                    ].map((r) => (
                        <div
                            key={r.t}
                            className="flex items-center justify-between border-b border-white/[0.07] py-2.5"
                        >
                            <span className="flex items-center gap-2 text-[10px] font-medium">
                                <r.icon size={12} className="text-[#FF5A1F]" /> {r.t}
                            </span>
                            <ChevronRight size={12} className="text-zinc-500" />
                        </div>
                    ))}
                </div>

                <Rule className="mt-2" />
                <div className="mt-3">
                    <SocialRow handle="@nova" cls="text-zinc-500" icons={[Youtube, Instagram, Twitter]} />
                </div>
            </div>
        </div>
    );
}
