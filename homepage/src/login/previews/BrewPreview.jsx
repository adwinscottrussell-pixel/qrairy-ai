import { Gift, Clock, Instagram, Facebook } from "lucide-react";
import { MEDIA } from "../media";
import { MenuRow, SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO =
    MEDIA["brew-1"];
const T1 = MEDIA["brew-2"];
const T2 = MEDIA["brew-3"];

export default function BrewPreview() {
    return (
        <div className="flex h-full flex-col bg-[#221611] font-bricolage text-[#F6EADB]">
            <div className="relative h-44 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#221611]" />
                <span className="absolute left-4 top-10 flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[8px] font-bold tracking-[0.15em] text-[#B8E6A0] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7ED957]" /> OPEN NOW
                </span>
            </div>
            <div className="relative -mt-9 flex flex-1 flex-col px-4 pb-5">
                <h3 className="text-[19px] font-bold leading-tight tracking-tight">The Daily Brew</h3>
                <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.25em] text-[#C9A284]">
                    Specialty coffee & kitchen
                </p>
                <Cta testid="preview-brew-cta" icon={Gift} className="mt-3 bg-[#E8853B] text-[#221611]">
                    Get your coffee rewards
                </Cta>

                <div className="mt-3 rounded-xl border border-[#4A3527] bg-[#2C1D15] p-3">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold">Brew Club</span>
                        <span className="text-[9px] text-[#C9A284]">3 / 6 stamps</span>
                    </div>
                    <div className="mt-2 flex gap-1.5">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <span
                                key={i}
                                className={`h-4 w-4 rounded-full border ${i < 3 ? "border-[#E8853B] bg-[#E8853B]" : "border-[#5A4331] bg-transparent"}`}
                            />
                        ))}
                    </div>
                </div>

                <SectionLabel className="mt-4 text-[#C9A284]">From the menu</SectionLabel>
                <div className="mt-2 flex flex-col gap-2">
                    <MenuRow img={T1} label="Flat White" sub="Double shot · silky" price="$4.20" />
                    <MenuRow img={T2} label="Cold Brew" sub="24h slow steeped" price="$4.80" />
                </div>

                <div className="mt-3 flex items-center gap-2 text-[9px] text-[#C9A284]">
                    <Clock size={11} className="flex-none" />
                    <span className="truncate">Mon–Fri 7:00–17:00 · Sat–Sun 8:00–16:00</span>
                </div>
                <Rule tone="rgba(246,234,219,0.1)" className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@thedailybrew" cls="text-[#C9A284]" icons={[Instagram, Facebook]} />
                </div>
            </div>
        </div>
    );
}
