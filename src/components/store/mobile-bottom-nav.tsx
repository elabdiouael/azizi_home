"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { m } from "framer-motion";
import { Box, Heart, Home, ShoppingBag, Store } from "lucide-react";
import { useStore } from "./store-provider";
import type { CardProduct } from "@/lib/card";

export function MobileBottomNav({ spotlight }: { spotlight: CardProduct | null }) {
  const pathname = usePathname();
  const { dict, count, cartBump, setCartOpen, wishlist, hydrated, openPreview } = useStore();

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/boutique");
  const isWish = pathname.startsWith("/favoris");

  return (
    <nav
      aria-label={dict.menu}
      className="mobile-tab-bar fixed inset-x-3 bottom-[max(0.55rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[430px] rounded-full border border-ink/15 bg-paper/90 shadow-[0_24px_54px_-12px_rgba(23,27,61,0.38),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-2xl lg:hidden"
    >
      {/* Top brushed-brass specular filament */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brass/55 to-transparent"
      />

      <div className="grid h-[60px] grid-cols-5 items-center px-1.5">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`group/mtab relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isHome ? "text-ink" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isHome && (
            <m.span
              layoutId="mobile-dock-active-pill"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1.5 inset-y-1 rounded-full border border-brass/35 bg-linen/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            />
          )}
          <Home
            className={`relative z-10 size-[18px] transition-transform duration-250 group-hover/mtab:-translate-y-0.5 ${
              isHome ? "text-clay" : ""
            }`}
            strokeWidth={isHome ? 2.2 : 1.75}
          />
          <span className="relative z-10 text-[10px] font-semibold leading-none">{dict.home}</span>
        </Link>

        <Link
          href="/boutique"
          aria-current={isShop ? "page" : undefined}
          className={`group/mtab relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isShop ? "text-ink" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isShop && (
            <m.span
              layoutId="mobile-dock-active-pill"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1.5 inset-y-1 rounded-full border border-brass/35 bg-linen/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            />
          )}
          <Store
            className={`relative z-10 size-[18px] transition-transform duration-250 group-hover/mtab:-translate-y-0.5 ${
              isShop ? "text-clay" : ""
            }`}
            strokeWidth={isShop ? 2.2 : 1.75}
          />
          <span className="relative z-10 text-[10px] font-semibold leading-none">{dict.shop}</span>
        </Link>

        {/* Centerpiece 2080 3D Studio Obsidian & Brass Orb */}
        {spotlight ? (
          <button
            type="button"
            onClick={() => openPreview(spotlight, "3d")}
            aria-label={dict.studio3d}
            className="group/m3d flex min-h-[48px] cursor-pointer flex-col items-center justify-center transition active:scale-90"
          >
            <span className="relative grid size-12 -translate-y-1 place-items-center rounded-full border border-brass/55 bg-gradient-to-b from-[#262C66] to-[#171B3D] text-cream shadow-[0_14px_26px_-8px_rgba(23,27,61,0.62),inset_0_1px_0_rgba(255,255,255,0.2)] ring-2 ring-paper transition-all duration-300 group-hover/m3d:-translate-y-1.5 group-hover/m3d:border-clay group-hover/m3d:from-clay group-hover/m3d:to-clay-dark">
              <Box
                className="size-[18px] text-brass transition-all duration-300 group-hover/m3d:scale-110 group-hover/m3d:text-white"
                strokeWidth={2}
              />
            </span>
          </button>
        ) : (
          <Link
            href="/boutique"
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full text-ink-soft transition active:scale-95"
          >
            <Box className="size-[18px]" />
            <span className="text-[10px] font-semibold leading-none">3D</span>
          </Link>
        )}

        <Link
          href="/favoris"
          aria-current={isWish ? "page" : undefined}
          className={`group/mtab relative flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isWish ? "text-ink" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isWish && (
            <m.span
              layoutId="mobile-dock-active-pill"
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1.5 inset-y-1 rounded-full border border-brass/35 bg-linen/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            />
          )}
          <span className="relative z-10">
            <Heart
              className={`size-[18px] transition-transform duration-250 group-hover/mtab:-translate-y-0.5 ${
                isWish ? "fill-clay/25 text-clay" : ""
              }`}
              strokeWidth={isWish ? 2.2 : 1.75}
            />
            {hydrated && wishlist.length > 0 && (
              <span className="absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-clay px-1 font-mono text-[9px] font-bold leading-4 text-white ring-1 ring-paper">
                {wishlist.length}
              </span>
            )}
          </span>
          <span className="relative z-10 text-[10px] font-semibold leading-none">{dict.wishlist}</span>
        </Link>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={dict.cart}
          className="group/mtab relative flex min-h-[46px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-ink-soft transition-colors hover:text-clay active:scale-95"
        >
          <span className="relative z-10">
            <ShoppingBag
              className="size-[18px] transition-transform duration-250 group-hover/mtab:-translate-y-0.5"
              strokeWidth={1.85}
            />
            {hydrated && count > 0 && (
              <span
                key={cartBump}
                className="animate-badge-bump absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-ink px-1 font-mono text-[9px] font-bold leading-4 text-brass ring-1 ring-paper"
              >
                {count}
              </span>
            )}
          </span>
          <span className="relative z-10 text-[10px] font-semibold leading-none">{dict.cart}</span>
        </button>
      </div>
    </nav>
  );
}
