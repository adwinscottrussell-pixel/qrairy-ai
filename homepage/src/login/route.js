// LOGIN-03a: which paths render the login design. Kept tiny: the homepage bundle imports only this file.
//   /login/, /register/        -> German (default, as on the homepage)
//   /en/login/, /en/register/  -> English
export function authRoute(pathname = "/") {
  const m = /^\/(en\/)?(login|register)\/?$/.exec(pathname);
  if (!m) return null;
  return { lang: m[1] ? "en" : "de", mode: m[2] };
}
