"use client";

import Link from "next/link";
import { Heart, Search, ShoppingBag } from "lucide-react";
import type { Dict, Lang } from "@/lib/i18n";

/** Round glass button for the navy bar. */
export function NavIconButton({
  label,
  onClick,
  href,
  pressed,
  badge,
  className = "",
  children,
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  pressed?: boolean;
  badge?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = `nav-icon-btn group/nib relative grid size-10 shrink-0 place-items-center rounded-full border text-cream/80 transition-[color,border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:text-gold-light focus-visible:outline-gold-light active:translate-y-0 active:scale-95 ${
    pressed ? "border-gold/70 bg-gold/15 text-gold-light" : "border-cream/14 bg-cream/[0.05]"
  } ${className}`;
  const inner = (
    <>
      {children}
      {badge ? (
        <span className="absolute -end-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold leading-[18px] text-navy-deep ring-2 ring-navy-deep">
          {badge}
        </span>
      ) : null}
    </>
  );
  return href ? (
    <Link href={href} aria-label={label} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={pressed} className={cls}>
      {inner}
    </button>
  );
}

/** FR | ع switch: a gold knob slides to the current language. */
export function LangSwitch({
  lang,
  pending,
  onToggle,
  className = "",
}: {
  lang: Lang;
  pending: boolean;
  onToggle: () => void;
  className?: string;
}) {
  const ar = lang === "ar";
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={pending}
      aria-label="Langue"
      title={ar ? "Français" : "العربية"}
      dir="ltr"
      className={`relative inline-grid h-10 shrink-0 cursor-pointer grid-cols-2 items-center rounded-full border border-cream/14 bg-cream/[0.05] p-1 text-[13px] font-bold transition-[border-color,opacity] duration-300 hover:border-gold/60 focus-visible:outline-gold-light disabled:opacity-60 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 start-1 w-[calc(50%-4px)] rounded-full bg-gradient-to-b from-gold-light to-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_4px_12px_-4px_rgba(212,175,90,0.7)] transition-transform duration-500 ease-[var(--ease-soft)] ${
          ar ? "translate-x-full" : "translate-x-0"
        } ${pending ? "animate-pulse" : ""}`}
      />
      <span className={`relative z-10 grid h-full w-9 place-items-center transition-colors duration-300 ${ar ? "text-cream/60" : "text-navy-deep"}`}>
        FR
      </span>
      <span
        className={`relative z-10 grid h-full w-9 place-items-center font-[family-name:var(--font-ar)] text-[15px] transition-colors duration-300 ${
          ar ? "text-navy-deep" : "text-cream/60"
        }`}
      >
        ع
      </span>
    </button>
  );
}

export function NavbarActions({
  dict,
  lang,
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
  lang: Lang;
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
    <div className="flex shrink-0 items-center gap-2">
      <LangSwitch lang={lang} pending={pendingLang} onToggle={onToggleLang} className="max-sm:hidden" />

      <NavIconButton label={dict.search} onClick={onToggleSearch} pressed={searchOpen}>
        <Search className="size-[17px]" strokeWidth={1.9} />
      </NavIconButton>

      <NavIconButton label={dict.wishlist} href="/favoris" badge={hydrated ? wishlistCount : 0} className="max-lg:hidden">
        <Heart className="size-[17px]" strokeWidth={1.9} />
      </NavIconButton>

      {/* gold bag: the one bright object in the bar */}
      <button
        type="button"
        onClick={onOpenCart}
        aria-label={dict.cart}
        className="group/bag relative hidden h-11 shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-gold-light via-gold to-gold-deep ps-4 pe-1.5 text-[14px] font-bold text-navy-deep shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_10px_24px_-10px_rgba(212,175,90,0.85)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_14px_30px_-8px_rgba(212,175,90,0.95)] focus-visible:outline-gold-light active:translate-y-0 active:scale-95 lg:inline-flex"
      >
        <span aria-hidden="true" className="bag-shine pointer-events-none absolute inset-y-0 -start-1/2 w-1/3 skew-x-[-20deg] bg-white/45" />
        <ShoppingBag className="relative size-[17px] transition-transform duration-300 group-hover/bag:-rotate-8" strokeWidth={2} />
        <span className="relative">{dict.cart}</span>
        <span
          key={cartBump}
          className="animate-badge-bump relative grid size-8 place-items-center rounded-full bg-navy-deep text-[12px] font-bold tabular-nums text-gold-light"
        >
          {hydrated ? cartCount : 0}
        </span>
      </button>
    </div>
  );
}
