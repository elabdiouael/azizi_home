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
      {/* Kinetic language toggle */}
      <button
        type="button"
        onClick={onToggleLang}
        disabled={pendingLang}
        aria-label="Langue"
        className="group/lang relative inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-[2px] border border-ink/12 bg-paper/70 px-3 text-xs font-semibold text-ink transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-ink hover:text-cream active:translate-y-0 active:scale-95 disabled:opacity-50"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-y-full bg-ink transition-transform duration-300 ease-[var(--ease-soft)] group-hover/lang:translate-y-0"
        />
        <Languages className="relative z-10 size-3.5 transition-transform duration-300 group-hover/lang:rotate-12" />
        <span className="relative z-10">{dict.language}</span>
      </button>

      {/* Search trigger */}
      <AtelierIconButton
        ariaLabel={dict.search}
        onClick={onToggleSearch}
        active={searchOpen}
        ariaPressed={searchOpen}
        tone="light"
      >
        <Search className="size-[17px]" strokeWidth={1.85} />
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

      {/* Primary Desktop Bag Trigger — sculpted architectural curtain CTA */}
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={dict.cart}
        className="group/bag relative hidden h-10 shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-[2px] border border-ink bg-ink px-4 text-xs font-semibold tracking-[0.08em] text-cream transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-clay hover:text-white hover:shadow-[0_12px_26px_-12px_rgb(158_83_46/0.55)] active:translate-y-0 active:scale-95 lg:inline-flex"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-y-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/bag:translate-y-0"
        />
        <ShoppingBag className="relative z-10 size-4 transition-transform duration-300 group-hover/bag:-rotate-6" strokeWidth={1.9} />
        <span className="relative z-10">{dict.cart}</span>
        <span
          key={cartBump}
          className="animate-badge-bump relative z-10 grid min-w-5 place-items-center bg-cream/15 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums leading-none text-cream transition-colors duration-300 group-hover/bag:bg-ink/25"
        >
          {hydrated ? cartCount : 0}
        </span>
      </button>
    </div>
  );
}
