// HP3.1: production destinations for homepage links. Absolute paths on www.qraivy.com, so they work
// from both "/" (German) and "/en/" (English).
//
// - login: the existing Clerk page (frontend/public/login.html). After sign-in it returns to
//   dashboard.html (or a safe same-site ?redirect=).
// - signup: the only registration entry production supports today is the same page. The Clerk
//   sign-in widget offers "Sign up". There is no dedicated sign-up page or mode.
// - support: frontend/public/support.html (FAQ + support@qraivy.com).
export const LINKS = Object.freeze({
  login: "/login.html",
  signup: "/login.html",
  support: "/support.html",
});

// Footer columns, in the order of t.footer.cols (identical in en.js and de.js).
// Legal (column 3) stays a placeholder until the owner supplies the texts (HP3.3).
export const FOOTER_TARGETS = Object.freeze([
  ["#showcase", "#studio", "#wallet", "#loyalty", "#push", "#analytics"], // Product
  ["#industries", "#industries", "#industries", "#industries", "#creator", "#multi"], // Solutions
  ["#stadtpocket", "#pricing", "#how", LINKS.support], // Company
]);

export default LINKS;
