"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={label}
      className="group/top relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-brass/40 bg-cream/[0.05] text-brass shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-350 ease-[var(--ease-soft)] hover:-translate-y-1 hover:border-clay hover:text-white active:scale-95 md:size-12"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-350 ease-[var(--ease-soft)] group-hover/top:translate-y-0"
      />
      <ArrowUp className="relative z-10 size-4.5 transition-transform duration-350 group-hover/top:-translate-y-0.5" />
    </button>
  );
}
