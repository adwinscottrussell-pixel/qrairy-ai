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
    newHere: "Neu bei QRAIVY?",
    createAccount: "Konto erstellen",
    haveAccount: "Sie haben bereits ein Konto?",
    signInLink: "Anmelden",
    privacy: "Datenschutz",
    terms: "AGB",
    marquee: ["Kaffee & Cafés", "Gastronomie", "Beauty & Spa", "Mode", "Bäckerei", "Fitness", "Creators", "Barbershops"],
    chipTitle: "Beispielseiten",
    chipAction: "Zum Entdecken klicken",
    carouselLabel: "Beispielseiten",
    openPreview: "Größere Vorschau öffnen",
    closePreview: "Vorschau schließen",
    previousExample: "Vorheriges Beispiel",
    nextExample: "Nächstes Beispiel",
    exampleCaption: "Beispielseite",
    loading: "Anmeldung wird geladen …",
    failedTitle: "Die Anmeldung konnte nicht geladen werden.",
    failedText: "Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.",
    retry: "Erneut versuchen",
    support: "Hilfe & Kontakt",
    notEnabledTitle: "Anmeldung hier noch nicht verfügbar.",
    notEnabledText: "Die neue Anmeldung ist auf dieser Adresse noch nicht freigeschaltet.",
    signedInAs: "Angemeldet als",
    signOut: "Abmelden",
    continue: "Weiter",
    inviteOnlyTitle: "Registrierung nur mit Einladung.",
    inviteOnlyText: "Die Registrierung ist derzeit nur mit einer Einladung möglich. Öffnen Sie den Link aus Ihrer Einladungs-E-Mail, um Ihr Konto zu erstellen.",
    inviteOnlySignIn: "Zur Anmeldung",
    testHostNote: "Testumgebung: Dashboard und Onboarding werden in einem nächsten Schritt mit dieser Anmeldung verbunden.",
  },
  en: {
    homeLabel: "QRAIVY – home",
    headline: "Welcome back.",
    subheading: "Sign in to create, manage and grow your digital presence.",
    registerHeadline: "Create your account.",
    registerSubheading: "Register to create, manage and grow your digital presence.",
    newHere: "New to QRAIVY?",
    createAccount: "Create an account",
    haveAccount: "Already have an account?",
    signInLink: "Sign in",
    privacy: "Privacy",
    terms: "Terms",
    marquee: ["Coffee & Cafés", "Dining", "Beauty & Spa", "Fashion", "Bakery", "Fitness", "Creators", "Barbershops"],
    chipTitle: "Example pages",
    chipAction: "Click to explore",
    carouselLabel: "Example pages",
    openPreview: "Open larger preview",
    closePreview: "Close preview",
    previousExample: "Previous example",
    nextExample: "Next example",
    exampleCaption: "example page",
    loading: "Loading sign-in …",
    failedTitle: "Sign-in could not be loaded.",
    failedText: "Please check your internet connection and try again.",
    retry: "Try again",
    support: "Help & contact",
    notEnabledTitle: "Sign-in is not available here yet.",
    notEnabledText: "The new sign-in is not enabled on this address yet.",
    signedInAs: "Signed in as",
    signOut: "Sign out",
    continue: "Continue",
    inviteOnlyTitle: "Registration by invitation only.",
    inviteOnlyText: "Registration is currently by invitation only. Open the link in your invitation email to create your account.",
    inviteOnlySignIn: "Go to sign-in",
    testHostNote: "Test environment: the dashboard and onboarding will be connected to this sign-in in a next step.",
  },
};

const LINKS = {
  de: { home: "/", login: "/login/", register: "/register/", privacy: "/datenschutz/", terms: "/agb/" },
  en: { home: "/en/", login: "/en/login/", register: "/en/register/", privacy: "/en/privacy/", terms: "/en/terms/" },
};

const LoginContext = createContext({ lang: "de", mode: "login", t: STRINGS.de, links: LINKS.de, config: { ok: false }, test: false });

export function LoginProvider({ lang, mode, config, children }) {
  const value = useMemo(
    () => ({ lang, mode, t: STRINGS[lang] || STRINGS.de, links: LINKS[lang] || LINKS.de, config: config || { ok: false }, test: !!(config && config.test) }),
    [lang, mode, config],
  );
  return <LoginContext.Provider value={value}>{children}</LoginContext.Provider>;
}

export const useLogin = () => useContext(LoginContext);
