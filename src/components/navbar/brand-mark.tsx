"use client";

import Link from "next/link";

export function BrandMark({
  storeName,
  logoUrl,
  compact = false,
}: {
  storeName: string;
  logoUrl?: string;
  compact?: boolean;
}) {
  const parts = storeName.trim().split(/\s+/);
  const first = parts[0] ?? storeName;
  const rest = parts.slice(1).join(" ");

  return (
    <Link
      href="/"
      aria-label={storeName}
      className="group/brand relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap py-1 sm:gap-2.5"
    >
      {/* Sculpted 2080 Moroccan Horseshoe Arch Monogram Bezel */}
      <span
        aria-hidden="true"
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-ink/16 bg-ink text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_10px_22px_-10px_rgba(15,33,64,0.5)] transition-all duration-400 ease-[var(--ease-soft)] group-hover/brand:border-clay group-hover/brand:bg-clay group-hover/brand:shadow-[0_12px_26px_-8px_rgba(28,55,102,0.58)] ${
          compact ? "size-7.5 sm:size-8 md:size-9" : "size-8 sm:size-8.5 md:size-10"
        }`}
      >
        <svg viewBox="0 0 32 32" className="size-4.5 sm:size-5 md:size-5.5" fill="none">
          <path
            d="M8.5 24.5V15.2C8.5 10.7 11.85 7.2 16 7.2C20.15 7.2 23.5 10.7 23.5 15.2V24.5"
            stroke="currentColor"
            strokeOpacity="0.88"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M11.6 24.5V15.6C11.6 12.95 13.55 10.8 16 10.8C18.45 10.8 20.4 12.95 20.4 15.6V24.5"
            stroke="#B8925A"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <circle cx="16" cy="16.4" r="1.45" fill="#B8925A" />
        </svg>
      </span>

      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className={`w-auto transition-all duration-300 ease-[var(--ease-soft)] group-hover/brand:scale-[1.03] ${
            compact ? "h-6.5 sm:h-7 md:h-8" : "h-7 sm:h-7.5 md:h-9.5"
          }`}
        />
      ) : (
        <span dir="ltr" className="relative flex flex-col justify-center">
          <span
            className={`relative inline-flex items-baseline gap-1 font-display font-semibold leading-none tracking-[-0.02em] text-ink transition-all duration-300 sm:gap-1.5 ${
              compact ? "text-[19.5px] sm:text-[21px] md:text-[26px]" : "text-[20.5px] sm:text-[22px] md:text-[29px]"
            }`}
            style={{ fontFamily: "var(--font-serif), serif" }}
          >
            <span className="transition-colors duration-300 group-hover/brand:text-ink">
              {first}
            </span>
            {rest && (
              <span className="font-normal italic text-clay transition-all duration-300 group-hover/brand:text-brass">
                {rest}
              </span>
            )}
          </span>
          <span
            className={`hidden font-mono text-[8.5px] font-semibold tracking-[0.24em] text-stone uppercase transition-all duration-300 md:block ${
              compact ? "max-h-0 opacity-0" : "mt-0.5 max-h-4 opacity-85"
            }`}
          >
            ATELIER · MAROC
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 inset-x-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-clay via-brass to-transparent transition-transform duration-400 ease-[var(--ease-soft)] group-hover/brand:scale-x-100"
          />
        </span>
      )}
    </Link>
  );
}
