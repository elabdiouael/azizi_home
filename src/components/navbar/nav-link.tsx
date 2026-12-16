"use client";

import Link from "next/link";

export function NavLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group/navlink relative inline-flex h-10 shrink-0 items-center whitespace-nowrap px-3.5 text-[13.5px] font-medium transition-colors duration-300 ${
        active ? "text-ink" : "text-ink-soft hover:text-ink"
      }`}
    >
      {/* Subtle architectural hover surface tint */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-1 inset-y-1.5 rounded-[2px] bg-ink/[0.045] transition-all duration-300 ease-[var(--ease-soft)] ${
          active ? "opacity-100 scale-100" : "opacity-0 scale-95 group-hover/navlink:opacity-100 group-hover/navlink:scale-100"
        }`}
      />

      {/* Kinetic vertical text roll on hover */}
      <span className="relative z-10 inline-flex overflow-hidden leading-tight">
        <span className="inline-block transition-transform duration-300 ease-[var(--ease-soft)] group-hover/navlink:-translate-y-[125%]">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 inline-block translate-y-[125%] font-semibold text-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/navlink:translate-y-0"
        >
          {label}
        </span>
      </span>

      {/* Razor-sharp bottom hairline indicator */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-3.5 bottom-0.5 h-[1.5px] origin-left bg-clay transition-transform duration-300 ease-[var(--ease-soft)] rtl:origin-right ${
          active ? "scale-x-100" : "scale-x-0 group-hover/navlink:scale-x-100"
        }`}
      />
    </Link>
  );
}
