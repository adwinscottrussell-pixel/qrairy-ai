// LOGIN-03a: which paths render the login design. Kept tiny: the homepage bundle imports only this file.
//   /login/, /register/        -> German (default, as on the homepage)
//   /en/login/, /en/register/  -> English
// LOGIN-04a: /onboarding/ and /en/onboarding/ ("Choose your page name") use the same design and chunk.
export function authRoute(pathname = "/") {
  const m = /^\/(en\/)?(login|register|onboarding)\/?$/.exec(pathname);
  if (!m) return null;
  return { lang: m[1] ? "en" : "de", mode: m[2] };
}
