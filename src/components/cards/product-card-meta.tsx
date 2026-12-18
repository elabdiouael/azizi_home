"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { Dict, Lang } from "@/lib/i18n";
import { ProductSwatches } from "./product-swatches";

export function ProductCardMeta({
  slug,
  name,
  price,
  compareAtPrice,
  discount,
  colors,
  selectedColor,
  onSelectColor,
  lang,
  dict,
  night = false,
}: {
  night?: boolean;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  discount: number;
  colors: string[];
  selectedColor: string | null;
  onSelectColor: (color: string) => void;
  lang: Lang;
  dict: Dict;
}) {
  return (
    <div className={`relative flex flex-1 flex-col justify-between gap-2.5 px-3.5 pb-4 pt-3.5 md:px-4 ${night ? "px-2.5 md:px-3" : ""}`}>
      {/* Hairline bronze sweep accent across the top divider on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-gold-deep via-gold-light to-gold transition-transform duration-500 ease-[var(--ease-soft)] group-hover/card:scale-x-100 rtl:origin-right"
      />

      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/produit/${slug}`}
          className={`line-clamp-2 min-h-[2.5em] font-display text-[15.5px] font-bold leading-[1.25] transition-colors duration-300 md:text-[17px] ${
            night ? "text-cream group-hover/card:text-gold-light" : "text-ink group-hover/card:text-gold-deep"
          }`}
        >
          {name}
        </Link>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-stone opacity-0 transition-all duration-300 ease-[var(--ease-soft)] -translate-x-1 translate-y-1 group-hover/card:translate-x-0 group-hover/card:translate-y-0 group-hover/card:text-gold group-hover/card:opacity-100"
        />
      </div>

      <div className={`flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 ${night ? "border-cream/10" : "border-ink/8"}`}>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className={`text-[16px] font-bold tabular-nums ${night ? "text-gold-light" : "text-navy"}`}>
            {formatPrice(price, lang)}
          </span>
          {discount > 0 && compareAtPrice && (
            <span className={`text-[12px] tabular-nums line-through ${night ? "text-cream/45" : "text-stone"}`}>
              {formatPrice(compareAtPrice, lang)}
            </span>
          )}
        </div>

        <ProductSwatches
          colors={colors}
          selectedColor={selectedColor}
          onSelect={onSelectColor}
          ariaLabel={dict.color}
          night={night}
        />
      </div>
    </div>
  );
}
