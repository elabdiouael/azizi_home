"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Box, Check, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import { KhatamGlyph } from "@/components/landing/zellige";
import { LuxeTilt } from "./luxe-tilt";
import { ProductSwatches } from "./product-swatches";

/**
 * Carte Vedette: one piece staged like a jewel — big arched photo on a navy card,
 * engraved rosette behind, gold price, colours, add-to-cart and 3D in one place.
 */
export function SpotlightCard({ product, label, className = "" }: { product: CardProduct; label: string; className?: string }) {
  const { lang, dict, add, openPreview } = useStore();
  const [color, setColor] = useState<string | null>(product.colors[0] ?? null);
  const [added, setAdded] = useState(false);
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const name = rtl && product.nameAr ? product.nameAr : product.name;
  const desc = rtl && product.descriptionAr ? product.descriptionAr : product.description;
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const [mainImg, altImg] = product.images;

  const addToCart = () => {
    add({
      id: product.id,
      slug: product.slug,
      name: product.name,
      nameAr: product.nameAr,
      image: product.images[0],
      price: product.price,
      qty: 1,
      color: color ?? null,
      stock: product.stock,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <LuxeTilt max={3} className={`product-stagger-item h-full ${className}`}>
      <article className="luxe-surface luxe-rim night-card group/spot relative grid h-full overflow-hidden rounded-[30px] text-cream shadow-[0_40px_80px_-40px_rgba(6,14,30,0.9)] sm:grid-cols-[1.05fr_1fr]">
        <span className="luxe-glare" />
        <div aria-hidden="true" className="hero-rosette spot-rosette pointer-events-none absolute" />

        {/* arched photo */}
        <Link
          href={`/produit/${product.slug}`}
          aria-label={name}
          className="relative m-3 block min-h-[300px] overflow-hidden rounded-t-[999px] rounded-b-[22px] ring-1 ring-gold/45 sm:m-4 sm:me-0"
        >
          {mainImg && (
            <Image
              src={mainImg}
              alt={name}
              fill
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 92vw"
              className={`object-cover transition-all duration-[900ms] ease-[var(--ease-soft)] group-hover/spot:scale-[1.06] ${altImg ? "group-hover/spot:opacity-0" : ""}`}
            />
          )}
          {altImg && (
            <Image
              src={altImg}
              alt=""
              fill
              sizes="(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 92vw"
              className="object-cover opacity-0 transition-all duration-[900ms] ease-[var(--ease-soft)] group-hover/spot:scale-[1.06] group-hover/spot:opacity-100"
            />
          )}
          {off > 0 && (
            <span className="absolute start-1/2 top-[18%] -translate-x-1/2 rounded-full bg-gradient-to-b from-gold-light to-gold px-3 py-1 text-[13px] font-bold tabular-nums text-navy-deep shadow-lg rtl:translate-x-1/2">
              -{off}%
            </span>
          )}
        </Link>

        {/* details */}
        <div className="relative flex flex-col justify-center gap-4 p-6 pt-3 sm:p-8 sm:ps-7">
          <span className="inline-flex w-fit items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gold rtl:text-[13px] rtl:tracking-normal">
            <KhatamGlyph className="size-3" />
            {label}
          </span>
          <Link href={`/produit/${product.slug}`} className="font-display text-[1.9rem] font-bold leading-[1.05] transition-colors hover:text-gold-light md:text-[2.4rem]">
            {name}
          </Link>
          {desc && <p className="line-clamp-3 text-[14.5px] leading-relaxed text-cream/70">{desc}</p>}

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="hero-gold-text font-display text-[2rem] font-bold tabular-nums leading-none">{formatPrice(product.price, lang)}</span>
            {off > 0 && product.compareAtPrice && (
              <span className="text-[15px] tabular-nums text-cream/45 line-through">{formatPrice(product.compareAtPrice, lang)}</span>
            )}
          </div>

          <ProductSwatches colors={product.colors} selectedColor={color} onSelect={setColor} ariaLabel={dict.color} night />

          <div className="mt-1 flex flex-wrap gap-2.5">
            {!soldOut && (
              <button
                type="button"
                onClick={addToCart}
                className={`inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-6 text-[14px] font-bold transition-[transform,background-color] duration-300 active:scale-95 ${
                  added
                    ? "bg-olive text-white"
                    : "bg-gradient-to-b from-gold-light to-gold text-navy-deep shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_14px_28px_-14px_rgba(212,175,90,0.9)] hover:-translate-y-0.5"
                }`}
              >
                {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
                {added ? dict.added : dict.addToCart}
              </button>
            )}
            <button
              type="button"
              onClick={() => openPreview(product, "3d")}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-cream/25 px-5 text-[14px] font-semibold text-cream transition-colors duration-300 hover:border-gold hover:text-gold-light"
            >
              <Box className="size-4 text-gold" />
              {dict.studio3d}
            </button>
          </div>

          <Link href={`/produit/${product.slug}`} className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-gold-light/90 hover:text-gold-light">
            {dict.viewFullProduct}
            <Arrow className="size-4 transition-transform duration-300 group-hover/spot:translate-x-1 rtl:group-hover/spot:-translate-x-1" />
          </Link>
        </div>
      </article>
    </LuxeTilt>
  );
}
