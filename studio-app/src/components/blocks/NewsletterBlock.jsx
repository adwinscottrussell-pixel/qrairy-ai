import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useTx, BlockHead } from "./shared";

export default function NewsletterBlock({ block, index }) {
  const t = useTx();
  const c = block.content;
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [done, setDone] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!consent) {
      toast.error(t("newsletter.consentRequired"));
      return;
    }
    setDone(true);
    toast.success(t("newsletter.demoDone"));
    setEmail("");
    setConsent(false);
  };

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <div
        className="relative overflow-hidden rounded-[2rem] border border-line p-6 sm:p-7"
        style={{ background: "linear-gradient(160deg, rgba(255,106,0,0.14), var(--qr-surface) 55%)" }}
      >
        <div
          className="absolute -top-16 -right-16 w-52 h-52 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,106,0,0.3), transparent 70%)" }}
        />
        <BlockHead index={index} code="LIST" title={t(c.title)} />
        <p className="text-[13px] leading-relaxed text-qr-dim max-w-[46ch]">{t(c.description)}</p>
        <form onSubmit={submit} className="mt-5 flex flex-col gap-3" data-testid="newsletter-form">
          <div className="flex gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("newsletter.email")}
              data-testid="newsletter-email"
              className="flex-1 min-w-0 rounded-full bg-qr-bg/70 border border-line px-4 py-3 text-[13px] outline-none transition-colors placeholder:text-qr-dim/70 focus:border-qr-sun"
            />
            <button
              type="submit"
              data-testid="newsletter-submit"
              className="group shrink-0 inline-flex items-center gap-2 rounded-full bg-qr-sun text-black font-semibold text-[13px] pl-5 pr-4 transition-transform duration-300 hover:scale-[1.03] active:scale-95"
            >
              {t(c.buttonLabel)}
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          </div>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              data-testid="newsletter-consent"
              className="mt-0.5 w-4 h-4 shrink-0 rounded accent-[var(--qr-sun)]"
            />
            <span className="text-[11px] leading-relaxed text-qr-dim">{t(c.consentText)}</span>
          </label>
          {done ? (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.14em] uppercase text-qr-sun" data-testid="newsletter-done">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t("newsletter.demoDone")}
            </div>
          ) : null}
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim/80">{t(c.note)}</div>
        </form>
      </div>
    </section>
  );
}
