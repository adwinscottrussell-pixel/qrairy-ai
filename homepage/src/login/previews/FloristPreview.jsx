import { Flower2, Truck, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { Cta, Rule, SectionLabel, SocialRow } from "./ui";

const HERO =
    MEDIA["florist-1"];
const P1 = MEDIA["florist-2"];
const P2 = MEDIA["florist-3"];

const BOUQUETS = [
    { img: P1, name: "Crimson Bundle", price: "$58" },
    { img: P2, name: "Wild Garden Vase", price: "$72" },
];

export default function FloristPreview() {
    return (
        <div className="flex h-full flex-col bg-[#F9F2EE] font-dmsans text-[#33402F]">
            <div className="relative h-44 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#F9F2EE]" />
            </div>
            <div className="relative -mt-7 flex flex-1 flex-col px-4 pb-5">
                <h3 className="font-cormorant text-[24px] font-semibold italic leading-tight">Fern &amp; Flora</h3>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.3em] text-[#C05670]">Floral atelier</p>
                <Cta testid="preview-florist-cta" icon={Flower2} className="mt-3 bg-[#C05670] text-white">
                    Order a bouquet
                </Cta>

                <SectionLabel className="mt-4 text-[#8FA08A]">Bestsellers</SectionLabel>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                    {BOUQUETS.map((b) => (
                        <div key={b.name} className="rounded-xl border border-[#E7D5CC] bg-white/60 p-1.5">
                            <img src={b.img} alt="" className="h-24 w-full rounded-lg object-cover" loading="lazy" />
                            <p className="mt-1.5 px-0.5 text-[10px] font-semibold leading-tight">{b.name}</p>
                            <div className="flex items-center justify-between px-0.5 pb-0.5">
                                <span className="text-[9px] font-bold text-[#C05670]">{b.price}</span>
                                <span className="rounded-full bg-[#C05670]/12 px-2 py-0.5 text-[8px] font-bold tracking-wide text-[#C05670]">
                                    ADD
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#33402F]/[0.06] p-2.5 text-[9px] text-[#5C6B54]">
                    <Truck size={11} className="flex-none" />
                    <span>Same-day local delivery — order by 2pm</span>
                </div>
                <Rule tone="rgba(51,64,47,0.12)" className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@fernandflora" cls="text-[#8FA08A]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
