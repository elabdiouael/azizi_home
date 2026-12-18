"use client";

import { Box, Check, Play, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import type { Dict, Lang } from "@/lib/i18n";

export function ReelCard({
  product,
  active,
  onActivate,
  onOpenPreview,
  onAdd,
  lang,
  dict,
}: {
  product: CardProduct;
  active: boolean;
  onActivate: () => void;
  onOpenPreview: (tab: "3d" | "video") => void;
  onAdd: () => void;
  lang: Lang;
  dict: Dict;
}) {
  const [added, setAdded] = useState(false);
  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article
      onMouseEnter={onActivate}
      onPointerDown={onActivate}
      onTouchStart={onActivate}
      className="group/reel relative w-[74vw] max-w-[270px] shrink-0 snap-start overflow-hidden rounded-[24px] border border-gold/35 bg-navy-deep text-cream shadow-[0_20px_44px_-24px_rgba(15,33,64,0.42)] transition-all duration-400 ease-[var(--ease-soft)] hover:-translate-y-1.5 hover:border-gold-light hover:shadow-[0_28px_56px_-22px_rgba(15,33,64,0.55)] md:w-auto md:max-w-none"
    >
      <div className="relative aspect-[9/14] w-full overflow-hidden">
        <video
          src={product.videoUrl!}
          poster={product.images[0]}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className={`size-full object-cover transition-transform duration-700 ease-[var(--ease-soft)] ${
            active ? "scale-[1.06]" : "scale-100"
          }`}
        />

        {/* Measured contrast scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/15"
        />

        {/* Inner hairline frame illuminated on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 rounded-[16px] border border-cream/0 transition-all duration-400 group-hover/reel:border-brass/50"
        />

        {/* Top sculpted quick launchers */}
        <div className="absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenPreview("video")}
            aria-label={`${dict.videoPreview} — ${name}`}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-cream/25 bg-ink/82 px-3 py-1 text-[11px] font-semibold text-cream transition-all duration-250 hover:border-clay hover:bg-clay hover:text-white active:scale-95"
          >
            <Play className="size-3 fill-current" />
            <span>{dict.videoPreview}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenPreview("3d")}
            aria-label={`${dict.studio3d} — ${name}`}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 bg-paper/95 px-3 py-1 text-[11px] font-semibold text-ink transition-all duration-250 hover:border-clay hover:bg-clay hover:text-white active:scale-95"
          >
            <Box className="size-3 text-clay" />
            <span>3D</span>
          </button>
        </div>

        {/* Bottom editorial caption + sculpted capsule quick-add */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-3.5">
          <button
            type="button"
            onClick={() => onOpenPreview("3d")}
            className="block w-full cursor-pointer text-start transition-transform duration-300 group-hover/reel:-translate-y-0.5"
          >
            <p className="line-clamp-2 font-display text-lg font-bold leading-tight text-white">
              {name}
            </p>
            <p className="mt-1 text-[13px] font-bold tabular-nums text-gold-light">
              {formatPrice(product.price, lang)}
            </p>
          </button>

          {product.stock > 0 && (
            <button
              type="button"
              onClick={handleAdd}
              className={`group/radd relative mt-3 inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full border px-3 py-1.5 text-[11.5px] font-semibold tracking-[0.04em] transition-all duration-300 active:scale-95 ${
                added
                  ? "border-olive bg-olive text-white"
                  : "border-cream/30 bg-ink/75 text-cream hover:border-clay hover:text-white"
              }`}
            >
              {!added && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/radd:translate-y-0"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                {added ? (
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
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
