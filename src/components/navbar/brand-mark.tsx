"use client";

import Link from "next/link";

/** Gold khatam seal + engraved wordmark. The seal turns an eighth on hover. */
export function KhatamSeal({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="seal-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3ad" />
          <stop offset="0.55" stopColor="#d4af5a" />
          <stop offset="1" stopColor="#a67c2e" />
        </linearGradient>
      </defs>
      <g className="seal-turn" style={{ transformOrigin: "20px 20px" }}>
        <rect x="8" y="8" width="24" height="24" rx="1.5" fill="url(#seal-gold)" />
        <rect x="8" y="8" width="24" height="24" rx="1.5" fill="url(#seal-gold)" transform="rotate(45 20 20)" />
      </g>
      <circle cx="20" cy="20" r="8.2" fill="#0f2140" />
      <path
        d="M16.2 25V19.6c0-2.4 1.7-4.3 3.8-4.3s3.8 1.9 3.8 4.3V25"
        fill="none"
        stroke="#ecd396"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandMark({
  storeName,
  logoUrl,
  compact = false,
  tone = "dark",
}: {
  storeName: string;
  logoUrl?: string;
  compact?: boolean;
  tone?: "dark" | "light";
}) {
  const parts = storeName.trim().split(/\s+/);
  const first = parts[0] ?? storeName;
  const rest = parts.slice(1).join(" ");

  return (
    <Link
      href="/"
      aria-label={storeName}
      className="group/brand relative inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full py-1 focus-visible:outline-gold-light"
    >
      <KhatamSeal
        className={`shrink-0 drop-shadow-[0_4px_10px_rgba(212,175,90,0.35)] transition-all duration-500 ${
          compact ? "size-9 md:size-10" : "size-9 md:size-11"
        }`}
      />
      {logoUrl ? (
        <img src={logoUrl} alt={storeName} className={`w-auto ${compact ? "h-7 md:h-8" : "h-7 md:h-9"}`} />
      ) : (
        <span dir="ltr" className="flex flex-col justify-center leading-none">
          <span
            className={`font-display font-semibold tracking-[-0.01em] transition-[font-size] duration-500 ${
              tone === "dark" ? "text-cream" : "text-ink"
            } ${compact ? "text-[21px] md:text-[23px]" : "text-[21px] md:text-[26px]"}`}
          >
            {first} {rest && <span className="hero-gold-text">{rest}</span>}
          </span>
          <span
            className={`hidden text-[9px] font-bold uppercase tracking-[0.32em] text-gold/80 transition-all duration-500 md:block ${
              compact ? "mt-0 max-h-0 opacity-0" : "mt-1 max-h-4 opacity-100"
            }`}
          >
            Atelier · Maroc
          </span>
        </span>
      )}
    </Link>
  );
}
