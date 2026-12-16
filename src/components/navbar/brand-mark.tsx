"use client";

import Link from "next/link";

export function BrandMark({
  storeName,
  logoUrl,
}: {
  storeName: string;
  logoUrl?: string;
}) {
  const parts = storeName.trim().split(/\s+/);
  const first = parts[0] ?? storeName;
  const rest = parts.slice(1).join(" ");

  return (
    <Link
      href="/"
      aria-label={storeName}
      className="group/brand relative inline-flex shrink-0 items-center whitespace-nowrap py-1"
    >
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={storeName}
          className="h-8 w-auto transition-transform duration-300 ease-[var(--ease-soft)] group-hover/brand:scale-[1.03] md:h-10"
        />
      ) : (
        <span
          dir="ltr"
          className="relative inline-flex items-baseline gap-1.5 font-display text-[24px] font-semibold leading-none tracking-[-0.02em] text-ink transition-colors duration-300 md:text-[31px]"
          style={{ fontFamily: "var(--font-serif), serif" }}
        >
          <span className="transition-colors duration-300 group-hover/brand:text-ink">
            {first}
          </span>
          {rest && (
            <span className="font-normal italic text-clay transition-all duration-300 group-hover/brand:text-ink">
              {rest}
            </span>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 inset-x-0 h-px origin-left scale-x-0 bg-clay transition-transform duration-400 ease-[var(--ease-soft)] group-hover/brand:scale-x-100"
          />
        </span>
      )}
    </Link>
  );
}
