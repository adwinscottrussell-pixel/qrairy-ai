import { CalendarCheck, MapPin, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { Cta, Rule, SocialRow, SectionLabel } from "./ui";

const HERO =
    MEDIA["bella-1"];
const D1 = MEDIA["bella-2"];
const D2 = MEDIA["bella-3"];

export default function BellaPreview() {
    return (
        <div className="flex h-full flex-col bg-[#12211A] font-dmsans text-[#F1E8D8]">
            <div className="relative h-52 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-[#12211A]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-playfair text-[24px] font-semibold leading-tight">Bella Notte</h3>
                    <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em] text-[#C9A227]">
                        Cucina Italiana
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Cta testid="preview-bella-cta" icon={CalendarCheck} className="mt-2 bg-[#C9A227] text-[#12211A]">
                    Reserve a Table
                </Cta>

                <div className="mt-3 rounded-lg border border-[#C9A227]/30 bg-[#C9A227]/10 px-3 py-2 text-[9px] leading-snug text-[#E7D9A8]">
                    Thursday tasting — five courses, one night
                </div>

                <SectionLabel className="mt-4 text-[#C9A227]">From the kitchen</SectionLabel>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <div>
                        <img src={D1} alt="" className="h-24 w-full rounded-xl object-cover" loading="lazy" />
                        <p className="mt-1.5 text-[10px] font-semibold">Tagliatelle al Ragù</p>
                        <p className="text-[9px] text-[#C9A227]">$24</p>
                    </div>
                    <div>
                        <img src={D2} alt="" className="h-24 w-full rounded-xl object-cover" loading="lazy" />
                        <p className="mt-1.5 text-[10px] font-semibold">Spaghetti al Nero</p>
                        <p className="text-[9px] text-[#C9A227]">$26</p>
                    </div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#1B3025] p-3">
                    <div>
                        <p className="text-[8px] uppercase tracking-[0.25em] text-[#C9A227]">Tonight</p>
                        <p className="mt-0.5 text-[11px] font-semibold">19:30 · 2 guests</p>
                    </div>
                    <span className="text-[9px] font-semibold text-[#C9A227]">Modify</span>
                </div>

                <Rule tone="rgba(201,162,39,0.2)" className="mt-3" />
                <div className="mt-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[9px] text-[#B8AC93]">
                        <MapPin size={10} /> Via Roma 12
                    </span>
                    <SocialRow handle="@bellanotte" cls="text-[#B8AC93]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
