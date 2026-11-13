export default function QrMark({ size = 28, withWordmark = false, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="qrg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF8A2B" />
            <stop offset="0.55" stopColor="#FF5E00" />
            <stop offset="1" stopColor="#E23A2E" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="var(--qr-surface2)" />
        <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="url(#qrg)" strokeWidth="2.5" />
        <rect x="14" y="14" width="13" height="13" rx="4" fill="url(#qrg)" />
        <rect x="37" y="14" width="13" height="13" rx="4" fill="var(--qr-ink)" />
        <rect x="14" y="37" width="13" height="13" rx="4" fill="var(--qr-ink)" />
        <circle cx="43.5" cy="43.5" r="7.5" fill="url(#qrg)" />
      </svg>
      {withWordmark ? (
        <span className="font-mono text-[13px] font-semibold tracking-[0.28em] uppercase">
          QRAIVY
        </span>
      ) : null}
    </span>
  );
}
