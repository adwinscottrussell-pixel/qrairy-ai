import { useEffect } from "react";
import Lenis from "lenis";
import "./login-fonts.css";
import "./login.css";
import LoginPage from "./LoginPage";
import { LoginProvider } from "./LoginContext";

// LOGIN-03a: root of the login / registration pages (/login, /register, /en/login, /en/register).
// Mirrors the reference App (qraivy-login-design-reference @ aec5d34): Lenis smooth scrolling unless the visitor
// prefers reduced motion, and the same root container. Loaded as a separate chunk, so homepage visitors never
// download it. No authentication is connected yet (LOGIN-03b).
export default function LoginApp({ lang, mode }) {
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

  return (
    <LoginProvider lang={lang} mode={mode}>
      <div className="login-root min-h-screen bg-[#0B0B0D] font-jakarta">
        <LoginPage />
      </div>
    </LoginProvider>
  );
}
