// LOGIN-03b: Clerk's own SignIn / SignUp components styled as the approved design (qraivy-login-design-reference
// @ aec5d34, LoginPanel). Class strings are the reference's own (inputs, primary button, Google button, divider,
// labels). Clerk's heading is hidden on the first step because the panel already shows the approved headline; Clerk's sign-up /
// sign-in switch link is hidden because the panel shows the approved one. Clerk's branding and the development
// mode notice are NOT hidden.
const INPUT =
  "h-[52px] max-h-none w-full rounded-xl border border-[#2A2A30] bg-[#121215] px-4 text-[15px] text-white placeholder-zinc-600 outline-none shadow-none transition-[border-color,box-shadow] duration-200 focus:border-[#FF5A1F]/70 focus:ring-4 focus:ring-[#FF5A1F]/15";
const PRIMARY =
  "group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF5A1F] text-[15px] font-semibold normal-case text-white shadow-none transition-colors duration-300 hover:bg-[#E04812] focus:shadow-none disabled:opacity-70";
const GOOGLE =
  "flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#2A2A30] bg-[#151518] text-[15px] font-semibold text-white shadow-none transition-colors duration-300 hover:bg-[#1C1C21]";

export const appearance = {
  // Clerk's own CSS goes into a cascade layer, so the approved (unlayered) classes below take precedence.
  cssLayerName: "clerk",
  options: {
    socialButtonsPlacement: "bottom", // reference order: email first, "or", then Google
    socialButtonsVariant: "blockButton",
    logoPlacement: "none",
    showOptionalFields: false,
    shimmer: false,
  },
  variables: {
    colorPrimary: "#FF5A1F",
    colorPrimaryForeground: "#FFFFFF",
    colorBackground: "#0B0B0D",
    colorForeground: "#FFFFFF",
    colorMutedForeground: "#A1A1AA",
    colorInput: "#121215",
    colorInputForeground: "#FFFFFF",
    colorBorder: "#2A2A30",
    colorRing: "#FF5A1F",
    colorDanger: "#F87171",
    colorNeutral: "#FFFFFF",
    colorShadow: "transparent",
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontSize: "15px",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full max-w-none rounded-none border-0 bg-transparent shadow-none",
    card: "w-full gap-3.5 rounded-none border-0 bg-transparent p-0 shadow-none",
    // header: hidden on the first step only (login.css), visible on later steps
    headerTitle: "text-[17px] font-semibold text-white",
    headerSubtitle: "text-[13.5px] leading-relaxed text-zinc-400",
    formResendCodeLink: "text-[13px] font-medium text-zinc-500 hover:text-white",
    main: "gap-3.5",
    form: "gap-3.5",
    formFieldRow: "gap-3.5",
    formField: "gap-2",
    formFieldLabelRow: "mb-0",
    formFieldLabel: "text-[13px] font-semibold text-zinc-300",
    formFieldInput: INPUT,
    formFieldInput__identifier: INPUT + " lg-input-mail pl-11",
    formFieldInput__emailAddress: INPUT + " lg-input-mail pl-11",
    formFieldAction: "text-[13px] font-medium text-zinc-500 hover:text-white",
    formFieldErrorText: "text-[13px] text-[#F87171]",
    formButtonPrimary: PRIMARY,
    dividerRow: "my-1 gap-4",
    dividerText: "text-xs text-zinc-600",
    dividerLine: "bg-[#2A2A30]",
    socialButtons: "gap-3.5",
    socialButtonsBlockButton: GOOGLE,
    socialButtonsBlockButtonText: "text-[15px] font-semibold text-white",
    footerAction: "hidden",
    footer: "bg-transparent",
    identityPreview: "rounded-xl border border-[#2A2A30] bg-[#121215]",
    identityPreviewText: "text-white",
    identityPreviewEditButton: "text-[#FF5A1F] hover:text-[#FF7A45]",
    otpCodeFieldInput: "h-[52px] rounded-xl border border-[#2A2A30] bg-[#121215] text-white",
    alert: "rounded-xl border border-[#2A2A30] bg-[#151518] text-white",
    alertText: "text-[13px] text-zinc-300",
    headerBackLink: "text-[13px] font-medium text-zinc-500 hover:text-white",
    backLink: "text-[13px] font-medium text-zinc-500 hover:text-white",
  },
};
