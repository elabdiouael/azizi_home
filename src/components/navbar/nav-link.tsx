"use client";

import Link from "next/link";

/** A nav label that rolls to a gold copy of itself on hover; reports itself to the gliding lens. */
export function NavLink({
  href,
  label,
  active,
  onHover,
}: {
  href: string;
  label: string;
  active: boolean;
  onHover: (el: HTMLElement) => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onMouseEnter={(e) => onHover(e.currentTarget)}
      onFocus={(e) => onHover(e.currentTarget)}
      className={`nav-item group/navlink relative z-10 inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors duration-300 focus-visible:outline-gold-light xl:px-5 ${
        active ? "text-gold-light" : "text-cream/72 hover:text-cream"
      }`}
    >
      <span className="relative inline-flex overflow-hidden leading-tight">
        <span className="inline-block transition-transform duration-400 ease-[var(--ease-soft)] group-hover/navlink:-translate-y-[120%]">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 inline-block translate-y-[120%] text-gold-light transition-transform duration-400 ease-[var(--ease-soft)] group-hover/navlink:translate-y-0"
        >
          {label}
        </span>
      </span>
    </Link>
  );
}
