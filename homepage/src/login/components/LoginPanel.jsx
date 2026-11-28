import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, RotateCw, LogOut, AlertCircle } from "lucide-react";
import { ClerkFailed, ClerkLoaded, ClerkLoading, Show, SignIn, SignUp, useClerk, useUser } from "@clerk/react";
import officialLogo from "@/assets/brand/qraivy-official-logo-outlined.svg";
import { useLogin } from "../LoginContext";
import { continueTarget, hasInvitation, selfUrl } from "../clerkConfig";
import { isJourneyHost } from "../journey";

// LOGIN-03b: the approved panel (qraivy-login-design-reference @ aec5d34) with real authentication.
// Header, headline, subheading, switch link and footer are the approved markup. The demo form (email, Google,
// passkey, password toggle, prototype toasts and badge) is replaced by Clerk's own SignIn / SignUp, styled as
// the approved controls (../clerkAppearance.js). Passkeys are not offered: they are not enabled in our Clerk
// configuration. Password sign-in, verification codes and "forgot password" are Clerk's own steps.

const EASE = [0.16, 1, 0.3, 1];
const LOAD_TIMEOUT_MS = 15000;

const btnPrimary =
    "group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#E04812] disabled:opacity-70";
const btnSecondary =
    "flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2A2A30] bg-[#151518] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#1C1C21] disabled:opacity-70";

export function AuthError({ title, text, retry }) {
    const { t } = useLogin();
    return (
        <div data-testid="auth-error" role="alert" className="flex flex-col gap-3.5 rounded-xl border border-[#2A2A30] bg-[#151518] p-5">
            <div className="flex items-start gap-3">
                <AlertCircle size={18} className="mt-0.5 flex-none text-[#FF5A1F]" />
                <div>
                    <p className="text-[15px] font-semibold text-white">{title}</p>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-zinc-400">{text}</p>
                </div>
            </div>
            {retry && (
                <button data-testid="auth-retry" onClick={() => window.location.reload()} className={btnPrimary}>
                    <RotateCw size={16} /> {t.retry}
                </button>
            )}
            <a href="/support.html" className="text-center text-[13px] font-medium text-zinc-500 transition-colors duration-200 hover:text-white">
                {t.support}
            </a>
        </div>
    );
}

function InviteOnlyNotice() {
    const { t, links } = useLogin();
    return (
        <div data-testid="invite-only-notice" className="flex flex-col gap-3.5 rounded-xl border border-[#2A2A30] bg-[#151518] p-5">
            <p className="text-[15px] font-semibold text-white">{t.inviteOnlyTitle}</p>
            <p className="text-[13.5px] leading-relaxed text-zinc-400">{t.inviteOnlyText}</p>
            <a href={links.login} className={btnSecondary}>{t.inviteOnlySignIn}</a>
        </div>
    );
}

function SignedInPanel() {
    const { t, mode, test, links } = useLogin();
    const { user } = useUser();
    const clerk = useClerk();
    const [busy, setBusy] = useState(false);
    const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
    const email = user?.primaryEmailAddress?.emailAddress || "";
    // J-1: on the journey staging host the next step exists on this origin, so "Continue" is offered there too
    const journey = isJourneyHost(window.location.hostname);
    const target = continueTarget(window.location.search, window.location.origin, mode, journey, links.onboarding);
    const signOut = async () => {
        setBusy(true);
        await clerk.signOut({ redirectUrl: selfUrl(window.location) });
    };
    return (
        <div data-testid="signed-in-panel" data-continue={target} className="flex flex-col gap-3.5">
            <div className="rounded-xl border border-[#2A2A30] bg-[#121215] px-4 py-3.5">
                <p className="text-[13px] font-semibold text-zinc-300">{t.signedInAs}</p>
                <p data-testid="signed-in-user" className="mt-1 truncate text-[15px] font-semibold text-white">{name || email}</p>
                {name && email ? <p className="truncate text-[13px] text-zinc-500">{email}</p> : null}
            </div>
            {test && !journey ? (
                <p data-testid="test-host-note" className="text-[13px] leading-relaxed text-zinc-500">{t.testHostNote}</p>
            ) : (
                <a data-testid="continue-link" href={target} className={btnPrimary}>{t.continue}</a>
            )}
            <button data-testid="sign-out-button" onClick={signOut} disabled={busy} className={btnSecondary}>
                {busy ? <Loader2 size={17} className="animate-spin" /> : <LogOut size={17} />} {t.signOut}
            </button>
        </div>
    );
}

function AuthArea() {
    const { t, mode, config, links } = useLogin();
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        const id = setTimeout(() => setSlow(true), LOAD_TIMEOUT_MS);
        return () => clearTimeout(id);
    }, []);
    if (!config.ok) return <AuthError title={t.notEnabledTitle} text={t.notEnabledText} />;
    const here = selfUrl(window.location);
    return (
        <div data-testid="auth-area">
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
                    {mode === "register" && config.inviteOnly && !hasInvitation(window.location.search) ? (
                        <InviteOnlyNotice />
                    ) : mode === "register" ? (
                        // LOGIN-04a: a completed registration continues to "Choose your page name" (same origin, same
                        // language). Sign-in is unchanged: returning owners are never sent into new-page onboarding.
                        <SignUp routing="hash" forceRedirectUrl={window.location.origin + links.onboarding} signInUrl={here.replace(/\/register\/?/, "/login/")} />
                    ) : (
                        // J-1: on the journey staging host a sign-in continues straight to Studio V3 (or a safe ?redirect=)
                        <SignIn routing="hash" forceRedirectUrl={isJourneyHost(window.location.hostname) ? continueTarget(window.location.search, window.location.origin, "login", true) : here} signUpUrl={here.replace(/\/login\/?/, "/register/")} withSignUp={false} />
                    )}
                </Show>
                <Show when="signed-in">
                    <SignedInPanel />
                </Show>
            </ClerkLoaded>
        </div>
    );
}

function SwitchLink() {
    const { t, mode, links } = useLogin();
    const register = mode === "register";
    return (
        <p className="mt-2 text-center text-[13.5px] text-zinc-500">
            {register ? t.haveAccount : t.newHere}{" "}
            <a
                data-testid={register ? "signin-link" : "create-account-link"}
                href={register ? links.login : links.register}
                className="inline-block font-semibold text-[#FF5A1F] transition-colors duration-200 hover:text-[#FF7A45]"
            >
                {register ? t.signInLink : t.createAccount}
            </a>
        </p>
    );
}

export default function LoginPanel() {
    const { t, mode, links, config } = useLogin();
    const register = mode === "register";
    const [reduce] = useState(
        () =>
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches,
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
            data-testid="login-panel"
            data-lenis-prevent
            className="relative z-10 flex w-full flex-col px-7 py-9 sm:px-12 md:h-full md:w-[45%] md:overflow-y-auto md:px-10 md:py-0 lg:px-14 xl:px-20"
        >
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#FF5A1F]/[0.07] blur-[110px]" />
            <div className="lg-grain z-50" />
            <div className="mx-auto flex h-full w-full max-w-[440px] flex-col">
                <motion.header {...rise(0)} className="pt-1 md:pt-10">
                    <a href={links.home} aria-label={t.homeLabel} data-testid="qraivy-logo" className="flex w-fit">
                        <img src={officialLogo} width="115.984" height="30" alt="" className="block h-[30px] w-auto" draggable="false" />
                    </a>
                    <p
                        data-testid="login-tagline"
                        className="mt-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-zinc-500"
                    >
                        Create&ensp;·&ensp;Connect&ensp;·&ensp;Grow
                    </p>
                </motion.header>

                <div className="my-12 md:my-auto md:py-8">
                    <h1
                        data-testid="login-headline"
                        className="text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]"
                    >
                        <span className="block overflow-hidden pb-1">
                            <motion.span
                                className="block"
                                initial={reduce ? { opacity: 0 } : { y: "112%" }}
                                animate={reduce ? { opacity: 1 } : { y: 0 }}
                                transition={reduce ? { duration: 0.5 } : { duration: 0.95, ease: EASE, delay: 0.08 }}
                            >
                                {register ? t.registerHeadline : t.headline}
                            </motion.span>
                        </span>
                    </h1>
                    <motion.p
                        data-testid="login-subheading"
                        {...rise(0.3)}
                        className="mt-4 max-w-sm text-[15px] font-normal leading-relaxed text-zinc-400"
                    >
                        {register ? t.registerSubheading : t.subheading}
                    </motion.p>

                    <motion.div {...rise(0.42)} className="mt-8 flex flex-col gap-3.5">
                        <AuthArea />
                        {config.ok ? (
                            <ClerkLoaded>
                                <Show when="signed-out">
                                    <SwitchLink />
                                </Show>
                            </ClerkLoaded>
                        ) : null}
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
