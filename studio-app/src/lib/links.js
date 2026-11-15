// E6.2: links on a QRAIVY page. The same rule as the server's validator (backend/src/lpV3/coreV2.js, link()):
// https with a host and no user name or password, tel:+digits, or mailto:address. Anything else is not a link
// (checked against the server rule itself in lib/links.test.js). Pure: no network, no storage.

const MAILTO = /^mailto:[^\s@"'<>\\?]{1,64}@[^\s@"'<>\\?]{1,190}\.[a-z]{2,24}$/i;
const TEL = /^tel:\+?[0-9]{3,20}$/;

// safeLink(value) -> the link exactly as given when the server would accept it, otherwise ""
export function safeLink(v) {
  if (typeof v !== "string" || v === "" || v.length > 2048) return "";
  if (MAILTO.test(v) || TEL.test(v)) return v;
  try {
    const u = new URL(v);
    if (u.protocol === "https:" && u.hostname && !u.username && !u.password) return v;
  } catch (e) {
    /* not a link */
  }
  return "";
}

// the props of a link element on a QRAIVY page: a real address that opens in a new tab (never the Studio's own tab,
// so unsaved changes are never put at risk), or, without a valid link, an element that does nothing on click
export function qraivyLinkProps(url, onMissing) {
  const href = safeLink(url);
  if (href) return { href, target: "_blank", rel: "noopener noreferrer" };
  return {
    href: "#",
    onClick: (e) => {
      e.preventDefault();
      if (onMissing) onMissing();
    },
    "aria-disabled": "true",
  };
}
