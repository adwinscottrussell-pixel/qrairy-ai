import { KeyRound, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO = MEDIA["estate-1"];
const L1 = MEDIA["estate-2"];

export default function EstatePreview() {
    return (
        <div className="flex h-full flex-col bg-[#101720] font-dmsans text-[#EAE6DC]">
            <div className="relative h-52 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-[#101720]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-dmserif text-[21px] leading-tight">Haven &amp; Co</h3>
                    <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.3em] text-[#C8A96A]">
                        Fine homes &amp; estates
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Cta testid="preview-estate-cta" icon={KeyRound} className="mt-2 bg-[#C8A96A] text-[#101720]">
                    Arrange a viewing
                </Cta>

                <SectionLabel className="mt-4 text-[#8A97A8]">Featured listing</SectionLabel>
                <div className="mt-2 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                    <img src={L1} alt="" className="h-24 w-full object-cover" loading="lazy" />
                    <div className="p-2.5">
                        <p className="font-dmserif text-[12px]">The Ridgeway Villa</p>
                        <p className="mt-0.5 text-[9px] text-[#8A97A8]">$2,395,000 · 5 bd · 6 ba · Pool</p>
                    </div>
                </div>

                <SectionLabel className="mt-3 text-[#8A97A8]">Request details</SectionLabel>
                <div className="mt-2 flex flex-col gap-2">
                    <input
                        data-testid="preview-estate-name"
                        placeholder="Full name"
                        className="h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-[10px] text-white placeholder-zinc-500 outline-none transition-colors duration-200 focus:border-[#C8A96A]/60"
                    />
                    <input
                        data-testid="preview-estate-phone"
                        placeholder="Phone"
                        className="h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-[10px] text-white placeholder-zinc-500 outline-none transition-colors duration-200 focus:border-[#C8A96A]/60"
                    />
                    <button
                        data-testid="preview-estate-submit"
                        className="h-9 rounded-lg border border-[#C8A96A]/60 text-[10px] font-bold uppercase tracking-[0.2em] text-[#C8A96A] transition-colors duration-300 hover:bg-[#C8A96A]/10"
                    >
                        Request details
                    </button>
                </div>

                <Rule className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@havenandco" cls="text-[#C8A96A]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
