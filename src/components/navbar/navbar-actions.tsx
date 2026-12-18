"use client";

import { Heart, Languages, Search, ShoppingBag } from "lucide-react";
import { AtelierIconButton } from "@/components/ui/icon-button";
import type { Dict } from "@/lib/i18n";

export function NavbarActions({
  dict,
  pendingLang,
  onToggleLang,
  searchOpen,
  onToggleSearch,
  wishlistCount,
  cartCount,
  cartBump,
  hydrated,
  onOpenCart,
}: {
  dict: Dict;
  pendingLang: boolean;
  onToggleLang: () => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  wishlistCount: number;
  cartCount: number;
  cartBump: number;
  hydrated: boolean;
  onOpenCart: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {/* Kinetic sculpted language toggle */}
      <button
        type="button"
        onClick={onToggleLang}
        disabled={pendingLang}
        aria-label="Langue"
        className="group/lang relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border border-ink/14 bg-paper/92 px-2.5 text-[11px] font-semibold text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_18px_-12px_rgba(15,33,64,0.2)] transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-ink hover:text-cream active:translate-y-0 active:scale-95 disabled:opacity-50 sm:px-3.5 sm:text-xs md:h-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-y-full rounded-full bg-ink transition-transform duration-300 ease-[var(--ease-soft)] group-hover/lang:translate-y-0"
        />
        <Languages className="relative z-10 size-3.5 text-clay transition-all duration-300 group-hover/lang:rotate-12 group-hover/lang:text-brass" />
        <span className="relative z-10">{dict.language}</span>
      </button>

      {/* Search trigger */}
      <AtelierIconButton
        ariaLabel={dict.search}
        onClick={onToggleSearch}
        active={searchOpen}
        ariaPressed={searchOpen}
        tone="light"
        className="size-9 md:size-10"
      >
        <Search className="size-[16px] md:size-[17px]" strokeWidth={1.85} />
      </AtelierIconButton>

      {/* Desktop Wishlist trigger */}
      <AtelierIconButton
        href="/favoris"
        ariaLabel={dict.wishlist}
        tone="light"
        badge={hydrated ? wishlistCount : 0}
        className="hidden lg:grid"
      >
        <Heart className="size-[17px]" strokeWidth={1.85} />
      </AtelierIconButton>

      {/* Primary Desktop Bag Trigger — sculpted 2080 obsidian & brass capsule (Mobile uses Bottom Spatial Dock) */}
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={dict.cart}
        className="group/bag relative hidden h-10 shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-full border border-ink/90 bg-ink bg-gradient-to-b from-[#1C3766] to-[#0F2140] ps-4 pe-1.5 text-xs font-semibold tracking-[0.06em] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_26px_-12px_rgba(15,33,64,0.55)] transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-clay hover:text-white hover:shadow-[0_16px_30px_-10px_rgba(28,55,102,0.58)] active:translate-y-0 active:scale-95 lg:inline-flex"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/bag:translate-y-0"
        />
        <ShoppingBag
          className="relative z-10 size-4 text-brass transition-all duration-300 group-hover/bag:-rotate-6 group-hover/bag:text-white"
          strokeWidth={1.9}
        />
        <span className="relative z-10">{dict.cart}</span>
        <span
          key={cartBump}
          className="animate-badge-bump relative z-10 grid size-7 place-items-center rounded-full bg-cream/14 font-mono text-[11px] font-bold tabular-nums leading-none text-brass ring-1 ring-brass/35 transition-all duration-300 group-hover/bag:bg-white group-hover/bag:text-clay group-hover/bag:ring-white"
        >
          {hydrated ? cartCount : 0}
        </span>
      </button>
    </div>
  );
}
