import { Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { MenuRow, SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO =
    MEDIA["glow-1"];
const G1 = MEDIA["glow-2"];
const G2 = MEDIA["glow-3"];

export default function GlowPreview() {
    return (
        <div className="flex h-full flex-col bg-[#F7EFE8] text-[#3E2E28]">
            <div className="relative h-48 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-[#F7EFE8]" />
            </div>
            <div className="relative -mt-8 flex flex-1 flex-col px-4 pb-5">
                <h3 className="font-marcellus text-[17px] uppercase tracking-[0.22em]">Studio Glow</h3>
                <p className="mt-1 text-[8px] font-semibold uppercase tracking-[0.3em] text-[#B08C77]">
                    Beauty & Skin Atelier
                </p>
                <Cta testid="preview-glow-cta" className="mt-3 bg-[#2A1D18] text-[#F7EFE8]">
                    Book Now
                </Cta>

                <div className="mt-3 w-fit rounded-full bg-[#C2704F]/15 px-3 py-1.5 text-[9px] font-semibold text-[#A0563B]">
                    Midweek glow — 15% off peels
                </div>

                <SectionLabel className="mt-4 text-[#B08C77]">Signature services</SectionLabel>
                <div className="mt-2 flex flex-col gap-2.5">
                    <MenuRow img={G1} label="Signature Facial" sub="60 min · deep hydration" price="$85" text="text-[#3E2E28]" subc="text-[#B08C77]" />
                    <MenuRow img={G2} label="Luminous Peel" sub="Brightening ritual" price="$70" text="text-[#3E2E28]" subc="text-[#B08C77]" />
                    <MenuRow label="Brow Sculpt" sub="Shape & tint" price="$35" text="text-[#3E2E28]" subc="text-[#B08C77]" />
                </div>

                <Rule tone="rgba(62,46,40,0.12)" className="mt-4" />
                <div className="mt-3">
                    <SocialRow handle="@studioglow" cls="text-[#B08C77]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
