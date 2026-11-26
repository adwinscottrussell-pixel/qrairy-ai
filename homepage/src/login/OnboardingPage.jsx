import { useState } from "react";
import OnboardingPanel from "@/login/components/OnboardingPanel";
import ShowcasePanel from "@/login/components/ShowcasePanel";
import MobileCarousel from "@/login/components/MobileCarousel";
import Lightbox from "@/login/components/Lightbox";

// LOGIN-04a: the reference OnboardingPage (qraivy-login-design-reference @ aec5d34) with the showcase, carousel and
// lightbox already integrated for the login pages (LOGIN-03a). The prototype toast container is not used.
export default function OnboardingPage() {
    const [activePreview, setActivePreview] = useState(null);
    return (
        <div className="relative flex min-h-screen flex-col bg-[#0B0B0D] font-jakarta md:h-screen md:flex-row md:overflow-hidden">
            <OnboardingPanel />
            <ShowcasePanel onOpen={setActivePreview} />
            <MobileCarousel onOpen={setActivePreview} />
            <Lightbox preview={activePreview} onClose={() => setActivePreview(null)} />
        </div>
    );
}
