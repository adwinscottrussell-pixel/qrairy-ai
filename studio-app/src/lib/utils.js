import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => twMerge(clsx(inputs));

export const EASE = [0.16, 1, 0.3, 1];

export const newId = () =>
  `blk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const tx = (value, lang) => {
  if (value == null) return "";
  if (typeof value === "string") return value;
  return value[lang] ?? value.en ?? "";
};

export const MONTHS = {
  en: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"],
  de: ["JAN", "FEB", "MÄR", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"],
};

export const parseDate = (iso) => {
  const [y, m, d] = String(iso || "").split("-").map(Number);
  if (!y || !m || !d) return null;
  return { y, m, d, month: MONTHS[m - 1] };
};

export const smoothScrollTo = (el) => {
  if (!el) return;
  if (el.closest("[data-preview-frame]")) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset: -12, duration: 1.2 });
    return;
  }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
};
