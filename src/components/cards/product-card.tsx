"use client";

import { useState } from "react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import { ProductCardMedia } from "./product-card-media";
import { ProductCardActions } from "./product-card-actions";
import { ProductCardMeta } from "./product-card-meta";
import { Tilt3DSurface } from "@/components/animations/Tilt3DSurface";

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
    <Tilt3DSurface intensity={4.2} radiusClassName="rounded-[22px]" className="product-stagger-item h-full">
      <article className="group/card relative flex h-full flex-col overflow-hidden rounded-[22px] border border-ink/11 bg-paper/92 shadow-[0_16px_36px_-24px_rgba(20,18,16,0.24)] backdrop-blur-sm transition-all duration-400 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:border-brass/65 hover:shadow-[0_28px_58px_-24px_rgba(20,18,16,0.38)]">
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
    </Tilt3DSurface>
  );
}
