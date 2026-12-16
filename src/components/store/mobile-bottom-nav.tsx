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
      className="mobile-tab-bar fixed inset-x-3 bottom-2.5 z-40 mx-auto max-w-md rounded-full border border-ink/12 bg-paper/96 shadow-[0_20px_44px_-14px_rgba(20,18,16,0.32)] lg:hidden"
    >
      <div className="grid h-[56px] grid-cols-5 items-center px-1.5">
        <Link
          href="/"
          aria-current={isHome ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isHome ? "text-clay" : "text-ink-soft hover:text-ink"
          }`}
        >
          <Home className="size-[19px]" strokeWidth={isHome ? 2.2 : 1.75} />
          <span className="text-[10px] font-semibold leading-none">{dict.home}</span>
        </Link>

        <Link
          href="/boutique"
          aria-current={isShop ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isShop ? "text-clay" : "text-ink-soft hover:text-ink"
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
            className="group/m3d flex min-h-[44px] cursor-pointer flex-col items-center justify-center transition active:scale-90"
          >
            <span className="grid size-11 place-items-center rounded-full border border-ink/90 bg-gradient-to-b from-[#24201C] to-[#141210] text-cream shadow-[0_10px_22px_-8px_rgba(20,18,16,0.55)] ring-2 ring-paper transition-colors duration-250 group-hover/m3d:border-clay group-hover/m3d:from-clay group-hover/m3d:to-clay">
              <Box className="size-[18px] text-brass transition-colors group-hover/m3d:text-white" strokeWidth={2} />
            </span>
          </button>
        ) : (
          <Link
            href="/boutique"
            className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full text-ink-soft transition active:scale-95"
          >
            <Box className="size-[19px]" />
            <span className="text-[10px] font-semibold leading-none">3D</span>
          </Link>
        )}

        <Link
          href="/favoris"
          aria-current={isWish ? "page" : undefined}
          className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full transition-colors active:scale-95 ${
            isWish ? "text-clay" : "text-ink-soft hover:text-ink"
          }`}
        >
          <span className="relative">
            <Heart
              className={`size-[19px] ${isWish ? "fill-clay/20" : ""}`}
              strokeWidth={isWish ? 2.2 : 1.75}
            />
            {hydrated && wishlist.length > 0 && (
              <span className="absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-clay px-1 font-mono text-[9px] font-bold leading-4 text-white">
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
          className="relative flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-ink-soft transition-colors hover:text-clay active:scale-95"
        >
          <span className="relative">
            <ShoppingBag className="size-[19px]" strokeWidth={1.85} />
            {hydrated && count > 0 && (
              <span
                key={cartBump}
                className="animate-badge-bump absolute -end-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-ink px-1 font-mono text-[9px] font-bold leading-4 text-cream"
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
