import { createContext, useContext, useEffect, useMemo, useState } from "react";
import en from "./en";
import de from "./de";

const DICT = { en, de };
const LangContext = createContext({ lang: "en", setLang: () => {}, t: en });

function detect() {
  try {
    const saved = window.localStorage.getItem("qraivy-lang");
    if (saved === "en" || saved === "de") return saved;
  } catch (e) {
    /* private mode */
  }
  const nav = (navigator.language || navigator.languages?.[0] || "en").toLowerCase();
  return nav.startsWith("de") ? "de" : "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detect);

  const setLang = (l) => {
    setLangState(l);
    try {
      window.localStorage.setItem("qraivy-lang", l);
    } catch (e) {
      /* noop */
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: DICT[lang] }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
export default LangContext;
