import { createContext, useContext, useMemo } from "react";

// LOGIN-03a: language (from the URL) and page mode for the ported login design.
//   /login, /register          -> German (default, as on the homepage)
//   /en/login, /en/register    -> English
// Formal "Sie" in German, as on the homepage. "Create · Connect · Grow" is the brand tagline and stays
// English in both languages. The example pages inside the phone cards keep their original copy.
const STRINGS = {
  de: {
    homeLabel: "QRAIVY – zur Startseite",
    headline: "Willkommen zurück.",
    subheading: "Melden Sie sich an, um Ihre digitale Präsenz zu erstellen, zu verwalten und auszubauen.",
    registerHeadline: "Konto erstellen.",
    registerSubheading: "Registrieren Sie sich, um Ihre digitale Präsenz zu erstellen, zu verwalten und auszubauen.",
    emailLabel: "E-Mail-Adresse",
    emailPlaceholder: "name@firma.de",
    continueEmail: "Weiter mit E-Mail",
    signingIn: "Anmeldung läuft …",
    or: "oder",
    continueGoogle: "Weiter mit Google",
    passkey: "Mit Passkey anmelden",
    passwordToggle: "Mit Passwort anmelden",
    passwordPlaceholder: "Ihr Passwort",
    signIn: "Anmelden",
    newHere: "Neu bei QRAIVY?",
    createAccount: "Konto erstellen",
    haveAccount: "Sie haben bereits ein Konto?",
    signInLink: "Anmelden",
    prototypeBadge: "Visueller Prototyp — nur Demo",
    privacy: "Datenschutz",
    terms: "AGB",
    toastTitle: "Nur Prototyp — die Anmeldung ist noch nicht verbunden",
    toastDescription: "Dies ist eine visuelle Vorschau der QRAIVY-Anmeldung.",
    emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
    marquee: ["Kaffee & Cafés", "Gastronomie", "Beauty & Spa", "Mode", "Bäckerei", "Fitness", "Creators", "Barbershops"],
    chipTitle: "Beispielseiten",
    chipAction: "Zum Entdecken klicken",
    carouselLabel: "Beispielseiten",
    openPreview: "Größere Vorschau öffnen",
    closePreview: "Vorschau schließen",
    previousExample: "Vorheriges Beispiel",
    nextExample: "Nächstes Beispiel",
    exampleCaption: "Beispielseite",
  },
  en: {
    homeLabel: "QRAIVY – home",
    headline: "Welcome back.",
    subheading: "Sign in to create, manage and grow your digital presence.",
    registerHeadline: "Create your account.",
    registerSubheading: "Register to create, manage and grow your digital presence.",
    emailLabel: "Email address",
    emailPlaceholder: "you@company.com",
    continueEmail: "Continue with Email",
    signingIn: "Signing you in…",
    or: "or",
    continueGoogle: "Continue with Google",
    passkey: "Sign in with Passkey",
    passwordToggle: "Sign in with Password",
    passwordPlaceholder: "Your password",
    signIn: "Sign in",
    newHere: "New to QRAIVY?",
    createAccount: "Create an account",
    haveAccount: "Already have an account?",
    signInLink: "Sign in",
    prototypeBadge: "Visual prototype — demo only",
    privacy: "Privacy",
    terms: "Terms",
    toastTitle: "Prototype only — sign-in isn't connected",
    toastDescription: "This is a visual preview of the QRAIVY login experience.",
    emailInvalid: "Enter a valid email address to continue",
    marquee: ["Coffee & Cafés", "Dining", "Beauty & Spa", "Fashion", "Bakery", "Fitness", "Creators", "Barbershops"],
    chipTitle: "Example pages",
    chipAction: "Click to explore",
    carouselLabel: "Example pages",
    openPreview: "Open larger preview",
    closePreview: "Close preview",
    previousExample: "Previous example",
    nextExample: "Next example",
    exampleCaption: "example page",
  },
};

const LINKS = {
  de: { home: "/", login: "/login/", register: "/register/", privacy: "/datenschutz/", terms: "/agb/" },
  en: { home: "/en/", login: "/en/login/", register: "/en/register/", privacy: "/en/privacy/", terms: "/en/terms/" },
};

const LoginContext = createContext({ lang: "de", mode: "login", t: STRINGS.de, links: LINKS.de });

export function LoginProvider({ lang, mode, children }) {
  const value = useMemo(() => ({ lang, mode, t: STRINGS[lang] || STRINGS.de, links: LINKS[lang] || LINKS.de }), [lang, mode]);
  return <LoginContext.Provider value={value}>{children}</LoginContext.Provider>;
}

export const useLogin = () => useContext(LoginContext);
