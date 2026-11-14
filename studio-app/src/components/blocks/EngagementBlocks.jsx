import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Wallet as WalletIcon, Smartphone, Copy, Mail, Phone, MapPin,
  Bot, Send, Sparkles,
} from "lucide-react";
import { usePage } from "../../context/PageContext";
import { tx } from "../../lib/utils";
import { useTx, BlockHead } from "./shared";
import QrMark from "../QrMark";

const note = (t) => (
  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim/80">{t}</div>
);

export function WalletBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="PASS" title={t(c.title)} />
      <div className="relative overflow-hidden rounded-[1.75rem] p-5 border border-line" style={{ background: "linear-gradient(135deg, #FF8A2B, #FF5E00 55%, #E23A2E)" }}>
        <div className="flex items-center justify-between">
          <QrMark size={26} />
          <span className="font-mono text-[10px] tracking-[0.24em] text-black/70 uppercase">Member pass</span>
        </div>
        <div className="mt-8 text-[22px] font-display font-bold text-black leading-tight">{t(c.memberName)}</div>
        <div className="mt-1 text-[12px] font-semibold text-black/70">{t(c.tier)}</div>
        <div className="mt-6 flex items-end justify-between">
          <span className="font-mono text-[10px] text-black/70">{t(c.since)}</span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-black/80">NOVA · 001</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={() => toast.info(t("common.demoAction"))}
          data-testid="wallet-add-apple"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-black text-white py-3 text-[12px] font-semibold transition-transform duration-300 hover:scale-[1.02]"
        >
          <WalletIcon className="w-4 h-4" /> {t("wallet.apple")}
        </button>
        <button
          onClick={() => toast.info(t("common.demoAction"))}
          data-testid="wallet-add-google"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-qr-surface py-3 text-[12px] font-semibold transition-transform duration-300 hover:scale-[1.02]"
        >
          <Smartphone className="w-4 h-4" /> {t("wallet.google")}
        </button>
      </div>
      <div className="mt-3">{note(t(c.note))}</div>
    </section>
  );
}

export function LoyaltyBlock({ block, index }) {
  const t = useTx();
  const c = block.content;
  const [tapped, setTapped] = useState(0);
  const total = Math.max(1, Number(c.stamps) || 8);
  const filled = Math.min(total, Math.max(Number(c.stamped) || 0, tapped));

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <div className="rounded-[1.75rem] border border-line bg-qr-surface p-5">
        <div className="flex items-center justify-between">
          <div className="font-display text-xl font-semibold">{t(c.title)}</div>
          <div className="font-mono text-[11px] text-qr-sun" data-testid="loyalty-progress">{filled} / {total}</div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              onClick={() => i === filled && setTapped(filled + 1)}
              data-testid={`loyalty-stamp-${i}`}
              aria-label={`stamp ${i + 1}`}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-300 ${
                i < filled
                  ? "bg-qr-sun border-qr-sun text-black scale-100"
                  : "border-dashed border-line text-qr-dim/60 hover:border-qr-sun/60"
              } ${i === filled ? "hover:scale-110" : ""}`}
            >
              <Sparkles className="w-4 h-4" fill={i < filled ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-dashed border-line p-3 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-qr-gold shrink-0" />
          <span className="text-[12.5px] font-medium">{t(c.reward)}</span>
        </div>
        <div className="mt-3">{note(t(c.note))}</div>
      </div>
    </section>
  );
}

export function DealsBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  const copy = (code) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {}
    toast.success(t("common.copied"));
  };
  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="DEALS" title={t(c.title)} />
      <div className="flex flex-col gap-2.5">
        {(c.deals || []).map((d, i) => (
          <div key={i} className="rounded-2xl border border-line bg-qr-surface p-4" data-testid={`deal-card-${i}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[14px] font-semibold">{t(d.title)}</div>
                <div className="mt-0.5 text-[11.5px] text-qr-dim">{t(d.description)}</div>
              </div>
              <button
                onClick={() => copy(d.code)}
                data-testid={`deal-copy-${i}`}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-line bg-qr-surface2 px-2.5 py-1.5 font-mono text-[11px] tracking-[0.12em] text-qr-sun transition-colors hover:border-qr-sun"
              >
                {d.code}
                <Copy className="w-3 h-3" />
              </button>
            </div>
            {d.expires ? <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-qr-dim/70">{t("field.expires")}: {d.expires}</div> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export function BookingBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="BOOKING" title={t(c.title)} />
      <div className="flex flex-col gap-2.5">
        {(c.services || []).map((s, i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl border border-line bg-qr-surface p-3.5" data-testid={`booking-row-${i}`}>
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold leading-tight">{t(s.name)}</div>
              <div className="mt-0.5 font-mono text-[10.5px] text-qr-dim tracking-[0.08em]">{tx(s.duration, lang)}</div>
            </div>
            <div className="font-mono text-[12px] text-qr-gold">{t(s.price)}</div>
            <button
              onClick={() => toast.info(t("common.demoAction"))}
              data-testid={`booking-button-${i}`}
              className="shrink-0 rounded-full bg-qr-sun text-black text-[12px] font-semibold px-4 py-2 transition-transform duration-300 hover:scale-105 active:scale-95"
            >
              {t(c.buttonLabel)}
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3">{note(t(c.note))}</div>
    </section>
  );
}

// E5.4: a contact detail counts only with real text; without any, no empty card is drawn (heading and note stay)
export const hasContactValue = (v) => typeof v === "string" && v.trim() !== "";

export function ContactBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  const rows = [
    { key: "email", icon: Mail, value: c.email },
    { key: "phone", icon: Phone, value: c.phone },
    { key: "address", icon: MapPin, value: tx(c.address, lang) },
  ].filter((r) => hasContactValue(r.value));
  const copy = (v) => {
    try {
      navigator.clipboard?.writeText(v);
    } catch {}
    toast.success(t("common.copied"));
  };
  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead index={index} code="CONTACT" title={t(c.title)} />
      {rows.length ? (
      <div className="rounded-2xl border border-line bg-qr-surface p-2 flex flex-col">
        {rows.map((r, i) => (
          <button
            key={r.key}
            onClick={() => copy(r.value)}
            data-testid={`contact-row-${r.key}`}
            className="flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors hover:bg-qr-surface2"
          >
            <span className="w-8 h-8 rounded-full bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
              <r.icon className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-mono text-[9px] uppercase tracking-[0.18em] text-qr-dim">{t(`field.${r.key === "address" ? "address" : r.key}`)}</span>
              <span className="block text-[13px] font-medium truncate">{r.value}</span>
            </span>
            <Copy className="w-3.5 h-3.5 text-qr-dim" />
          </button>
        ))}
      </div>
      ) : null}
      <div className="mt-3">{note(t(c.note))}</div>
    </section>
  );
}

export function HoursBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;

  const computeOpen = () => {
    const now = new Date();
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();
    for (const r of c.rows || []) {
      const days = Array.isArray(r.days)
        ? r.days
        : String(r.days || "").split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n));
      if (!days.includes(day)) continue;
      const m = String(r.time || "").match(/(\d{1,2}):(\d{2})\s*—\s*(\d{1,2}):(\d{2})/);
      if (!m) continue;
      const start = +m[1] * 60 + +m[2];
      const end = +m[3] * 60 + +m[4];
      if (start < end ? mins >= start && mins < end : mins >= start || mins < end) return true;
    }
    return false;
  };
  const [open, setOpen] = useState(computeOpen());
  useEffect(() => {
    const id = setInterval(() => setOpen(computeOpen()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <BlockHead
        index={index}
        code="HOURS"
        title={t(c.title)}
        action={
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] ${
              open ? "border-emerald-500/40 text-emerald-400" : "border-line text-qr-dim"
            }`}
            data-testid="hours-open-badge"
          >
            <span className={`w-1.5 h-1.5 rounded-full ${open ? "bg-emerald-400" : "bg-qr-dim"}`} />
            {open ? t("hours.open") : t("hours.closed")}
          </span>
        }
      />
      <div className="rounded-2xl border border-line bg-qr-surface p-2 flex flex-col">
        {(c.rows || []).map((r, i) => (
          <div key={i} className="flex items-center justify-between px-3 py-2.5 rounded-xl" data-testid={`hours-row-${i}`}>
            <span className="text-[13px] font-medium">{t(r.day)}</span>
            <span className="font-mono text-[12px] text-qr-dim">{typeof r.time === "string" ? r.time : t(r.time)}</span>
          </div>
        ))}
      </div>
      <div className="mt-3">{note(t(c.note))}</div>
    </section>
  );
}

const REPLIES = [
  {
    match: /ticket|date|show|event|konzert|termin|wann/i,
    en: "Next up: Nachtmahl on Feb 14 at Kollektiv 7, Berlin — grab tickets in the Events block above.",
    de: "Als Nächstes: Nachtmahl am 14. Februar im Kollektiv 7, Berlin — Tickets im Event-Block oben.",
  },
  {
    match: /music|listen|song|stream|musik|hören|track/i,
    en: "“Sonnenkreis” is streaming on all platforms — tap any release in the Music block.",
    de: "„Sonnenkreis“ ist auf allen Plattformen — tippe im Musik-Block auf eine Release.",
  },
  {
    match: /book|price|cost|buch|preis|kosten/i,
    en: "Booking runs through the press kit link. This demo doesn't send real requests.",
    de: "Buchungen laufen über den Pressekit-Link. Diese Demo sendet keine echten Anfragen.",
  },
];

export function ConciergeBlock({ block, index }) {
  const t = useTx();
  const { lang } = usePage();
  const c = block.content;
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  const reply = (q) => {
    const hit = REPLIES.find((r) => r.match.test(q));
    return hit ? hit[lang] || hit.en : lang === "de"
      ? "Ich bin eine Demo mit festen Antworten — frag nach Tickets, Musik oder Booking."
      : "I'm a canned demo assistant — try asking about tickets, music or booking.";
  };

  const send = (text) => {
    const q = (text ?? input).trim();
    if (!q || typing) return;
    setMsgs((m) => [...m, { from: "user", text: q }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "bot", text: reply(q) }]);
      setTyping(false);
    }, 750);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 9999, behavior: "smooth" });
  }, [msgs, typing]);

  return (
    <section className="py-8 sm:py-10 px-4 sm:px-6">
      <div className="rounded-[1.75rem] border border-line bg-qr-surface p-4 sm:p-5">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full flex items-center justify-center text-black shrink-0" style={{ background: "var(--qr-sun)" }}>
            <Bot className="w-4.5 h-4.5 w-[18px] h-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold leading-tight">{t(c.title)}</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-qr-dim">{t("chat.title")} · {t("chat.demoTag")}</div>
          </div>
        </div>

        <div ref={scrollRef} className="mt-4 h-52 overflow-y-auto no-scrollbar rounded-xl bg-qr-bg/60 border border-line p-3 flex flex-col gap-2" data-testid="concierge-messages">
          <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-qr-surface2 px-3.5 py-2.5 text-[12.5px] leading-relaxed">
            {t(c.greeting)}
          </div>
          {msgs.map((m, i) =>
            m.from === "user" ? (
              <div key={i} className="self-end max-w-[85%] rounded-2xl rounded-br-md bg-qr-sun text-black px-3.5 py-2.5 text-[12.5px] leading-relaxed">
                {m.text}
              </div>
            ) : (
              <div key={i} className="max-w-[85%] rounded-2xl rounded-bl-md bg-qr-surface2 px-3.5 py-2.5 text-[12.5px] leading-relaxed">
                {m.text}
              </div>
            )
          )}
          {typing ? (
            <div className="self-start rounded-2xl rounded-bl-md bg-qr-surface2 px-3.5 py-3 flex gap-1" data-testid="concierge-typing">
              {[0, 1, 2].map((i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-qr-dim pulse-dot" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(c.suggestions || []).map((s, i) => (
            <button
              key={i}
              onClick={() => send(t(s.text))}
              data-testid={`concierge-suggestion-${i}`}
              className="rounded-full border border-line px-3 py-1.5 text-[11px] text-qr-dim transition-colors hover:border-qr-sun hover:text-qr-sun"
            >
              {t(s.text)}
            </button>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={t("chat.placeholder")}
            data-testid="concierge-input"
            className="flex-1 min-w-0 rounded-full bg-qr-bg/70 border border-line px-4 py-2.5 text-[12.5px] outline-none focus:border-qr-sun transition-colors placeholder:text-qr-dim/60"
          />
          <button
            onClick={() => send()}
            data-testid="concierge-send"
            aria-label={t("chat.send")}
            className="w-10 h-10 shrink-0 rounded-full bg-qr-sun text-black flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3">{note(t(c.note))}</div>
      </div>
    </section>
  );
}
