"use client";

import Link from "next/link";
import { m } from "framer-motion";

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
      className={`group/navlink relative inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-medium transition-colors duration-300 ${
        active ? "text-cream" : "text-ink-soft hover:text-ink"
      }`}
    >
      {/* Shared spring-animated 2080 obsidian active capsule */}
      {active ? (
        <m.span
          layoutId="azizi-nav-active-pill"
          transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.6 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full border border-ink bg-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_22px_-10px_rgba(23,27,61,0.55)]"
        />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-95 rounded-full bg-linen/80 opacity-0 transition-all duration-300 ease-[var(--ease-soft)] group-hover/navlink:scale-100 group-hover/navlink:opacity-100"
        />
      )}

      {/* Active champagne-brass optical pip */}
      {active && (
        <span
          aria-hidden="true"
          className="relative z-10 size-1.5 rounded-full bg-brass shadow-[0_0_8px_rgba(184,146,90,0.8)]"
        />
      )}

      {/* Kinetic vertical text roll on hover/touch */}
      <span className="relative z-10 inline-flex overflow-hidden leading-tight">
        <span className="inline-block transition-transform duration-300 ease-[var(--ease-soft)] group-hover/navlink:-translate-y-[125%]">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={`absolute inset-0 inline-block translate-y-[125%] font-semibold transition-transform duration-300 ease-[var(--ease-soft)] group-hover/navlink:translate-y-0 ${
            active ? "text-brass" : "text-clay"
          }`}
        >
          {label}
        </span>
      </span>
    </Link>
  );
}
