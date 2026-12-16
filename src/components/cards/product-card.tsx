"use client";

import { useState } from "react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import { ProductCardMedia } from "./product-card-media";
import { ProductCardActions } from "./product-card-actions";
import { ProductCardMeta } from "./product-card-meta";

export type { CardProduct } from "@/lib/card";

export function ProductCard({
  product,
  priority,
}: {
  product: CardProduct;
  priority?: boolean;
}) {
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
    <article className="group/card relative flex flex-col border border-ink/10 bg-paper/75 transition-all duration-400 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:border-ink/40 hover:shadow-[0_24px_48px_-28px_rgb(20_18_16/0.32)]">
      {/* Architectural corner register ticks that illuminate cleanly on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -start-px -top-px z-20 size-2.5 border-s-2 border-t-2 border-clay opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-px -end-px z-20 size-2.5 border-b-2 border-e-2 border-clay opacity-0 transition-opacity duration-300 group-hover/card:opacity-100"
      />

      {/* Gallery Media Stage */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-linen">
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
      />
    </article>
  );
}
