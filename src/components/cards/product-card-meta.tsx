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
}: {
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
    <div className="relative flex flex-1 flex-col justify-between gap-2.5 bg-paper/75 px-3.5 pb-4 pt-3.5 transition-colors duration-350 ease-[var(--ease-soft)] group-hover/card:bg-paper md:px-4">
      {/* Hairline bronze sweep accent across the top divider on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] origin-left scale-x-0 bg-clay transition-transform duration-400 ease-[var(--ease-soft)] group-hover/card:scale-x-100 rtl:origin-right"
      />

      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/produit/${slug}`}
          className="line-clamp-2 min-h-[2.6em] text-[14.5px] font-medium leading-snug text-ink transition-colors duration-300 group-hover/card:text-clay md:text-[15.5px]"
        >
          {name}
        </Link>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-stone opacity-0 transition-all duration-300 ease-[var(--ease-soft)] -translate-x-1 translate-y-1 group-hover/card:translate-x-0 group-hover/card:translate-y-0 group-hover/card:text-clay group-hover/card:opacity-100"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/8 pt-2.5">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[15px] font-semibold tabular-nums text-ink">
            {formatPrice(price, lang)}
          </span>
          {discount > 0 && compareAtPrice && (
            <span className="text-[12px] tabular-nums text-stone line-through">
              {formatPrice(compareAtPrice, lang)}
            </span>
          )}
        </div>

        <ProductSwatches
          colors={colors}
          selectedColor={selectedColor}
          onSelect={onSelectColor}
          ariaLabel={dict.color}
        />
      </div>
    </div>
  );
}
