"use client";

import { Box, Check, Heart, Play, Plus, ShoppingBag } from "lucide-react";
import type { CardProduct } from "@/lib/card";
import type { Dict } from "@/lib/i18n";

export function ProductCardActions({
  product,
  name,
  wished,
  soldOut,
  addedPulse,
  dict,
  onToggleWish,
  onOpenPreview,
  onAddToCart,
}: {
  product: CardProduct;
  name: string;
  wished: boolean;
  soldOut: boolean;
  addedPulse: boolean;
  dict: Dict;
  onToggleWish: () => void;
  onOpenPreview: (tab: "3d" | "video") => void;
  onAddToCart: () => void;
}) {
  return (
    <>
      {/* Top-end Wishlist Architectural Morph Button */}
      <button
        type="button"
        onClick={onToggleWish}
        aria-label={dict.wishlist}
        aria-pressed={wished}
        className={`group/wish absolute end-2.5 top-2.5 z-10 grid size-9 cursor-pointer place-items-center overflow-hidden border transition-all duration-300 ease-[var(--ease-soft)] active:scale-90 ${
          wished
            ? "border-clay bg-clay text-white"
            : "border-ink/12 bg-paper/92 text-ink backdrop-blur-md hover:border-ink hover:bg-ink hover:text-cream"
        }`}
      >
        <Heart
          className={`size-4 transition-transform duration-300 group-hover/wish:scale-110 ${
            wished ? "animate-heart-pop fill-current" : ""
          }`}
          strokeWidth={1.85}
        />
      </button>

      {/* Bottom Interactive Architectural Dock: 3D / Video / Quick-Add */}
      <div className="absolute inset-x-2 bottom-2 z-10 flex items-center justify-between gap-1 sm:inset-x-2.5 sm:bottom-2.5 sm:gap-1.5">
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Studio 3D morph button */}
          <button
            type="button"
            onClick={() => onOpenPreview("3d")}
            aria-label={`${dict.livePreview} — ${name}`}
            className="group/p3d relative inline-flex h-8 cursor-pointer items-center gap-1 overflow-hidden border border-ink/15 bg-paper/95 px-2 text-[10.5px] font-semibold tracking-[0.06em] text-ink backdrop-blur-md transition-all duration-300 ease-[var(--ease-soft)] hover:border-ink hover:text-cream active:scale-95 sm:h-9 sm:gap-1.5 sm:px-2.5 sm:text-[11px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-y-full bg-ink transition-transform duration-300 ease-[var(--ease-soft)] group-hover/p3d:translate-y-0"
            />
            <Box className="relative z-10 size-3 text-clay transition-colors duration-300 group-hover/p3d:text-brass sm:size-3.5" />
            <span className="relative z-10 whitespace-nowrap">3D</span>
          </button>

          {/* Video preview morph button */}
          {product.videoUrl && (
            <button
              type="button"
              onClick={() => onOpenPreview("video")}
              aria-label={`${dict.videoPreview} — ${name}`}
              className="group/pvid relative grid size-8 cursor-pointer place-items-center overflow-hidden border border-cream/20 bg-ink/85 text-cream backdrop-blur-md transition-all duration-300 ease-[var(--ease-soft)] hover:border-clay hover:text-white active:scale-95 sm:size-9"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-y-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/pvid:translate-y-0"
              />
              <Play className="relative z-10 size-3 fill-current sm:size-3.5" />
            </button>
          )}
        </div>

        {!soldOut && (
          <>
            {/* Mobile compact 1-tap quick add */}
            <button
              type="button"
              onClick={onAddToCart}
              aria-label={dict.addToCart}
              className={`grid size-8 shrink-0 cursor-pointer place-items-center border transition-all duration-250 active:scale-90 sm:size-9 md:hidden ${
                addedPulse
                  ? "border-olive bg-olive text-white"
                  : "border-ink bg-ink text-cream hover:border-clay hover:bg-clay"
              }`}
            >
              {addedPulse ? <Check className="size-3.5 sm:size-4" /> : <Plus className="size-3.5 sm:size-4" />}
            </button>

            {/* Desktop sliding architectural curtain quick-add */}
            <button
              type="button"
              onClick={onAddToCart}
              className={`group/add relative hidden h-9 cursor-pointer items-center justify-center gap-1.5 overflow-hidden border px-3.5 text-[11.5px] font-semibold tracking-[0.06em] transition-all duration-300 ease-[var(--ease-soft)] active:scale-95 md:inline-flex md:translate-y-3 md:opacity-0 md:group-focus-within/card:translate-y-0 md:group-focus-within/card:opacity-100 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 ${
                addedPulse
                  ? "translate-y-0 border-olive bg-olive text-white opacity-100"
                  : "border-ink bg-ink text-cream hover:border-clay hover:text-white"
              }`}
            >
              {!addedPulse && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-y-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/add:translate-y-0"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap">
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
              </span>
            </button>
          </>
        )}
      </div>
    </>
  );
}
