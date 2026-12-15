"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useStore } from "./store-provider";
import { ProductCard, type CardProduct } from "./product-card";
import { fetchCards } from "@/app/actions/catalog";

export function WishlistView() {
  const { wishlist, dict, hydrated } = useStore();
  const [products, setProducts] = useState<CardProduct[] | null>(null);
  const key = wishlist.join(",");

  useEffect(() => {
    if (!hydrated) return;
    let alive = true;
    fetchCards(key ? key.split(",").map(Number) : []).then((p) => alive && setProducts(p));
    return () => {
      alive = false;
    };
  }, [key, hydrated]);

  const visible = products?.filter((p) => wishlist.includes(p.id)) ?? null;

  if (visible === null) return <div className="h-60 animate-pulse rounded-3xl bg-linen/60" />;
  if (visible.length === 0)
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-ink/15 p-16 text-center">
        <Heart className="size-10 text-stone" />
        <p className="text-ink-soft">{dict.wishlistEmpty}</p>
        <Link href="/boutique" className="btn btn-primary">{dict.shopNow}</Link>
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {visible.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
