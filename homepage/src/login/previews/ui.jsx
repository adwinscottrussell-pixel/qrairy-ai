import { Instagram } from "lucide-react";

export const Rule = ({ tone = "rgba(255,255,255,0.08)", className = "" }) => (
    <div className={`h-px w-full ${className}`} style={{ background: tone }} />
);

export const SectionLabel = ({ children, className = "" }) => (
    <div className={`text-[8px] font-bold uppercase tracking-[0.3em] ${className}`}>{children}</div>
);

export const MenuRow = ({ img, label, sub, price, text = "text-white", subc = "text-zinc-400" }) => (
    <div className="flex items-center gap-2.5">
        {img ? <img src={img} alt="" loading="lazy" className="h-9 w-9 flex-none rounded-lg object-cover" /> : null}
        <div className="min-w-0 flex-1">
            <div className={`truncate text-[11px] font-semibold leading-tight ${text}`}>{label}</div>
            {sub ? <div className={`mt-0.5 truncate text-[9px] leading-tight ${subc}`}>{sub}</div> : null}
        </div>
        <span className={`flex-none text-[10px] font-semibold ${text}`}>{price}</span>
    </div>
);

export const SocialRow = ({ handle, cls = "text-zinc-400", icons = [Instagram] }) => (
    <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
            {icons.map((I, i) => (
                <I key={i} size={12} strokeWidth={1.8} className={cls} />
            ))}
        </div>
        <span className={`text-[9px] tracking-wide ${cls}`}>{handle}</span>
    </div>
);

export const Cta = ({ children, icon: Icon, className = "", testid }) => (
    <button
        data-testid={testid}
        className={`flex h-10 w-full items-center justify-center gap-1.5 rounded-full text-[11px] font-bold tracking-wide transition-transform duration-300 hover:-translate-y-px active:scale-[0.98] ${className}`}
    >
        {Icon ? <Icon size={13} strokeWidth={2.2} /> : null}
        {children}
    </button>
);
