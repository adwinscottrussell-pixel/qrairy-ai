// HP3.1: production destinations for homepage links. Absolute paths on www.qraivy.com, so they work
// from both "/" (German) and "/en/" (English).
//
// - login: the existing Clerk page (frontend/public/login.html). After sign-in it returns to
//   dashboard.html (or a safe same-site ?redirect=).
// - signup: the only registration entry production supports today is the same page. The Clerk
//   sign-in widget offers "Sign up". There is no dedicated sign-up page or mode.
// - support: frontend/public/support.html (FAQ + support@qraivy.com).
import { isJourneyHost } from "./login/journey";
const PRODUCTION_LINKS = {
  login: "/login.html",
  signup: "/login.html",
  support: "/support.html",
};

// J-1: on the unified journey staging host (login/journey.js) the approved login and registration pages are served
// on this origin and the legacy pages are not: sign-in -> /login/, every registration button -> /register/
// (invite-only notice without an invitation), both in the page's language (/en/... on English pages); support ->
// the support address (the legacy support.html is not on that host). Every other host: unchanged.
function journeyLinks(pathname) {
  const en = /^\/en(\/|$)/.test(pathname || "");
  return {
    login: en ? "/en/login/" : "/login/",
    signup: en ? "/en/register/" : "/register/",
    support: "mailto:support@qraivy.com",
  };
}

export const LINKS = Object.freeze(
  typeof window !== "undefined" && window.location && isJourneyHost(window.location.hostname) ? journeyLinks(window.location.pathname) : PRODUCTION_LINKS
);

// Footer columns, in the order of t.footer.cols (identical in en.js and de.js).
// Legal (column 3) stays a placeholder until the owner supplies the texts (HP3.3).
export const FOOTER_TARGETS = Object.freeze([
  ["#showcase", "#studio", "#wallet", "#loyalty", "#push", "#analytics"], // Product
  ["#industries", "#industries", "#industries", "#industries", "#creator", "#multi"], // Solutions
  ["#retention", "#pricing", "#how", LINKS.support], // Company
]);

export default LINKS;
