"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Box, ChevronDown } from "lucide-react";
import { formatEditorialIndex } from "@/lib/ui-variants";
import type { Lang } from "@/lib/i18n";

export type NavCategory = { slug: string; name: string; nameAr: string | null };

export function CategoriesMenu({
  label,
  viewAllLabel,
  studioLabel,
  categories,
  lang,
}: {
  label: string;
  viewAllLabel: string;
  studioLabel: string;
  categories: NavCategory[];
  lang: Lang;
}) {
  const [open, setOpen] = useState(false);
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  return (
    <div
      className="group/catmenu relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[13px] font-medium text-ink-soft transition-colors duration-300 hover:text-ink group-hover/catmenu:text-ink"
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full bg-linen/85 transition-all duration-300 ease-[var(--ease-soft)] ${
            open
              ? "scale-100 opacity-100"
              : "scale-95 opacity-0 group-hover/catmenu:scale-100 group-hover/catmenu:opacity-100"
          }`}
        />
        <span className="relative z-10">{label}</span>
        <ChevronDown
          className={`relative z-10 size-3.5 text-stone transition-transform duration-300 ease-[var(--ease-soft)] ${
            open ? "rotate-180 text-clay" : "group-hover/catmenu:rotate-180 group-hover/catmenu:text-clay"
          }`}
        />
      </button>

      {/* 2080 Spatial Atelier Mega-Showcase */}
      <div
        className={`absolute start-1/2 top-full z-50 w-[700px] -translate-x-1/2 pt-3.5 transition-all duration-300 ease-[var(--ease-soft)] xl:w-[740px] rtl:translate-x-1/2 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-2.5 opacity-0 group-focus-within/catmenu:visible group-focus-within/catmenu:translate-y-0 group-focus-within/catmenu:opacity-100"
        }`}
      >
        <div className="overflow-hidden rounded-[28px] border border-ink/14 bg-paper/96 p-2.5 shadow-[0_32px_72px_-20px_rgba(15,33,64,0.32),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl">
          <div className="grid grid-cols-[1.8fr_1fr] gap-2.5">
            {/* Numbered tactile room tiles */}
            <div className="grid grid-cols-2 gap-1.5">
              {categories.map((c, idx) => (
                <Link
                  key={c.slug}
                  href={`/boutique?cat=${c.slug}`}
                  onClick={() => setOpen(false)}
                  className="group/item flex items-center justify-between gap-2 rounded-2xl border border-ink/8 bg-cream/55 px-3.5 py-3 transition-all duration-250 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-cream hover:shadow-[0_12px_24px_-12px_rgba(15,33,64,0.45)]"
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <span className="font-mono text-[10px] font-semibold tabular-nums text-stone transition-colors duration-250 group-hover/item:text-brass">
                      {formatEditorialIndex(idx)}
                    </span>
                    <span className="text-[13px] font-medium leading-tight">{catName(c)}</span>
                  </span>
                  <Arrow className="size-3.5 shrink-0 -translate-x-1 opacity-0 transition-all duration-250 ease-[var(--ease-soft)] group-hover/item:translate-x-0 group-hover/item:text-brass group-hover/item:opacity-100 rtl:translate-x-1" />
                </Link>
              ))}
            </div>

            {/* Obsidian & Brass 360° Atelier Portal Card */}
            <Link
              href="/boutique"
              onClick={() => setOpen(false)}
              className="group/portal relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-brass/30 bg-ink p-4 text-cream transition-all duration-350 hover:border-brass/75"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 120 140"
                fill="none"
                className="pointer-events-none absolute -end-4 -bottom-6 size-36 text-brass/18 transition-transform duration-700 group-hover/portal:scale-110"
              >
                <path
                  d="M16 136V66C16 38.4 35.7 16 60 16C84.3 16 104 38.4 104 66V136"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M30 136V68C30 48.1 43.4 32 60 32C76.6 32 90 48.1 90 68V136"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>

              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/35 bg-cream/8 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-brass">
                  <Box className="size-3" />
                  360°
                </span>
                <span className="grid size-7 place-items-center rounded-full border border-cream/20 bg-cream/8 text-cream transition-all duration-300 group-hover/portal:border-clay group-hover/portal:bg-clay">
                  <Arrow className="size-3.5" />
                </span>
              </div>

              <div className="relative z-10 mt-6">
                <p className="font-display text-xl font-medium leading-tight text-cream">
                  {studioLabel}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.1em] text-brass">
                  <span>{viewAllLabel}</span>
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
