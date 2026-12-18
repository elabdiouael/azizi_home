"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Box, ChevronDown } from "lucide-react";
import { KhatamGlyph } from "@/components/landing/zellige";
import type { Lang } from "@/lib/i18n";

export type NavCategory = { slug: string; name: string; nameAr: string | null };

export function CategoriesMenu({
  label,
  viewAllLabel,
  studioLabel,
  categories,
  lang,
  onHover,
}: {
  label: string;
  viewAllLabel: string;
  studioLabel: string;
  categories: NavCategory[];
  lang: Lang;
  onHover?: (el: HTMLElement) => void;
}) {
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  const show = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 140);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={(e) => onHover?.(e.currentTarget)}
        onFocus={(e) => onHover?.(e.currentTarget)}
        className={`nav-item relative z-10 inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors duration-300 focus-visible:outline-gold-light xl:px-5 ${
          open ? "text-gold-light" : "text-cream/72 hover:text-cream"
        }`}
      >
        {label}
        <ChevronDown className={`size-4 transition-transform duration-400 ease-[var(--ease-soft)] ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        className={`absolute start-1/2 top-full z-50 w-[min(860px,92vw)] -translate-x-1/2 pt-5 transition-[opacity,transform,visibility] duration-400 ease-[var(--ease-soft)] rtl:translate-x-1/2 ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="mega-panel relative overflow-hidden rounded-[28px] p-3 text-cream">
          <div aria-hidden="true" className="hero-rosette pointer-events-none absolute -z-0 opacity-70" />
          <div className="relative grid grid-cols-[1.7fr_1fr] gap-3">
            <ul className="grid grid-cols-2 gap-1 p-2">
              {categories.map((c, i) => (
                <li key={c.slug} style={{ transitionDelay: open ? `${60 + i * 35}ms` : "0ms" }} className={`transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] ${open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
                  <Link
                    href={`/boutique?cat=${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="group/item flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-colors duration-300 hover:bg-cream/[0.07] focus-visible:outline-gold-light"
                  >
                    <KhatamGlyph className="size-3 shrink-0 text-gold/70 transition-transform duration-500 ease-[var(--ease-soft)] group-hover/item:rotate-45 group-hover/item:text-gold-light" />
                    <span className="text-[15px] font-semibold text-cream/85 transition-colors group-hover/item:text-cream">{catName(c)}</span>
                    <Arrow className="ms-auto size-4 -translate-x-1 text-gold-light opacity-0 transition-all duration-300 group-hover/item:translate-x-0 group-hover/item:opacity-100 rtl:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>

            <Link
              href="/boutique"
              onClick={() => setOpen(false)}
              className="group/portal relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-br from-gold-light via-gold to-gold-deep p-5 text-navy-deep focus-visible:outline-gold-light"
            >
              <KhatamGlyph className="pointer-events-none absolute -bottom-10 -end-10 size-44 text-navy-deep/10 transition-transform duration-1000 ease-[var(--ease-soft)] group-hover/portal:rotate-45" />
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-navy-deep px-3 py-1 text-[11px] font-bold text-gold-light">
                <Box className="size-3.5" /> 360°
              </span>
              <span className="relative">
                <span className="block font-display text-[26px] font-bold leading-[1.05]">{studioLabel}</span>
                <span className="mt-3 inline-flex items-center gap-2 text-[13px] font-bold">
                  {viewAllLabel}
                  <Arrow className="size-4 transition-transform duration-300 group-hover/portal:translate-x-1 rtl:group-hover/portal:-translate-x-1" />
                </span>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
