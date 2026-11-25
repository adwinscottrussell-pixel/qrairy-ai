import { CarFront, CalendarCheck, Clock, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { MenuRow, SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO = MEDIA["prestige-1"];
const M1 = MEDIA["prestige-2"];
const M2 = MEDIA["prestige-3"];

export default function PrestigePreview() {
    return (
        <div className="flex h-full flex-col bg-[#0D0E10] font-dmsans text-[#E8EAED]">
            <div className="relative h-44 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#0D0E10]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-bebas text-[26px] leading-none tracking-[0.12em] text-white">
                        PRESTIGE MOTORS
                    </h3>
                    <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.32em] text-[#AAB2BB]">
                        Luxury &amp; performance
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <p className="mt-2 text-[14px] font-extrabold leading-snug">
                    Drive Something <span className="italic text-[#AAB2BB]">Extraordinary</span>
                </p>
                <Cta testid="preview-prestige-cta" icon={CarFront} className="mt-2.5 bg-[#E8EAED] text-[#0D0E10]">
                    Explore Inventory
                </Cta>
                <Cta testid="preview-prestige-test-drive" icon={CalendarCheck} className="mt-2 border border-white/20 text-white">
                    Book a Test Drive
                </Cta>

                <SectionLabel className="mt-4 text-[#8B939D]">Featured models</SectionLabel>
                <div className="mt-2 flex flex-col gap-2.5">
                    <MenuRow img={M1} label="GT Coupe" sub="640 hp · 0–60 in 3.1s" price="$118,900" text="text-[#E8EAED]" subc="text-[#8B939D]" />
                    <MenuRow img={M2} label="Roadster S" sub="5.0 V8 · Convertible" price="$96,500" text="text-[#E8EAED]" subc="text-[#8B939D]" />
                </div>

                <div className="mt-3 flex items-center justify-between text-[9px] text-[#8B939D]">
                    <span>24 vehicles in stock · Trade-in welcome</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-[9px] text-[#8B939D]">
                    <Clock size={10} className="flex-none" />
                    <span className="truncate">Showroom open today 9:00–18:00</span>
                </div>
                <Rule tone="rgba(232,234,237,0.1)" className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@prestigemotors" cls="text-[#8B939D]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
