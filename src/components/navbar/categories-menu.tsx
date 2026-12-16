"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { formatEditorialIndex } from "@/lib/ui-variants";
import type { Lang } from "@/lib/i18n";

export type NavCategory = { slug: string; name: string; nameAr: string | null };

export function CategoriesMenu({
  label,
  viewAllLabel,
  categories,
  lang,
}: {
  label: string;
  viewAllLabel: string;
  categories: NavCategory[];
  lang: Lang;
}) {
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  return (
    <div className="group/catmenu relative">
      <button
        type="button"
        aria-haspopup="true"
        className="relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-3.5 text-[13.5px] font-medium text-ink-soft transition-colors duration-300 hover:text-ink group-hover/catmenu:text-ink"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 inset-y-1.5 rounded-[2px] bg-ink/[0.045] opacity-0 transition-opacity duration-300 group-hover/catmenu:opacity-100 group-focus-within/catmenu:opacity-100"
        />
        <span className="relative z-10">{label}</span>
        <ChevronDown className="relative z-10 size-3.5 text-stone transition-transform duration-300 ease-[var(--ease-soft)] group-hover/catmenu:rotate-180 group-hover/catmenu:text-clay group-focus-within/catmenu:rotate-180" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-3.5 bottom-0.5 h-[1.5px] origin-left scale-x-0 bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/catmenu:scale-x-100 group-focus-within/catmenu:scale-x-100 rtl:origin-right"
        />
      </button>

      {/* Architectural 2-column Atelier dropdown */}
      <div className="invisible absolute start-0 top-full z-50 w-[500px] translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-[var(--ease-soft)] group-focus-within/catmenu:visible group-focus-within/catmenu:translate-y-0 group-focus-within/catmenu:opacity-100 group-hover/catmenu:visible group-hover/catmenu:translate-y-0 group-hover/catmenu:opacity-100">
        <div className="overflow-hidden border border-ink/14 bg-paper shadow-[0_24px_60px_-20px_rgb(20_18_16/0.25)]">
          <div className="grid grid-cols-2 gap-px bg-ink/10">
            {categories.map((c, idx) => (
              <Link
                key={c.slug}
                href={`/boutique?cat=${c.slug}`}
                className="group/item flex items-center justify-between gap-3 bg-paper px-4 py-3.5 transition-colors duration-250 ease-[var(--ease-soft)] hover:bg-ink hover:text-cream"
              >
                <span className="flex min-w-0 items-baseline gap-2.5">
                  <span className="font-mono text-[10.5px] tabular-nums text-stone transition-colors duration-250 group-hover/item:text-brass">
                    {formatEditorialIndex(idx)}
                  </span>
                  <span className="truncate text-[13.5px] font-medium">{catName(c)}</span>
                </span>
                <Arrow className="size-3.5 shrink-0 -translate-x-1 opacity-0 transition-all duration-250 ease-[var(--ease-soft)] group-hover/item:translate-x-0 group-hover/item:opacity-100 group-hover/item:text-brass rtl:translate-x-1" />
              </Link>
            ))}
          </div>

          <Link
            href="/boutique"
            className="group/all flex items-center justify-between border-t border-ink/10 bg-cream/70 px-4 py-3 text-xs font-semibold tracking-[0.1em] text-ink transition-colors duration-250 hover:bg-clay hover:text-white"
          >
            <span>{viewAllLabel}</span>
            <Arrow className="size-3.5 transition-transform duration-250 group-hover/all:translate-x-1 rtl:group-hover/all:-translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
