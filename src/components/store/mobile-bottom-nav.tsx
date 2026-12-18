"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { m } from "framer-motion";
import { Box, Heart, Home, ShoppingBag, Store } from "lucide-react";
import { useStore } from "./store-provider";
import type { CardProduct } from "@/lib/card";

function TabInner({
  active,
  icon,
  label,
  badge,
  bumpKey,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  bumpKey?: number;
}) {
  return (
    <>
      {active && (
        <m.span
          layoutId="mobile-dock-active"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-full bg-gradient-to-b from-gold/25 to-gold/5 shadow-[inset_0_0_0_1px_rgba(212,175,90,0.55)]"
        />
      )}
      <span className="relative">
        {icon}
        {badge ? (
          <span
            key={bumpKey}
            className="animate-badge-bump absolute -end-2.5 -top-2 grid min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold leading-[17px] text-navy-deep ring-2 ring-navy-deep"
          >
            {badge}
          </span>
        ) : null}
      </span>
      <span className="relative text-[10px] font-bold leading-none">{label}</span>
    </>
  );
}

const tabCls = (active: boolean) =>
  `relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-full transition-[color,transform] duration-300 active:scale-90 ${
    active ? "text-gold-light" : "text-cream/60"
  }`;

export function MobileBottomNav({ spotlight }: { spotlight: CardProduct | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dict, count, cartBump, setCartOpen, wishlist, hydrated, openPreview } = useStore();

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/boutique");
  const isWish = pathname.startsWith("/favoris");
  const iconCls = "size-[19px]";

  return (
    <nav
      aria-label={dict.menu}
      className="mobile-tab-bar dock-glass fixed inset-x-3 bottom-[max(0.6rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[430px] rounded-full lg:hidden"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-light/70 to-transparent" />
      <div className="grid h-[62px] grid-cols-5 items-center px-1.5">
        <Link href="/" aria-current={isHome ? "page" : undefined} className={tabCls(isHome)}>
          <TabInner active={isHome} label={dict.home} icon={<Home className={iconCls} strokeWidth={isHome ? 2.2 : 1.8} />} />
        </Link>
        <Link href="/boutique" aria-current={isShop ? "page" : undefined} className={tabCls(isShop)}>
          <TabInner active={isShop} label={dict.shop} icon={<Store className={iconCls} strokeWidth={isShop ? 2.2 : 1.8} />} />
        </Link>

        {/* gold 3D orb with an orbiting light */}
        <button
          type="button"
          onClick={() => (spotlight ? openPreview(spotlight, "3d") : router.push("/boutique"))}
          aria-label={dict.studio3d}
          className="flex cursor-pointer items-center justify-center transition-transform active:scale-90"
        >
          <span className="relative grid size-[54px] -translate-y-3 place-items-center rounded-full">
            <span aria-hidden="true" className="dock-orb-ring absolute -inset-[3px] rounded-full" />
            <span className="grid size-full place-items-center rounded-full bg-gradient-to-b from-gold-light via-gold to-gold-deep text-navy-deep shadow-[0_12px_24px_-6px_rgba(212,175,90,0.7),inset_0_1px_0_rgba(255,255,255,0.6)] ring-4 ring-navy-deep">
              <Box className="size-[21px]" strokeWidth={2.1} />
            </span>
          </span>
        </button>

        <Link href="/favoris" aria-current={isWish ? "page" : undefined} className={tabCls(isWish)}>
          <TabInner
            active={isWish}
            label={dict.wishlist}
            badge={hydrated ? wishlist.length : 0}
            icon={<Heart className={`${iconCls} ${isWish ? "fill-gold/30" : ""}`} strokeWidth={isWish ? 2.2 : 1.8} />}
          />
        </Link>
        <button type="button" onClick={() => setCartOpen(true)} aria-label={dict.cart} className={`${tabCls(false)} cursor-pointer`}>
          <TabInner
            active={false}
            label={dict.cart}
            badge={hydrated ? count : 0}
            bumpKey={cartBump}
            icon={<ShoppingBag className={iconCls} strokeWidth={1.8} />}
          />
        </button>
      </div>
    </nav>
  );
}
