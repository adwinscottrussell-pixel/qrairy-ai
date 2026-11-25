import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
    Mail,
    ArrowRight,
    Loader2,
    Fingerprint,
    Lock,
    ChevronDown,
    Info,
} from "lucide-react";
import officialLogo from "@/assets/brand/qraivy-official-logo-outlined.svg";
import { useLogin } from "../LoginContext";

const EASE = [0.16, 1, 0.3, 1];

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z" />
        <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1z" />
        <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44A11.98 11.98 0 0 0 1.29 6.62l3.98 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
);

export default function LoginPanel() {
    const { t, lang, mode, links } = useLogin();
    const register = mode === "register";
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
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

    const notify = () =>
        toast(t.toastTitle, {
            description: t.toastDescription,
            icon: <Info size={16} className="text-qraivy-orange" />,
        });

    const demo = (which) => {
        if (loading) return;
        if ((which === "email" || which === "password") && !/^\S+@\S+\.\S+$/.test(email)) {
            toast.error(t.emailInvalid);
            return;
        }
        setLoading(which);
        setTimeout(() => {
            setLoading(null);
            notify();
        }, 1100);
    };

    const inputCls =
        "h-[52px] w-full rounded-xl border border-[#2A2A30] bg-[#121215] pl-11 pr-4 text-[15px] text-white placeholder-zinc-600 outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#FF5A1F]/70 focus:ring-4 focus:ring-[#FF5A1F]/15";

    return (
        <main
            data-testid="login-panel"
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
                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-[13px] font-semibold text-zinc-300">
                                {t.emailLabel}
                            </label>
                            <div className="relative">
                                <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                <input
                                    id="email"
                                    data-testid="login-email-input"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t.emailPlaceholder}
                                    className={inputCls}
                                />
                            </div>
                        </div>

                        <motion.button
                            whileHover={reduce ? {} : { y: -2 }}
                            whileTap={reduce ? {} : { scale: 0.98 }}
                            data-testid="continue-email-button"
                            onClick={() => demo("email")}
                            disabled={!!loading}
                            className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#E04812] disabled:opacity-70"
                        >
                            {loading === "email" ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" /> {t.signingIn}
                                </>
                            ) : (
                                <>
                                    {t.continueEmail}
                                    <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
                                </>
                            )}
                        </motion.button>

                        <div data-testid="or-divider" className="my-1 flex items-center gap-4 text-xs text-zinc-600">
                            <span className="h-px flex-1 bg-[#2A2A30]" /> {t.or} <span className="h-px flex-1 bg-[#2A2A30]" />
                        </div>

                        <button
                            data-testid="continue-google-button"
                            onClick={() => demo("google")}
                            disabled={!!loading}
                            className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2A2A30] bg-[#151518] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#1C1C21] disabled:opacity-70"
                        >
                            {loading === "google" ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" /> {t.signingIn}
                                </>
                            ) : (
                                <>
                                    <GoogleIcon /> {t.continueGoogle}
                                </>
                            )}
                        </button>

                        {!register && (<button
                            data-testid="passkey-button"
                            onClick={() => demo("passkey")}
                            disabled={!!loading}
                            className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-transparent text-[15px] font-semibold text-zinc-300 transition-colors duration-300 hover:border-white/25 hover:text-white disabled:opacity-70"
                        >
                            {loading === "passkey" ? (
                                <>
                                    <Loader2 size={17} className="animate-spin" /> {t.signingIn}
                                </>
                            ) : (
                                <>
                                    <Fingerprint size={17} /> {t.passkey}
                                </>
                            )}
                        </button>)}

                        {!register && (<><button
                            data-testid="password-toggle-button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="mx-auto mt-1 flex items-center gap-1.5 text-[13px] font-medium text-zinc-500 transition-colors duration-200 hover:text-white"
                        >
                            {t.passwordToggle}
                            <ChevronDown size={14} className={`transition-transform duration-300 ${showPassword ? "rotate-180" : ""}`} />
                        </button>

                        <AnimatePresence>
                            {showPassword && (
                                <motion.div
                                    key="pw"
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.35, ease: EASE }}
                                    className="overflow-hidden"
                                >
                                    <div className="flex flex-col gap-3 pt-1">
                                        <div className="relative">
                                            <Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
                                            <input
                                                data-testid="password-input"
                                                type="password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder={t.passwordPlaceholder}
                                                aria-label={t.passwordPlaceholder}
                                                className={inputCls}
                                            />
                                        </div>
                                        <button
                                            data-testid="password-signin-button"
                                            onClick={() => demo("password")}
                                            disabled={!!loading}
                                            className="flex h-[52px] w-full items-center justify-center rounded-xl border border-[#2A2A30] bg-[#151518] text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#1C1C21] disabled:opacity-70"
                                        >
                                            {loading === "password" ? (
                                                <>
                                                    <Loader2 size={17} className="animate-spin" /> {t.signingIn}
                                                </>
                                            ) : (
                                                t.signIn
                                            )}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence></>)}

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
                    </motion.div>
                </div>

                <motion.footer {...rise(0.7)} className="flex items-center justify-between pb-2 md:pb-8">
                    <span
                        data-testid="demo-prototype-badge"
                        className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-medium text-zinc-500"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A1F]" /> {t.prototypeBadge}
                    </span>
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
