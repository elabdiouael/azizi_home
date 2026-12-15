"use client";

import Link from "next/link";
import { useState } from "react";
import { Box, Check, Heart, Play, Plus, ShoppingBag } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { useStore } from "./store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import { resolveColorHex } from "@/lib/product-preview";

export type { CardProduct } from "@/lib/card";
import type { CardProduct } from "@/lib/card";

export function ProductCard({ product, priority }: { product: CardProduct; priority?: boolean }) {
  const { lang, dict, add, wishlist, toggleWish, openPreview } = useStore();
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] ?? null);
  const [addedPulse, setAddedPulse] = useState(false);

  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const off = discountPercent(product.price, product.compareAtPrice);
  const isNew = !!product.isNew;
  const wished = wishlist.includes(product.id);
  const soldOut = product.stock <= 0;

  const addToCart = () => {
    add({
      id: product.id,
      slug: product.slug,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images[0],
      price: product.price,
      qty: 1,
      color: selectedColor ?? product.colors[0] ?? null,
      stock: product.stock,
    });
    setAddedPulse(true);
    window.setTimeout(() => setAddedPulse(false), 1200);
  };

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.35rem] bg-linen shadow-xs ring-1 ring-ink/[0.04] transition-shadow duration-500 group-hover:shadow-lg group-hover:shadow-ink/8">
        <Link href={`/produit/${product.slug}`} className="absolute inset-0" aria-label={name}>
          <SmartImage
            src={product.images[0]}
            alt={name}
            label={product.name}
            loading={priority ? "eager" : "lazy"}
            className={`absolute inset-0 size-full transition duration-[850ms] ease-[var(--ease-soft)] group-hover:scale-[1.05] ${
              product.images[1] ? "md:group-hover:opacity-0" : ""
            } ${soldOut ? "opacity-70 grayscale-[30%]" : ""}`}
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt=""
              label={product.name}
              className="absolute inset-0 hidden size-full opacity-0 transition duration-[850ms] ease-[var(--ease-soft)] group-hover:scale-[1.05] group-hover:opacity-100 md:block"
            />
          )}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/35 via-ink/5 to-transparent opacity-60 transition duration-500 md:opacity-0 md:group-hover:opacity-100" />
        </Link>

        {/* Single crisp status flag (no stacked pill clutter) */}
        <div className="pointer-events-none absolute start-2.5 top-2.5">
          {soldOut ? (
            <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-white">
              {dict.outOfStock}
            </span>
          ) : off > 0 ? (
            <span className="rounded-full bg-clay px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-white shadow-xs">
              -{off}%
            </span>
          ) : isNew ? (
            <span className="rounded-full bg-cream/95 px-2.5 py-1 text-[10.5px] font-bold tracking-wide text-ink shadow-xs">
              {dict.new}
            </span>
          ) : null}
        </div>

        {/* Wishlist button with heart-pop micro-interaction */}
        <button
          type="button"
          onClick={() => toggleWish(product.id)}
          aria-label={dict.wishlist}
          aria-pressed={wished}
          className="absolute end-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-cream/92 text-ink shadow-xs transition hover:scale-110 active:scale-90"
        >
          <Heart className={`size-4 transition ${wished ? "animate-heart-pop fill-clay text-clay" : ""}`} />
        </button>

        {/* Bottom Interactive Bar: Live 3D / Video Preview + Quick Add */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-1.5">
          {/* Live Preview Launchers (always tappable on mobile, elevated on desktop hover/focus) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openPreview(product, "3d")}
              aria-label={`${dict.livePreview} — ${name}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-cream/95 px-3 text-[11px] font-semibold text-ink shadow-md ring-1 ring-ink/10 transition hover:bg-ink hover:text-cream active:scale-95"
            >
              <Box className="size-3.5 text-clay transition group-hover:text-current" />
              <span className="whitespace-nowrap">3D</span>
            </button>
            {product.videoUrl && (
              <button
                type="button"
                onClick={() => openPreview(product, "video")}
                aria-label={`${dict.videoPreview} — ${name}`}
                className="grid size-9 place-items-center rounded-full bg-ink/85 text-cream shadow-md ring-1 ring-white/15 transition hover:bg-clay active:scale-95"
              >
                <Play className="size-3.5 fill-current" />
              </button>
            )}
          </div>

          {!soldOut && (
            <>
              {/* Mobile compact 1-tap quick add */}
              <button
                type="button"
                onClick={addToCart}
                aria-label={dict.addToCart}
                className={`grid size-9 shrink-0 place-items-center rounded-full shadow-md transition active:scale-90 md:hidden ${
                  addedPulse ? "bg-olive text-white" : "bg-ink text-cream"
                }`}
              >
                {addedPulse ? <Check className="size-4" /> : <Plus className="size-4" />}
              </button>

              {/* Desktop quick-add pill sliding in cleanly on hover */}
              <button
                type="button"
                onClick={addToCart}
                className={`hidden h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-md transition duration-300 ease-[var(--ease-soft)] active:scale-95 md:inline-flex md:translate-y-2 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100 ${
                  addedPulse ? "bg-olive text-white opacity-100 translate-y-0" : "bg-ink text-cream hover:bg-clay"
                }`}
              >
                {addedPulse ? (
                  <>
                    <Check className="size-3.5" />
                    <span>{dict.added}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="size-3.5" />
                    <span>{dict.addToCart}</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Clean unboxed editorial metadata + interactive color dots */}
      <div className="mt-3.5 flex flex-col gap-1.5 px-0.5">
        <Link
          href={`/produit/${product.slug}`}
          className="line-clamp-2 min-h-[2.6em] text-[14.5px] font-medium leading-snug text-ink transition hover:text-clay md:text-[15px]"
        >
          {name}
        </Link>

        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold tabular-nums text-ink">{formatPrice(product.price, lang)}</span>
            {off > 0 && (
              <span className="text-[12.5px] tabular-nums text-stone line-through">
                {formatPrice(product.compareAtPrice!, lang)}
              </span>
            )}
          </div>

          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label={dict.color}>
              {product.colors.slice(0, 4).map((c) => {
                const hex = resolveColorHex(c);
                const active = selectedColor === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    title={c}
                    aria-label={c}
                    aria-pressed={active}
                    className={`size-4 rounded-full ring-1 ring-black/15 transition active:scale-90 ${
                      active ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-cream" : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
