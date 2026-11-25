import { Scissors, MapPin, Clock, Instagram } from "lucide-react";
import { MEDIA } from "../media";
import { MenuRow, SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO = MEDIA["gents-1"];
const S1 = MEDIA["gents-2"];
const S2 = MEDIA["gents-3"];

export default function GentsPreview() {
    return (
        <div className="flex h-full flex-col bg-[#121212] text-[#EDEAE3]">
            <div className="relative h-52 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#121212]" />
                <div className="absolute bottom-2 left-4 right-4">
                    <h3 className="font-cinzel text-[13px] font-semibold uppercase tracking-[0.18em]">
                        The Gentlemen's Club
                    </h3>
                    <p className="mt-1 text-[8px] uppercase tracking-[0.3em] text-[#B08D57]">
                        Traditional barbershop
                    </p>
                </div>
            </div>
            <div className="flex flex-1 flex-col px-4 pb-5">
                <Cta testid="preview-gents-cta" icon={Scissors} className="mt-2 bg-[#B08D57] text-[#161513]">
                    Book an appointment
                </Cta>

                <SectionLabel className="mt-4 text-[#B08D57]">Price list</SectionLabel>
                <div className="mt-2 flex flex-col gap-2.5">
                    <MenuRow img={S1} label="Skin Fade" sub="With wash & style" price="$32" text="text-[#EDEAE3]" subc="text-zinc-500" />
                    <MenuRow img={S2} label="Hot Towel Shave" sub="Traditional straight razor" price="$40" text="text-[#EDEAE3]" subc="text-zinc-500" />
                    <MenuRow label="Beard Sculpt" sub="Oil & balm finish" price="$25" text="text-[#EDEAE3]" subc="text-zinc-500" />
                </div>

                <div className="mt-4 flex items-center justify-between text-[9px] text-zinc-400">
                    <span className="flex items-center gap-1.5">
                        <MapPin size={10} /> 2 Grosvenor Row
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock size={10} /> Tue–Sat 9:00–18:00
                    </span>
                </div>
                <Rule className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@thegentlemensclub" cls="text-[#B08D57]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
