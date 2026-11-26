import { useEffect, useMemo } from "react";
import Lenis from "lenis";
import { ClerkProvider } from "@clerk/react";
import { deDE } from "@clerk/localizations/de-DE";
import { enUS } from "@clerk/localizations/en-US";
import "./login-fonts.css";
import "./login.css";
import LoginPage from "./LoginPage";
import OnboardingPage from "./OnboardingPage";
import { LoginProvider } from "./LoginContext";
import { appearance } from "./clerkAppearance";
import { clerkConfigFor } from "./clerkConfig";

// Clerk's German pack has no text for an invalid / used invitation link (it falls back to English).
const DE = { ...deDE, unstable__errors: { ...deDE.unstable__errors, ticket_invalid_code: "Dieser Link ist nicht mehr gültig oder wurde bereits verwendet. Bitte fordern Sie eine neue Einladung an." } };

// LOGIN-03a/03b: root of the login / registration pages (/login, /register, /en/login, /en/register).
// Mirrors the reference App (qraivy-login-design-reference @ aec5d34): Lenis smooth scrolling unless the visitor
// prefers reduced motion, and the same root container. Loaded as a separate chunk, so homepage visitors never
// download it. LOGIN-03b: Clerk is loaded only on hosts enabled in ./clerkConfig.js; elsewhere the page shows its
// "not available here" state (no Clerk script is requested).
export default function LoginApp({ lang, mode }) {
  const config = useMemo(() => clerkConfigFor(window.location.hostname), []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.classList.add("login-body");
    return () => document.body.classList.remove("login-body");
  }, [lang]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const page = (
    <LoginProvider lang={lang} mode={mode} config={config}>
      <div className="login-root min-h-screen bg-[#0B0B0D] font-jakarta">
        {mode === "onboarding" ? <OnboardingPage /> : <LoginPage />}
      </div>
    </LoginProvider>
  );
  if (!config.ok) return page;

  const base = lang === "en" ? "/en" : "";
  return (
    <ClerkProvider
      publishableKey={config.key}
      localization={lang === "en" ? enUS : DE}
      appearance={appearance}
      signInUrl={`${base}/login/`}
      signUpUrl={`${base}/register/`}
      afterSignOutUrl={`${base}/login/`}
      allowedRedirectOrigins={[window.location.origin]}
    >
      {page}
    </ClerkProvider>
  );
}
