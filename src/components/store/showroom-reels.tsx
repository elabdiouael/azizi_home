"use client";

import { useState } from "react";
import { Box, Play, ShoppingBag } from "lucide-react";
import { useStore } from "./store-provider";
import { formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";

export function ShowroomReels({ products }: { products: CardProduct[] }) {
  const { lang, dict, openPreview, add } = useStore();
  const [activeId, setActiveId] = useState<number | null>(products[0]?.id ?? null);

  const items = products.filter((p) => p.videoUrl).slice(0, 6);
  if (items.length === 0) return null;

  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-3 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-6">
      {items.map((p) => {
        const name = lang === "ar" && p.nameAr ? p.nameAr : p.name;
        const playing = activeId === p.id;
        return (
          <article
            key={p.id}
            onMouseEnter={() => setActiveId(p.id)}
            className="group relative w-[68vw] max-w-[260px] shrink-0 snap-start overflow-hidden rounded-[1.5rem] bg-ink text-cream shadow-md ring-1 ring-ink/10 transition-transform duration-300 hover:-translate-y-1 md:w-auto md:max-w-none"
          >
            <div className="relative aspect-[9/14] w-full overflow-hidden">
              <video
                src={p.videoUrl!}
                poster={p.images[0]}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className={`size-full object-cover transition-transform duration-700 ease-[var(--ease-soft)] ${
                  playing ? "scale-105" : "scale-100"
                }`}
              />
              {/* Measured contrast scrim for legible bottom copy */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10" />

              {/* Top quick action buttons */}
              <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openPreview(p, "video")}
                  aria-label={`${dict.videoPreview} — ${name}`}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/20 transition hover:bg-clay active:scale-95"
                >
                  <Play className="size-3 fill-white" />
                  <span>{dict.videoPreview}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openPreview(p, "3d")}
                  aria-label={`${dict.studio3d} — ${name}`}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm transition hover:bg-clay hover:text-white active:scale-95"
                >
                  <Box className="size-3" />
                  <span>3D</span>
                </button>
              </div>

              {/* Bottom caption + 1-tap quick add */}
              <div className="absolute inset-x-0 bottom-0 p-3.5">
                <button
                  type="button"
                  onClick={() => openPreview(p, "3d")}
                  className="block w-full text-start"
                >
                  <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                    {name}
                  </p>
                  <p className="mt-1 text-xs font-semibold tabular-nums text-sand">
                    {formatPrice(p.price, lang)}
                  </p>
                </button>
                {p.stock > 0 && (
                  <button
                    type="button"
                    onClick={() =>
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
                    className="mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-clay hover:ring-clay active:scale-95"
                  >
                    <ShoppingBag className="size-3.5" />
                    <span>{dict.addToCart}</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
