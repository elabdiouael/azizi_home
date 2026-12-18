"use client";

import Link from "next/link";
import { ArrowUpRight, Search, Sparkles, Truck, X } from "lucide-react";
import { AtelierButton } from "@/components/ui/button";
import { AtelierIconButton } from "@/components/ui/icon-button";
import { formatEditorialIndex } from "@/lib/ui-variants";
import type { Dict, Lang } from "@/lib/i18n";
import type { NavCategory } from "./categories-menu";

export function SearchOverlay({
  dict,
  lang,
  categories,
  exiting,
  onClose,
}: {
  dict: Dict;
  lang: Lang;
  categories: NavCategory[];
  exiting: boolean;
  onClose: () => void;
}) {
  const catName = (c: NavCategory) => (lang === "ar" && c.nameAr ? c.nameAr : c.name);

  return (
    <div
      className={`mx-auto mt-2.5 w-full max-w-[960px] px-1 ${
        exiting ? "animate-scale-out" : "animate-scale-in"
      }`}
    >
      <div className="overflow-hidden rounded-[28px] border border-ink/14 bg-paper/96 p-4 shadow-[0_34px_80px_-20px_rgba(15,33,64,0.34),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl sm:p-6">
        <form
          action="/boutique"
          className="flex items-center gap-3 rounded-2xl border border-ink/14 bg-cream/65 px-4 py-2.5 transition-colors duration-300 focus-within:border-clay focus-within:bg-white"
        >
          <Search className="size-5 shrink-0 text-clay" strokeWidth={1.85} />
          <input
            name="q"
            autoFocus
            placeholder={dict.searchPlaceholder}
            aria-label={dict.search}
            className="w-full bg-transparent py-1.5 font-display text-xl text-ink outline-none placeholder:font-sans placeholder:text-sm placeholder:text-stone md:text-2xl md:placeholder:text-base"
          />
          <kbd className="hidden rounded-md border border-ink/12 bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-stone sm:inline-block">
            ESC
          </kbd>
          <AtelierButton type="submit" variant="primary" size="sm" className="hidden sm:inline-flex">
            {dict.search}
          </AtelierButton>
          <AtelierIconButton ariaLabel={dict.close} onClick={onClose} tone="light" className="size-9">
            <X className="size-4" />
          </AtelierIconButton>
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="me-1 text-[10.5px] font-semibold tracking-[0.14em] text-stone uppercase">
                {dict.categories}
              </span>
              {categories.slice(0, 6).map((c, idx) => (
                <Link
                  key={c.slug}
                  href={`/boutique?cat=${c.slug}`}
                  onClick={onClose}
                  className="group/schip inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-paper px-3 py-1.5 text-xs font-medium text-ink transition-all duration-250 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-cream"
                >
                  <span className="font-mono text-[10px] text-stone transition-colors group-hover/schip:text-brass">
                    {formatEditorialIndex(idx)}
                  </span>
                  <span>{catName(c)}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/boutique?promo=1"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-full border border-clay/30 bg-clay/10 px-3 py-1.5 text-xs font-semibold text-clay transition-all duration-250 hover:border-clay hover:bg-clay hover:text-white"
            >
              <Sparkles className="size-3.5" />
              <span>{dict.sale}</span>
            </Link>
            <Link
              href="/suivi"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-full border border-ink/12 bg-cream/70 px-3 py-1.5 text-xs font-medium text-ink-soft transition-all duration-250 hover:border-ink hover:bg-ink hover:text-cream"
            >
              <Truck className="size-3.5" />
              <span>{dict.track}</span>
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
