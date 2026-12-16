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
    <article className="group/card relative flex flex-col overflow-hidden rounded-[22px] border border-ink/10 bg-paper/86 shadow-[0_14px_34px_-26px_rgba(20,18,16,0.22)] transition-all duration-400 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:border-clay/40 hover:shadow-[0_26px_52px_-26px_rgba(20,18,16,0.34)]">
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
