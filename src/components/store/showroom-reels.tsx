"use client";

import { useState } from "react";
import { useStore } from "./store-provider";
import type { CardProduct } from "@/lib/card";
import { ReelCard } from "@/components/cards/reel-card";

export function ShowroomReels({ products }: { products: CardProduct[] }) {
  const { lang, dict, openPreview, add } = useStore();
  const [activeId, setActiveId] = useState<number | null>(products[0]?.id ?? null);

  const items = products.filter((p) => p.videoUrl).slice(0, 6);
  if (items.length === 0) return null;

  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-6">
      {items.map((p) => (
        <ReelCard
          key={p.id}
          product={p}
          active={activeId === p.id}
          onActivate={() => setActiveId(p.id)}
          onOpenPreview={(tab) => openPreview(p, tab)}
          onAdd={() =>
            add({
              id: p.id,
              slug: p.slug,
              name: p.name,
              nameAr: p.nameAr,
              image: p.images[0],
              price: p.price,
              qty: 1,
              color: p.colors[0] ?? null,
              stock: p.stock,
            })
          }
          lang={lang}
          dict={dict}
        />
      ))}
    </div>
  );
}
