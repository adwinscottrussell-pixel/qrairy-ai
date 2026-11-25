import { CalendarCheck, Clock, Instagram, Sparkles } from "lucide-react";
import { MEDIA } from "../media";
import { MenuRow, SocialRow, Cta, Rule, SectionLabel } from "./ui";

const HERO = MEDIA["dentist-1"];
const S1 = MEDIA["dentist-2"];

export default function DentistPreview() {
    return (
        <div className="flex h-full flex-col bg-[#F3F7FB] font-manrope text-[#16324A]">
            <div className="relative h-44 flex-none">
                <img src={HERO} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-[#F3F7FB]" />
            </div>
            <div className="relative -mt-7 flex flex-1 flex-col px-4 pb-5">
                <h3 className="text-[16px] font-extrabold leading-tight tracking-tight">Pearl Dental Studio</h3>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.28em] text-[#2E7CD6]">
                    Dentistry &amp; orthodontics
                </p>
                <Cta testid="preview-dentist-cta" icon={CalendarCheck} className="mt-3 bg-[#2E7CD6] text-white">
                    Book an appointment
                </Cta>
                <div className="mt-2.5 flex w-fit items-center gap-1.5 rounded-full bg-[#2E7CD6]/10 px-3 py-1.5 text-[9px] font-bold text-[#2E7CD6]">
                    <Sparkles size={10} /> Free first consultation
                </div>

                <SectionLabel className="mt-4 text-[#7C93A8]">Services</SectionLabel>
                <div className="mt-2 flex flex-col gap-2.5">
                    <MenuRow img={S1} label="Check-up & clean" sub="Exam · polish · X-ray" price="$60" text="text-[#16324A]" subc="text-[#7C93A8]" />
                    <MenuRow label="Whitening" sub="In-chair, 60 min" price="$220" text="text-[#16324A]" subc="text-[#7C93A8]" />
                    <MenuRow label="Emergency care" sub="Same-day triage" price="24/7" text="text-[#16324A]" subc="text-[#7C93A8]" />
                </div>

                <div className="mt-3 flex items-center gap-2 text-[9px] text-[#7C93A8]">
                    <Clock size={11} className="flex-none" />
                    <span className="truncate">Mon–Fri 8:00–18:00 · Sat 9:00–14:00</span>
                </div>
                <Rule tone="rgba(22,50,74,0.1)" className="mt-3" />
                <div className="mt-3">
                    <SocialRow handle="@pearldental" cls="text-[#7C93A8]" icons={[Instagram]} />
                </div>
            </div>
        </div>
    );
}
