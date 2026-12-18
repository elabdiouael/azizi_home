"use client";

import { useState } from "react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import { ProductCardMedia } from "./product-card-media";
import { ProductCardActions } from "./product-card-actions";
import { ProductCardMeta } from "./product-card-meta";
import { LuxeTilt } from "./luxe-tilt";

export type { CardProduct } from "@/lib/card";

export function ProductCard({
  product,
  priority,
  variant = "ecrin",
  className = "",
}: {
  product: CardProduct;
  priority?: boolean;
  /** ecrin: ivory card (default, site-wide) · nuit: midnight navy card */
  variant?: "ecrin" | "nuit";
  className?: string;
}) {
  const night = variant === "nuit";
  const { lang, dict, add, wishlist, toggleWish, openPreview } = useStore();
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] ?? null);
  const [addedPulse, setAddedPulse] = useState(false);

  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const off = discountPercent(product.price, product.compareAtPrice);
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
    <LuxeTilt max={5} className={`product-stagger-item h-full ${className}`}>
      <article
        className={`luxe-surface luxe-rim group/card relative flex h-full flex-col overflow-hidden rounded-[24px] ${
          night
            ? "night-card p-2 shadow-[0_26px_50px_-28px_rgba(6,14,30,0.9)]"
            : "bg-paper shadow-[0_20px_40px_-28px_rgba(15,33,64,0.45)] hover:shadow-[0_32px_60px_-28px_rgba(15,33,64,0.55)]"
        }`}
      >
        <span className="luxe-glare" />
        <div
          className={`relative w-full overflow-hidden ${
            night ? "aspect-[4/5] rounded-t-[999px] rounded-b-[18px] bg-navy ring-1 ring-gold/35" : "aspect-[4/5] bg-linen"
          }`}
        >
          <ProductCardMedia
            slug={product.slug}
            name={name}
            rawName={product.name}
            images={product.images}
            stock={product.stock}
            discount={off}
            isNew={product.isNew}
            priority={priority}
            dict={dict}
          />

          <ProductCardActions
            product={product}
            name={name}
            wished={wished}
            soldOut={soldOut}
            addedPulse={addedPulse}
            dict={dict}
            onToggleWish={() => toggleWish(product.id)}
            onOpenPreview={(tab) => openPreview(product, tab)}
            onAddToCart={addToCart}
          />
        </div>

        {/* Editorial Metadata Footer */}
        <ProductCardMeta
          slug={product.slug}
          name={name}
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          discount={off}
          colors={product.colors}
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          lang={lang}
          dict={dict}
          night={night}
        />
      </article>
    </LuxeTilt>
  );
}
