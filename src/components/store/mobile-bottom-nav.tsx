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
      className="mobile-tab-bar fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream/95 shadow-[0_-8px_28px_rgb(31_27_23/0.07)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid h-[60px] max-w-md grid-cols-5 items-center px-1 pb-[env(safe-area-inset-bottom)]">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl transition active:scale-95 ${
            isHome ? "text-clay" : "text-ink-soft"
          }`}
        >
          <Home className="size-[19px]" strokeWidth={isHome ? 2.2 : 1.75} />
          <span className="text-[10px] font-semibold leading-none">{dict.home}</span>
        </Link>

        <Link
          href="/boutique"
          aria-current={isShop ? "page" : undefined}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl transition active:scale-95 ${
            isShop ? "text-clay" : "text-ink-soft"
          }`}
        >
          <Store className="size-[19px]" strokeWidth={isShop ? 2.2 : 1.75} />
          <span className="text-[10px] font-semibold leading-none">{dict.shop}</span>
        </Link>

        {spotlight ? (
          <button
            type="button"
            onClick={() => openPreview(spotlight, "3d")}
            aria-label={dict.studio3d}
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition active:scale-90"
          >
            <span className="grid size-9 place-items-center rounded-full bg-ink text-cream shadow-md shadow-ink/20 ring-2 ring-clay/30 transition hover:bg-clay">
              <Box className="size-[18px]" strokeWidth={2} />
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
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl transition active:scale-95 ${
            isWish ? "text-clay" : "text-ink-soft"
          }`}
        >
          <span className="relative">
            <Heart
              className={`size-[19px] ${isWish ? "fill-clay/15" : ""}`}
              strokeWidth={isWish ? 2.2 : 1.75}
            />
            {hydrated && wishlist.length > 0 && (
              <span className="absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-clay px-1 text-[9px] font-bold leading-4 text-white">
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
          className="relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-ink-soft transition active:scale-95 hover:text-clay"
        >
          <span className="relative">
            <ShoppingBag className="size-[19px]" strokeWidth={1.85} />
            {hydrated && count > 0 && (
              <span
                key={cartBump}
                className="animate-badge-bump absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] font-bold leading-4 text-cream"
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
