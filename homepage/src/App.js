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

function App() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    const lenis = new Lenis({ anchors: true, duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    let raf = 0;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      window.__lenis = null;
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
