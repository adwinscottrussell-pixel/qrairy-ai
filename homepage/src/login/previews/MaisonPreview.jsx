import { ArrowRight, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { SocialRow, Rule, SectionLabel } from "./ui";

const HERO = MEDIA["maison-1"];
const P1 = MEDIA["maison-2"];
const P2 = MEDIA["maison-3"];

export default function MaisonPreview() {
    return (
        <div className="flex h-full flex-col bg-[#0D0D0E] text-[#EDEDEA]">
            <div className="relative h-64 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-[#0D0D0E]" />
                <span className="absolute right-4 top-10 rounded-full border border-white/30 px-3 py-1 text-[8px] font-semibold tracking-[0.25em] text-white">
                    SHOP
                </span>
                <div className="absolute bottom-2 left-4 right-4">
                    <p className="text-[8px] tracking-[0.35em] text-zinc-400">ÉDITION 04 — NEW SEASON</p>
                    <h3 className="mt-1 font-italiana text-[22px] leading-none tracking-[0.14em] text-white">
                        MAISON EDIT
                    </h3>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Rule className="mt-3" />
                <SectionLabel className="mt-3 text-zinc-500">Featured</SectionLabel>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <div>
                        <img src={P1} alt="" className="h-40 w-full rounded-lg object-cover" loading="lazy" />
                        <p className="mt-1.5 text-[10px] font-medium">The Wool Overcoat</p>
                        <p className="text-[9px] text-zinc-500">$390</p>
                    </div>
                    <div>
                        <img src={P2} alt="" className="h-40 w-full rounded-lg object-cover" loading="lazy" />
                        <p className="mt-1.5 text-[10px] font-medium">Crimson Blazer</p>
                        <p className="text-[9px] text-zinc-500">$285</p>
                    </div>
                </div>
                <button
                    data-testid="preview-maison-cta"
                    className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/15 text-[10px] font-semibold uppercase tracking-[0.22em] text-white transition-colors duration-300 hover:border-white/40"
                >
                    View all collections <ArrowRight size={12} />
                </button>
                <Rule className="mt-4" />
                <div className="mt-3">
                    <SocialRow handle="@maison.edit" cls="text-zinc-500" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
