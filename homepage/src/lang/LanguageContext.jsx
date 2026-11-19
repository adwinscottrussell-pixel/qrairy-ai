import { createContext, useContext, useEffect, useMemo } from "react";
import en from "./en";
import de from "./de";

// HP3.1: the language comes from the URL. German is the default at "/", English lives at "/en/".
// No automatic redirect by browser language (each URL must always serve the same language for
// search engines). The toggle navigates to the other language URL and keeps the section anchor.
const DICT = { en, de };
const LangContext = createContext({ lang: "de", setLang: () => {}, t: de });

export const langFromPath = (pathname = "/") => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "de");
export const pathForLang = (lang) => (lang === "en" ? "/en/" : "/");

// The section the visitor is looking at: the last one whose top has reached the upper half of
// the viewport. "" in the hero, so the other language opens at the top.
function currentSectionHash() {
  try {
    let id = "";
    const limit = window.innerHeight / 2;
    document.querySelectorAll("main section[id]").forEach((s) => {
      if (s.getBoundingClientRect().top <= limit) id = s.id;
    });
    return id && id !== "top" ? "#" + id : "";
  } catch (e) {
    return window.location.hash;
  }
}

function detect() {
  try {
    return langFromPath(window.location.pathname);
  } catch (e) {
    return "de";
  }
}

export function LanguageProvider({ children }) {
  const lang = detect();

  const setLang = (l) => {
    if (l === lang || !DICT[l]) return;
    try {
      window.localStorage.setItem("qraivy-lang", l);
    } catch (e) {
      /* private mode */
    }
    window.location.assign(pathForLang(l) + currentSectionHash());
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: DICT[lang] }), [lang]); // eslint-disable-line react-hooks/exhaustive-deps
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export default LangContext;
