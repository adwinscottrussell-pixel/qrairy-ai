import { useState } from "react";
import LoginPanel from "@/login/components/LoginPanel";
import ShowcasePanel from "@/login/components/ShowcasePanel";
import MobileCarousel from "@/login/components/MobileCarousel";
import Lightbox from "@/login/components/Lightbox";

export default function LoginPage() {
    const [activePreview, setActivePreview] = useState(null);
    return (
        <div className="relative flex min-h-screen flex-col bg-[#0B0B0D] font-jakarta md:h-screen md:flex-row md:overflow-hidden">
            <LoginPanel />
            <ShowcasePanel onOpen={setActivePreview} />
            <MobileCarousel onOpen={setActivePreview} />
            <Lightbox preview={activePreview} onClose={() => setActivePreview(null)} />
        </div>
    );
}
