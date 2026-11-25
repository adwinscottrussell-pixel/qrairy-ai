import { ShoppingBag, Clock, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { Cta, Rule, SocialRow, SectionLabel } from "./ui";

const HERO = MEDIA["crust-1"];

export default function CrustPreview() {
    return (
        <div className="flex h-full flex-col bg-[#FBF3E2] text-[#46280F]">
            <div className="relative h-40 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#FBF3E2]" />
            </div>
            <div className="relative -mt-6 flex flex-1 flex-col px-4 pb-5">
                <h3 className="font-fraunces text-[20px] font-bold leading-tight text-[#3E2410]">Golden Crust</h3>
                <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#A85B1E]">
                    Artisan bakery & café
                </p>
                <Cta testid="preview-crust-cta" icon={ShoppingBag} className="mt-3 bg-[#5C3312] text-[#FBF3E2]">
                    Order pickup
                </Cta>

                <SectionLabel className="mt-4 text-[#A85B1E]">Today's specials</SectionLabel>
                <div className="mt-2 flex flex-wrap gap-1.5">
                    {["Sourdough $6", "Almond Croissant $4.50", "Seeded Rye $5.50"].map((s) => (
                        <span
                            key={s}
                            className="rounded-full border border-[#D9B98F] bg-[#F3E6CC] px-2.5 py-1 text-[9px] font-semibold text-[#6B4423]"
                        >
                            {s}
                        </span>
                    ))}
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#F3E6CC] p-3 text-[9px] text-[#6B4423]">
                    <Clock size={11} className="flex-none" />
                    <span>Mon–Sat 7:00–15:00 · Sun 8:00–13:00</span>
                </div>

                <div className="mt-3">
                    <div className="text-[9px] font-semibold">Buy 5 coffees — 6th free</div>
                    <div className="mt-1.5 flex gap-1.5">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <span
                                key={i}
                                className={`h-3.5 w-3.5 rounded-full border ${i < 2 ? "border-[#A85B1E] bg-[#A85B1E]" : "border-[#D9B98F] bg-transparent"}`}
                            />
                        ))}
                    </div>
                </div>

                <Rule tone="rgba(70,40,15,0.12)" className="mt-4" />
                <div className="mt-3">
                    <SocialRow handle="@goldencrust" cls="text-[#A85B1E]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
