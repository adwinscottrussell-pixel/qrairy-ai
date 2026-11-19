import { Component, useEffect } from "react";
import "@/App.css";
import Lenis from "lenis";
import { LanguageProvider } from "@/lang/LanguageContext";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Showcase from "@/components/Showcase";
import Ecosystem from "@/components/Ecosystem";
import Studio from "@/components/Studio";
import Wallet from "@/components/Wallet";
import Loyalty from "@/components/Loyalty";
import Deals from "@/components/Deals";
import PushDemo from "@/components/PushDemo";
import Subscribers from "@/components/Subscribers";
import Concierge from "@/components/Concierge";
import Creator from "@/components/Creator";
import Industries from "@/components/Industries";
import StadtPocket from "@/components/StadtPocket";
import MultiLocation from "@/components/MultiLocation";
import Analytics from "@/components/Analytics";
import HowItWorks from "@/components/HowItWorks";
import Pricing from "@/components/Pricing";
import Trust from "@/components/Trust";
import FAQ from "@/components/FAQ";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-navy text-white">
          <p className="text-lg font-semibold">Something went wrong. Please reload.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function Site() {
  return (
    <div className="bg-navy font-body">
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Showcase />
        <Ecosystem />
        <Studio />
        <Wallet />
        <Loyalty />
        <Deals />
        <PushDemo />
        <Subscribers />
        <Concierge />
        <Creator />
        <Industries />
        <StadtPocket />
        <MultiLocation />
        <Analytics />
        <HowItWorks />
        <Pricing />
        <Trust />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

// HP3.1: a URL with a section hash (/#pricing, /en/#pricing: direct link, refresh, language
// switch) must open at that section. The page is rendered by script, so the browser's own
// fragment scroll runs before the section exists. Align once after the first render, and again
// when web fonts (display=swap) and the load event change the layout, unless the visitor has
// scrolled by then. Lenis and the native fallback both honour the sections' scroll-mt-20
// (fixed navbar).
function alignToHash(lenis) {
  let el = null;
  try {
    const id = decodeURIComponent(window.location.hash.slice(1));
    el = id ? document.getElementById(id) : null;
  } catch (e) {
    return;
  }
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { immediate: true, force: true });
  else el.scrollIntoView({ block: "start", behavior: "instant" });
}

function App() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ anchors: true, duration: 1.15, smoothWheel: true });
    let raf = 0;
    if (lenis) {
      window.__lenis = lenis;
      const loop = (time) => {
        lenis.raf(time);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    let active = true;
    const INPUT = ["wheel", "touchstart", "keydown", "pointerdown"];
    const stop = () => {
      active = false;
    };
    INPUT.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    const align = () => {
      if (active) alignToHash(lenis);
    };
    // Back / forward between documents: the browser restores the saved position itself.
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (!nav || nav.type !== "back_forward") {
      align();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(align);
      if (document.readyState !== "complete") window.addEventListener("load", align, { once: true });
    }

    return () => {
      active = false;
      INPUT.forEach((e) => window.removeEventListener(e, stop));
      window.removeEventListener("load", align);
      if (lenis) {
        cancelAnimationFrame(raf);
        lenis.destroy();
        window.__lenis = null;
      }
    };
  }, []);

  return (
    <ErrorBoundary>
      <LanguageProvider>
        <Site />
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
