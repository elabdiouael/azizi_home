"use client";

import Link from "next/link";
import { Search, X } from "lucide-react";
import { AtelierButton } from "@/components/ui/button";
import { AtelierIconButton } from "@/components/ui/icon-button";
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
      className={`border-t border-ink/10 bg-paper/98 shadow-[0_24px_50px_-24px_rgb(20_18_16/0.18)] backdrop-blur-xl ${
        exiting ? "animate-fade-out" : "animate-fade-in"
      }`}
    >
      <div className="container-x py-5">
        <form action="/boutique" className="flex items-center gap-3 border-b border-ink/20 pb-3 focus-within:border-clay">
          <Search className="size-5 shrink-0 text-clay" strokeWidth={1.75} />
          <input
            name="q"
            autoFocus
            placeholder={dict.searchPlaceholder}
            aria-label={dict.search}
            className="w-full bg-transparent py-1.5 font-display text-xl text-ink outline-none placeholder:font-sans placeholder:text-base placeholder:text-stone md:text-2xl"
          />
          <AtelierButton type="submit" variant="primary" size="sm" className="hidden sm:inline-flex">
            {dict.search}
          </AtelierButton>
          <AtelierIconButton ariaLabel={dict.close} onClick={onClose} tone="light">
            <X className="size-4" />
          </AtelierIconButton>
        </form>

        {categories.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="me-1 text-[11px] font-semibold tracking-[0.12em] text-stone">
              {dict.categories}
            </span>
            {categories.slice(0, 6).map((c) => (
              <Link
                key={c.slug}
                href={`/boutique?cat=${c.slug}`}
                onClick={onClose}
                className="border border-ink/12 bg-cream/60 px-3 py-1 text-xs font-medium text-ink transition-all duration-250 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-cream"
              >
                {catName(c)}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
