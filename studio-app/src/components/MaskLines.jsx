import { motion } from "framer-motion";
import { EASE } from "../lib/utils";

export default function MaskLines({
  text,
  mode = "lines",
  delay = 0,
  stagger = 0.09,
  className = "",
  style,
}) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (mode === "inline") {
    return (
      <span className={`inline-block overflow-hidden align-bottom ${className}`} style={style} aria-label={text}>
        <motion.span
          className="inline-block will-change-transform"
          initial={{ y: "112%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 0.9, ease: EASE, delay }}
        >
          {text}
        </motion.span>
      </span>
    );
  }
  return (
    <span className={className} style={style} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} className="block overflow-hidden pb-[0.09em] -mb-[0.09em]">
          <motion.span
            className="block will-change-transform"
            initial={{ y: "112%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 0.95, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
