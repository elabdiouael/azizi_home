"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
      className="mobile-tab-bar fixed inset-x-0 bottom-0 z-40 border-t border-ink/12 bg-paper/95 shadow-[0_-12px_30px_-18px_rgb(20_18_16/0.18)] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid h-[60px] max-w-md grid-cols-5 items-center px-1 pb-[env(safe-area-inset-bottom)]">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
            isHome ? "text-clay" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isHome && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[2px] bg-clay" />}
          <Home className="size-[19px]" strokeWidth={isHome ? 2.1 : 1.7} />
          <span className="text-[10px] font-semibold leading-none">{dict.home}</span>
        </Link>

        <Link
          href="/boutique"
          aria-current={isShop ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
            isShop ? "text-clay" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isShop && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[2px] bg-clay" />}
          <Store className="size-[19px]" strokeWidth={isShop ? 2.1 : 1.7} />
          <span className="text-[10px] font-semibold leading-none">{dict.shop}</span>
        </Link>

        {spotlight ? (
          <button
            type="button"
            onClick={() => openPreview(spotlight, "3d")}
            aria-label={dict.studio3d}
            className="group/m3d flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 transition active:scale-90"
          >
            <span className="grid size-9 place-items-center border border-ink bg-ink text-cream transition-colors duration-250 group-hover/m3d:border-clay group-hover/m3d:bg-clay">
              <Box className="size-[17px]" strokeWidth={2} />
            </span>
            <span className="text-[10px] font-bold leading-none text-ink">3D</span>
          </button>
        ) : (
          <Link
            href="/boutique"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-ink-soft transition active:scale-95"
          >
            <Box className="size-[19px]" />
            <span className="text-[10px] font-semibold leading-none">3D</span>
          </Link>
        )}

        <Link
          href="/favoris"
          aria-current={isWish ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors active:scale-95 ${
            isWish ? "text-clay" : "text-ink-soft hover:text-ink"
          }`}
        >
          {isWish && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[2px] bg-clay" />}
          <span className="relative">
            <Heart
              className={`size-[19px] ${isWish ? "fill-clay/20" : ""}`}
              strokeWidth={isWish ? 2.1 : 1.7}
            />
            {hydrated && wishlist.length > 0 && (
              <span className="absolute -end-2 -top-1.5 grid min-w-4 place-items-center bg-clay px-1 font-mono text-[9px] font-bold leading-4 text-white">
                {wishlist.length}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold leading-none">{dict.wishlist}</span>
        </Link>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={dict.cart}
          className="relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 text-ink-soft transition-colors hover:text-clay active:scale-95"
        >
          <span className="relative">
            <ShoppingBag className="size-[19px]" strokeWidth={1.8} />
            {hydrated && count > 0 && (
              <span
                key={cartBump}
                className="animate-badge-bump absolute -end-2 -top-1.5 grid min-w-4 place-items-center bg-ink px-1 font-mono text-[9px] font-bold leading-4 text-cream"
              >
                {count}
              </span>
            )}
          </span>
          <span className="text-[10px] font-semibold leading-none">{dict.cart}</span>
        </button>
      </div>
    </nav>
  );
}
