// Connected Studio only: sign-in state and the signed-in owner's QRAIVY pages.
// Built from the Studio's existing tokens and patterns (BlockList / AddBlockSheet).
import { useRef, useState } from "react";
import { ArrowRight, LogIn, LogOut, RefreshCw, Loader2, FileText, Sparkles, Plus } from "lucide-react";
import { templates as nativeTemplates, NAME_MAX } from "../../lib/nativePage";
import { tx } from "../../lib/utils";
import { usePage } from "../../context/PageContext";
import { cn } from "../../lib/utils";

function Notice({ children, tone = "dim", testid }) {
  return (
    <div
      data-testid={testid}
      className={cn(
        "rounded-2xl border p-4 text-[12.5px] leading-relaxed",
        tone === "warn" ? "border-qr-rose/40 bg-qr-rose/10 text-qr-ink" : "border-line bg-qr-surface text-qr-dim"
      )}
    >
      {children}
    </div>
  );
}

function PrimaryButton({ onClick, children, testid, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      data-testid={testid}
      className="inline-flex items-center justify-center gap-2 rounded-2xl bg-qr-sun text-black py-3 px-4 text-[13px] font-semibold transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99]"
    >
      {Icon ? <Icon className="w-4 h-4" /> : null}
      {children}
    </button>
  );
}

function GhostButton({ onClick, children, testid, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      data-testid={testid}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-line py-2.5 px-3.5 text-[12.5px] font-medium text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
    >
      {Icon ? <Icon className="w-3.5 h-3.5" /> : null}
      {children}
    </button>
  );
}

function Loading({ label, testid }) {
  return (
    <div data-testid={testid} className="flex items-center gap-2.5 rounded-2xl border border-line bg-qr-surface p-4 text-[12.5px] text-qr-dim">
      <Loader2 className="w-4 h-4 animate-spin text-qr-sun" />
      {label}
    </div>
  );
}

// E4B: create a native Studio V3 page (template or blank). One requestId per decision; it changes with any input.
const newRequestId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : null);
const CREATE_ERRORS = ["draft_limit", "rate_limit", "invalid", "unverified", "forbidden", "conflict", "limit", "unavailable", "error", "offline", "timeout"];

function NewPagePanel({ q, onCreated, onCancel }) {
  const { t, lang } = usePage();
  const list = nativeTemplates();
  const [name, setName] = useState("");
  const [language, setLanguage] = useState(lang === "en" ? "en" : "de");
  const [templateId, setTemplateId] = useState(list[0].id);
  const requestId = useRef(newRequestId());
  const changed = (fn) => (v) => {
    requestId.current = newRequestId();
    q.clearCreateState();
    fn(v);
  };
  const c = q.create;
  const busy = c.state === "creating";
  const valid = name.trim().length > 0 && [...name.trim()].length <= NAME_MAX;
  const submit = async () => {
    if (!valid || busy) return;
    const slug = await q.createPage({ templateId, name, language, requestId: requestId.current });
    if (slug) {
      requestId.current = newRequestId();
      onCreated(slug);
    }
  };
  return (
    <div className="rounded-2xl border border-line bg-qr-surface p-3.5 flex flex-col gap-3" data-testid="qraivy-new-page">
      <div className="text-[13.5px] font-semibold">{t("qraivy.new.title")}</div>
      <label className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim">{t("qraivy.new.name")}</span>
        <input
          value={name}
          maxLength={NAME_MAX}
          onChange={(e) => changed(setName)(e.target.value)}
          data-testid="qraivy-new-name"
          placeholder={t("qraivy.new.namePlaceholder")}
          className="w-full rounded-xl bg-qr-bg/60 border border-line px-3 py-2.5 text-[13px] outline-none focus:border-qr-sun transition-colors placeholder:text-qr-dim/60"
        />
      </label>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim">{t("qraivy.new.language")}</span>
        <div className="ml-auto flex rounded-full border border-line p-0.5">
          {["de", "en"].map((l) => (
            <button
              key={l}
              onClick={() => changed(setLanguage)(l)}
              data-testid={`qraivy-new-lang-${l}`}
              className={cn(
                "px-3 py-1 rounded-full font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors",
                language === l ? "bg-qr-sun text-black font-semibold" : "text-qr-dim hover:text-qr-ink"
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={t("qraivy.new.template")}>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim">{t("qraivy.new.template")}</span>
        {list.map((tp) => (
          <button
            key={tp.id}
            role="radio"
            aria-checked={templateId === tp.id}
            onClick={() => changed(setTemplateId)(tp.id)}
            data-testid={`qraivy-template-${tp.id}`}
            className={cn("rounded-xl border p-2.5 text-left transition-colors", templateId === tp.id ? "border-qr-sun bg-qr-sun/10" : "border-line hover:border-qr-dim")}
          >
            <span className="block text-[13px] font-semibold">{tx(tp.label, lang)}</span>
            <span className="mt-0.5 block text-[11px] text-qr-dim">{tx(tp.description, lang)}</span>
          </button>
        ))}
      </div>
      <div className="text-[11px] text-qr-dim">{t("qraivy.new.hint")}</div>
      {CREATE_ERRORS.includes(c.state) ? (
        <div className="rounded-xl border border-qr-rose/40 bg-qr-rose/10 p-3 text-[12px] leading-relaxed" data-testid={`qraivy-new-${c.state}`}>
          {t(`qraivy.new.${c.state}`).replace("{n}", String(c.limit ?? 3))}
          {c.state === "invalid" && c.errors && c.errors.length ? (
            <div className="mt-1 font-mono text-[10px] text-qr-dim break-all">{c.errors.slice(0, 4).map((e) => (e.path ? e.path + ": " : "") + e.code).join(" · ")}</div>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={submit}
          disabled={!valid || busy}
          data-testid="qraivy-new-create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-qr-sun text-black px-3.5 py-2 text-[12.5px] font-semibold disabled:opacity-40"
        >
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
          {busy ? t("qraivy.new.creating") : t("qraivy.new.create")}
        </button>
        <button
          onClick={() => {
            q.clearCreateState();
            onCancel();
          }}
          data-testid="qraivy-new-cancel"
          className="inline-flex items-center rounded-xl border border-line px-3.5 py-2 text-[12px] font-medium text-qr-dim hover:text-qr-ink hover:border-qr-dim transition-colors"
        >
          {t("qraivy.confirm.cancel")}
        </button>
      </div>
    </div>
  );
}

export default function PagePicker({ q, onOpened, showDemo = true }) {
  const { t, source, dirty } = usePage();
  const openSlug = source.mode === "qraivy" ? source.page.slug : null;
  // E4: an action that would replace the open page while it has unsaved changes waits for a decision
  //   { kind: "open", slug } | { kind: "demo" } | { kind: "signout" }
  const [pending, setPending] = useState(null);
  const [newOpen, setNewOpen] = useState(false);

  const run = async (a) => {
    setPending(null);
    if (a.kind === "open") {
      if (await q.openPage(a.slug)) onOpened(a.slug);
    } else if (a.kind === "demo") {
      q.showDemo();
      onOpened(null);
    } else if (a.kind === "signout") {
      q.signOut();
    } else if (a.kind === "new") {
      setNewOpen(true);
    }
  };
  const request = (a) => {
    // the page that is already open: back to its blocks, edits kept (nothing is reloaded)
    if (a.kind === "open" && a.slug === openSlug && dirty) return onOpened(a.slug);
    if (dirty) return setPending(a);
    return run(a);
  };
  const open = (slug) => request({ kind: "open", slug });
  const guard = pending ? (
    <div className="rounded-2xl border border-qr-gold/50 bg-qr-gold/10 p-3.5 flex flex-col gap-2" data-testid="qraivy-unsaved-guard">
      <div className="text-[12.5px] font-semibold">{t("qraivy.unsaved.title").replace("{page}", source.mode === "qraivy" ? source.page.name : "")}</div>
      <div className="text-[11.5px] leading-relaxed text-qr-dim">{t("qraivy.unsaved.body")}</div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { setPending(null); onOpened(openSlug); }} data-testid="qraivy-unsaved-keep" className="inline-flex items-center rounded-xl bg-qr-sun text-black px-3.5 py-2 text-[12px] font-semibold">
          {t("qraivy.unsaved.keep")}
        </button>
        <button onClick={() => run(pending)} data-testid="qraivy-unsaved-discard" className="inline-flex items-center rounded-xl border border-qr-rose/60 text-qr-rose px-3.5 py-2 text-[12px] font-medium hover:bg-qr-rose/10 transition-colors">
          {t("qraivy.unsaved.discard")}
        </button>
      </div>
    </div>
  ) : null;

  let body;
  if (q.authState === "loading") {
    body = <Loading label={t("qraivy.checking")} testid="qraivy-auth-loading" />;
  } else if (q.authState === "unavailable") {
    body = <Notice tone="warn" testid="qraivy-auth-unavailable">{t("qraivy.authUnavailable")}</Notice>;
  } else if (q.authState === "signedOut") {
    body = (
      <div className="flex flex-col gap-3" data-testid="qraivy-signed-out">
        {q.expired ? <Notice tone="warn" testid="qraivy-expired">{t("qraivy.expired")}</Notice> : null}
        <Notice>{t("qraivy.signedOut")}</Notice>
        <PrimaryButton onClick={q.signIn} testid="qraivy-sign-in" icon={LogIn}>{t("qraivy.signIn")}</PrimaryButton>
      </div>
    );
  } else {
    const p = q.pages;
    body = (
      <div className="flex flex-col gap-3" data-testid="qraivy-signed-in">
        {newOpen ? (
          <NewPagePanel
            q={q}
            onCreated={(slug) => {
              setNewOpen(false);
              onOpened(slug);
            }}
            onCancel={() => setNewOpen(false)}
          />
        ) : (
          <PrimaryButton onClick={() => request({ kind: "new" })} testid="qraivy-new-page-button" icon={Plus}>
            {t("qraivy.new.button")}
          </PrimaryButton>
        )}
        {p.state === "loading" && !p.list.length ? <Loading label={t("qraivy.loadingPages")} testid="qraivy-pages-loading" /> : null}
        {p.state !== "loading" && p.state !== "ok" && p.state !== "idle" ? (
          <div className="flex flex-col gap-2" data-testid={`qraivy-pages-${p.state}`}>
            <Notice tone="warn">{t(`qraivy.state.${p.state}`)}</Notice>
            <GhostButton onClick={q.refreshPages} testid="qraivy-pages-retry" icon={RefreshCw}>{t("qraivy.retry")}</GhostButton>
          </div>
        ) : null}
        {p.state === "ok" && p.list.length === 0 ? <Notice testid="qraivy-pages-empty">{t("qraivy.empty")}</Notice> : null}
        {p.list.length ? (
          <div className="flex flex-col gap-2" data-testid="qraivy-page-list">
            {p.list.map((pg) => {
              const loading = q.open.state === "loading" && q.open.slug === pg.slug;
              const active = openSlug === pg.slug;
              return (
                <button
                  key={pg.slug}
                  onClick={() => open(pg.slug)}
                  data-testid={`qraivy-page-${pg.slug}`}
                  className={cn(
                    "group flex items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors",
                    active ? "border-qr-sun bg-qr-sun/10" : "border-line bg-qr-surface hover:border-qr-dim"
                  )}
                >
                  <span className="w-9 h-9 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold leading-tight truncate">{pg.name || pg.slug}</span>
                    <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim truncate">
                      {pg.live ? t("qraivy.live") : t("qraivy.draft")}
                      {pg.hasDraft ? ` · ${t("qraivy.hasDraft")}` : ""} · {pg.slug}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-qr-dim group-hover:text-qr-sun transition-colors" />
                </button>
              );
            })}
          </div>
        ) : null}
        {q.open.state !== "idle" && q.open.state !== "ok" && q.open.state !== "loading" ? (
          <Notice tone="warn" testid={`qraivy-open-${q.open.state}`}>
            {t(`qraivy.state.${q.open.state === "unsupported" ? "invalid" : q.open.state}`)}
          </Notice>
        ) : null}
        <div className="flex flex-wrap gap-2 pt-1">
          <GhostButton onClick={q.refreshPages} testid="qraivy-refresh" icon={RefreshCw}>{t("qraivy.retry")}</GhostButton>
          <GhostButton onClick={() => request({ kind: "signout" })} testid="qraivy-sign-out" icon={LogOut}>{t("qraivy.signOut")}</GhostButton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3" data-testid="qraivy-picker">
      <div>
        <div className="font-display text-xl font-semibold">{t("qraivy.pages")}</div>
        <div className="mt-1 text-[11.5px] text-qr-dim">{t("qraivy.pagesHint")}</div>
      </div>
      {guard}
      {body}
      {showDemo ? (
      <button
        onClick={() => request({ kind: "demo" })}
        data-testid="qraivy-open-demo"
        className={cn(
          "mt-2 flex items-center gap-3 rounded-2xl border border-dashed p-2.5 text-left transition-colors",
          source.mode === "demo" ? "border-qr-sun/60" : "border-line hover:border-qr-dim"
        )}
      >
        <span className="w-9 h-9 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-gold shrink-0">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold leading-tight">{t("qraivy.demo")}</span>
          <span className="mt-0.5 block text-[11px] text-qr-dim">{t("qraivy.demoHint")}</span>
        </span>
      </button>
      ) : null}
    </div>
  );
}
