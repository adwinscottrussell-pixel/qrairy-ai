import { Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { Cta, Rule, SectionLabel, SocialRow } from "./ui";

const HERO = MEDIA["formlab-1"];

const CLASSES = [
    { time: "06:00", name: "HYROX" },
    { time: "07:15", name: "STRENGTH" },
    { time: "17:30", name: "ENGINE" },
];

export default function FormLabPreview() {
    return (
        <div className="flex h-full flex-col bg-[#0B0B0C] font-dmsans text-white">
            <div className="relative h-48 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover grayscale contrast-125" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#0B0B0C]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-bebas text-[30px] leading-none tracking-wide">FORM LAB</h3>
                    <p className="mt-1 text-[8px] font-bold tracking-[0.4em] text-[#D9FF3D]">
                        STRENGTH · CONDITIONING
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Cta testid="preview-formlab-cta" className="mt-2 rounded-lg bg-[#D9FF3D] text-[#0B0B0C]">
                    START FREE TRIAL WEEK
                </Cta>

                <SectionLabel className="mt-4 text-[#D9FF3D]">Today's classes</SectionLabel>
                <div className="mt-1.5">
                    {CLASSES.map((c) => (
                        <div
                            key={c.name}
                            className="flex items-center justify-between border-b border-white/[0.08] py-2"
                        >
                            <span className="flex items-center gap-2.5">
                                <span className="text-[10px] font-bold text-[#D9FF3D]">{c.time}</span>
                                <span className="text-[11px] font-bold tracking-wide">{c.name}</span>
                            </span>
                            <span className="rounded border border-[#D9FF3D]/50 px-2 py-0.5 text-[8px] font-bold tracking-[0.2em] text-[#D9FF3D]">
                                BOOK
                            </span>
                        </div>
                    ))}
                </div>

                <div className="mt-3 rounded-xl bg-[#D9FF3D] p-3 text-[#0B0B0C]">
                    <p className="text-[12px] font-extrabold tracking-tight">UNLIMITED — $59/WK</p>
                    <p className="mt-0.5 text-[9px] font-medium opacity-80">All classes · Open gym · Sauna</p>
                </div>

                <p className="mt-3 text-[8px] font-semibold tracking-[0.2em] text-zinc-500">
                    12 CLASSES/WK · 6 COACHES · 24/7 GYM
                </p>
                <Rule className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@formlab" cls="text-zinc-500" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
