import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Globe, Loader2, LogOut, TriangleAlert, Type } from "lucide-react";
import { ClerkFailed, ClerkLoaded, ClerkLoading, Show, useClerk, useUser } from "@clerk/react";
import officialLogo from "@/assets/brand/qraivy-official-logo-outlined.svg";
import { useLogin } from "../LoginContext";
import { selfUrl } from "../clerkConfig";
import { AuthError } from "./LoginPanel";
import { addressPreview, handoffRecord, keptProgress, nameError, onboardingUrlFor, storeKey } from "../onboardingHandoff";

// LOGIN-04a: "Choose your page name", the approved design (qraivy-login-design-reference @ aec5d34,
// OnboardingPanel) with real behaviour:
//   - only for a signed-in account with a verified email (Clerk session on this page; nothing is sent anywhere);
//   - the page name follows the draft API's rules (../onboardingHandoff.js); the address preview shows the shape
//     the server will assign (name + random ending) and says so: no availability check, no demo status;
//   - "Continue" writes the existing Studio onboarding's own progress record for this user (this tab's
//     sessionStorage) so the onboarding opens at "Choose your design" with this name. Progress already kept is
//     never replaced without an explicit choice. No draft is created here.
// Language: from the route (/onboarding/ vs /en/onboarding/), shown as the reference's EN/DE switch.

const EASE = [0.16, 1, 0.3, 1];
const LOAD_TIMEOUT_MS = 15000;

const btnPrimary =
    "mt-1 flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#E04812] disabled:opacity-70";
const btnSecondary =
    "flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2A2A30] bg-[#151518] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#1C1C21] disabled:opacity-70";
const textLink =
    "mx-auto flex items-center gap-1.5 text-[13px] text-zinc-500 transition-colors duration-200 hover:text-white disabled:opacity-60";
const card = "flex flex-col gap-3.5 rounded-xl border border-[#2A2A30] bg-[#151518] p-5";

const fill = (s, name) => s.replace("{name}", name);
const session = () => {
    try {
        return window.sessionStorage || null;
    } catch (e) {
        return null;
    }
};

function SignOutLink() {
    const { t } = useLogin();
    const clerk = useClerk();
    const [busy, setBusy] = useState(false);
    return (
        <button
            data-testid="onboarding-signout"
            onClick={async () => {
                setBusy(true);
                await clerk.signOut({ redirectUrl: selfUrl(window.location) });
            }}
            disabled={busy}
            className={textLink}
        >
            {busy ? <Loader2 size={14} className="animate-spin" /> : <LogOut size={14} />} {t.signOut}
        </button>
    );
}

function SignedOutNotice() {
    const { t, links } = useLogin();
    return (
        <div data-testid="onboarding-signed-out" className={card}>
            <p className="text-[15px] font-semibold text-white">{t.obSignedOutTitle}</p>
            <p className="text-[13.5px] leading-relaxed text-zinc-400">{t.obSignedOutText}</p>
            <a href={links.login} className={btnSecondary}>{t.inviteOnlySignIn}</a>
        </div>
    );
}

function UnverifiedNotice() {
    const { t } = useLogin();
    return (
        <div className="flex flex-col gap-3.5">
            <div data-testid="onboarding-unverified" className={card}>
                <p className="text-[15px] font-semibold text-white">{t.obUnverifiedTitle}</p>
                <p className="text-[13.5px] leading-relaxed text-zinc-400">{t.obUnverifiedText}</p>
            </div>
            <SignOutLink />
        </div>
    );
}

function PageNameForm() {
    const { t, lang } = useLogin();
    const { user } = useUser();
    const [name, setName] = useState("");
    const [tried, setTried] = useState(false);
    const [kept, setKept] = useState(null); // existing progress awaiting an explicit choice
    const [done, setDone] = useState(null); // { name } once the hand-off is written (no onboarding on this host)
    const inputRef = useRef(null);
    const key = storeKey(user && user.id);

    const preview = addressPreview(name, lang);
    const error = nameError(name);
    const shownError = error && (tried || error === "name_too_long") ? error : null;
    const status = shownError ? "invalid" : preview ? "ok" : "empty";
    const statusText = shownError === "name_required" ? t.obNameRequired : shownError === "name_too_long" ? t.obNameTooLong : preview ? t.obUrlOk : t.obUrlEmpty;
    const statusColor = status === "ok" ? "text-zinc-400" : status === "empty" ? "text-zinc-600" : "text-red-400";

    const proceed = (shownName) => {
        const url = onboardingUrlFor(window.location.hostname, lang);
        if (url) window.location.assign(url);
        else setDone({ name: shownName });
    };
    const write = () => {
        const st = session();
        if (!key || !st) return false;
        try {
            st.setItem(key, JSON.stringify(handoffRecord(name)));
            return true;
        } catch (e) {
            return false;
        }
    };
    const submit = (e) => {
        if (e) e.preventDefault();
        setTried(true);
        if (nameError(name)) {
            if (inputRef.current) inputRef.current.focus();
            return;
        }
        const st = session();
        let existing = null;
        try {
            existing = st && key ? keptProgress(st.getItem(key), name) : null;
        } catch (err) {
            existing = null;
        }
        if (existing && !existing.sameAsHandoff) {
            setKept(existing);
            return;
        }
        if (write()) proceed(handoffRecord(name).answers.name);
    };

    if (done) {
        return (
            <div className="flex flex-col gap-3.5">
                <div data-testid="onboarding-done" className={card}>
                    <div className="flex items-start gap-3">
                        <Check size={18} className="mt-0.5 flex-none text-emerald-400" />
                        <div>
                            <p className="text-[15px] font-semibold text-white">{t.obDoneTitle}</p>
                            <p data-testid="onboarding-done-name" className="mt-1 break-words text-[13.5px] text-zinc-300">{lang === "en" ? `“${done.name}”` : `„${done.name}“`}</p>
                            <p className="mt-2 text-[13.5px] leading-relaxed text-zinc-400">{t.obDoneNext}</p>
                        </div>
                    </div>
                    <p data-testid="onboarding-test-note" className="text-[13px] leading-relaxed text-zinc-500">{t.obDoneTestNote}</p>
                </div>
                <button data-testid="onboarding-change" onClick={() => setDone(null)} className={btnSecondary}>
                    {t.obDoneChange}
                </button>
                <SignOutLink />
            </div>
        );
    }

    if (kept) {
        const keptName = kept.name || t.obKeptUnnamed;
        const newName = handoffRecord(name).answers.name;
        return (
            <div className="flex flex-col gap-3.5">
                <div data-testid="onboarding-kept" role="alertdialog" aria-labelledby="ob-kept-title" className={card}>
                    <p id="ob-kept-title" className="text-[15px] font-semibold text-white">{t.obKeptTitle}</p>
                    <p className="break-words text-[13.5px] leading-relaxed text-zinc-400">
                        {fill(t.obKeptText, keptName)}
                        {kept.draftSaved || kept.draftPending ? " " + t.obKeptDraft : ""}
                    </p>
                </div>
                <button
                    data-testid="onboarding-kept-continue"
                    onClick={() => {
                        setKept(null);
                        proceed(keptName);
                    }}
                    className={btnPrimary + " break-words px-4"}
                >
                    <span className="truncate">{fill(t.obKeptContinue, keptName)}</span>
                </button>
                <button
                    data-testid="onboarding-kept-replace"
                    onClick={() => {
                        setKept(null);
                        if (write()) proceed(newName);
                    }}
                    className={btnSecondary + " px-4"}
                >
                    <span className="truncate">{fill(t.obKeptReplace, newName)}</span>
                </button>
                <button data-testid="onboarding-kept-cancel" onClick={() => setKept(null)} className={textLink}>
                    {t.obKeptCancel}
                </button>
            </div>
        );
    }

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-2">
                <label htmlFor="pagename" className="text-[13px] font-semibold text-zinc-300">
                    {t.obLabel}
                </label>
                <div className="relative">
                    <Type size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                    <input
                        ref={inputRef}
                        id="pagename"
                        data-testid="onboarding-name-input"
                        type="text"
                        value={name}
                        autoComplete="organization"
                        aria-invalid={shownError ? "true" : "false"}
                        aria-describedby="ob-url-status ob-helper"
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.obPlaceholder}
                        className="h-[52px] w-full rounded-xl border border-[#2A2A30] bg-[#121215] pl-11 pr-4 text-[15px] text-white placeholder-zinc-600 outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#FF5A1F]/70 focus:ring-4 focus:ring-[#FF5A1F]/15"
                    />
                </div>
            </div>

            <div
                data-testid="onboarding-url-preview"
                className="flex items-center gap-2 rounded-xl border border-[#2A2A30] bg-[#0F0F12] px-3.5 py-3 text-[13px]"
            >
                <Globe size={14} className="flex-none text-zinc-500" />
                <span className="flex min-w-0 items-baseline">
                    <span className="flex-none text-zinc-500">{preview ? preview.prefix : "qraivy.com/lp/"}</span>
                    <span data-testid="onboarding-url-base" className={`truncate font-semibold ${preview ? "text-white" : "text-zinc-600"}`}>
                        {preview ? preview.base : "…"}
                    </span>
                    {preview ? <span className="flex-none font-semibold text-zinc-500">-{preview.suffix}</span> : null}
                </span>
                <span className="ml-auto flex flex-none items-center gap-1.5">
                    {status === "invalid" && <TriangleAlert size={14} className="text-red-400" />}
                    <span className="rounded border border-white/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-zinc-500">
                        {t.obPreviewTag}
                    </span>
                </span>
            </div>
            <p id="ob-url-status" data-testid="onboarding-url-status" role="status" className={`text-[11.5px] ${statusColor}`}>
                {statusText}
            </p>

            <p id="ob-helper" data-testid="onboarding-helper" className="text-[11.5px] leading-relaxed text-zinc-500">
                {t.obHelper}
            </p>

            <button type="submit" data-testid="onboarding-continue-button" className={"group " + btnPrimary}>
                {t.obCta} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>

            <SignOutLink />
        </form>
    );
}

// Only rendered inside <ClerkProvider> (signed in): reads the Clerk user here, never on hosts without Clerk.
function SignedInGate() {
    const { user } = useUser();
    const verified = !!(user && user.primaryEmailAddress && user.primaryEmailAddress.verification && user.primaryEmailAddress.verification.status === "verified");
    return verified ? <PageNameForm /> : <UnverifiedNotice />;
}

function OnboardingArea() {
    const { t, config } = useLogin();
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        const id = setTimeout(() => setSlow(true), LOAD_TIMEOUT_MS);
        return () => clearTimeout(id);
    }, []);
    if (!config.ok) return <AuthError title={t.notEnabledTitle} text={t.notEnabledText} />;
    return (
        <div data-testid="onboarding-area">
            <ClerkLoading>
                {slow ? (
                    <AuthError title={t.failedTitle} text={t.failedText} retry />
                ) : (
                    <div data-testid="auth-loading" role="status" className="flex h-[52px] items-center justify-center gap-2 text-[13.5px] text-zinc-500">
                        <Loader2 size={16} className="animate-spin" /> {t.loading}
                    </div>
                )}
            </ClerkLoading>
            <ClerkFailed>
                <AuthError title={t.failedTitle} text={t.failedText} retry />
            </ClerkFailed>
            <ClerkLoaded>
                <Show when="signed-out">
                    <SignedOutNotice />
                </Show>
                <Show when="signed-in">
                    <SignedInGate />
                </Show>
            </ClerkLoaded>
        </div>
    );
}

export default function OnboardingPanel() {
    const { t, lang, links } = useLogin();
    const [reduce] = useState(
        () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );

    const rise = (delay) =>
        reduce
            ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5, delay } }
            : {
                  initial: { opacity: 0, y: 26 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.75, delay, ease: EASE },
              };

    return (
        <main
            data-testid="onboarding-panel"
            data-lenis-prevent
            className="relative z-10 flex w-full flex-col px-7 py-9 sm:px-12 md:h-full md:w-[45%] md:overflow-y-auto md:px-10 md:py-0 lg:px-14 xl:px-20"
        >
            <div className="lg-grain z-50" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#FF5A1F]/[0.07] blur-[110px]" />
            <div className="mx-auto flex h-full w-full max-w-[440px] flex-col">
                <motion.header {...rise(0)} className="pt-1 md:pt-10">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <a href={links.home} aria-label={t.homeLabel} data-testid="qraivy-logo" className="flex w-fit">
                                <img src={officialLogo} width="115.984" height="30" alt="" className="block h-[30px] w-auto" draggable="false" />
                            </a>
                            <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-500">
                                Create&ensp;·&ensp;Connect&ensp;·&ensp;Grow
                            </p>
                        </div>
                        <nav aria-label={t.langLabel} className="flex items-center gap-1 rounded-full border border-[#2A2A30] bg-[#121215] p-1">
                            {[
                                ["en", "/en/onboarding/"],
                                ["de", "/onboarding/"],
                            ].map(([l, href]) => (
                                <a
                                    key={l}
                                    href={href}
                                    lang={l}
                                    hrefLang={l}
                                    data-testid={`onboarding-lang-${l}`}
                                    aria-current={lang === l ? "page" : undefined}
                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors duration-200 ${
                                        lang === l ? "bg-[#FF5A1F] text-white" : "text-zinc-500 hover:text-white"
                                    }`}
                                >
                                    {l}
                                </a>
                            ))}
                        </nav>
                    </div>
                </motion.header>

                <div className="my-12 md:my-auto md:py-8">
                    <h1
                        data-testid="onboarding-headline"
                        className="text-[2.45rem] font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[3rem]"
                    >
                        {t.obTitle.map((line, i) => (
                            <span key={i} className="block overflow-hidden pb-1">
                                <motion.span
                                    className="block"
                                    initial={reduce ? { opacity: 0 } : { y: "112%" }}
                                    animate={reduce ? { opacity: 1 } : { y: 0 }}
                                    transition={reduce ? { duration: 0.5, delay: i * 0.1 } : { duration: 0.9, ease: EASE, delay: 0.08 + i * 0.14 }}
                                >
                                    {line}
                                </motion.span>
                            </span>
                        ))}
                    </h1>
                    <motion.p
                        data-testid="onboarding-subheading"
                        {...rise(0.3)}
                        className="mt-4 max-w-sm text-[15px] font-normal leading-relaxed text-zinc-400"
                    >
                        {t.obSub}
                    </motion.p>

                    <motion.div {...rise(0.42)} className="mt-8 flex flex-col gap-3.5">
                        <OnboardingArea />
                    </motion.div>
                </div>

                <motion.footer {...rise(0.7)} className="flex items-center justify-end pb-2 md:pb-8">
                    <div className="flex items-center gap-4 text-[11px] text-zinc-600">
                        <a href={links.privacy} className="transition-colors duration-200 hover:text-zinc-300">
                            {t.privacy}
                        </a>
                        <a href={links.terms} className="transition-colors duration-200 hover:text-zinc-300">
                            {t.terms}
                        </a>
                    </div>
                </motion.footer>
            </div>
        </main>
    );
}
