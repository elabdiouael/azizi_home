"use client";

import Link from "next/link";
import { SmartImage } from "@/components/smart-image";
import { resolveProductBadge } from "@/lib/ui-variants";
import type { Dict } from "@/lib/i18n";

export function ProductCardMedia({
  slug,
  name,
  rawName,
  images,
  stock,
  discount,
  isNew,
  priority,
  dict,
}: {
  slug: string;
  name: string;
  rawName: string;
  images: string[];
  stock: number;
  discount: number;
  isNew?: boolean;
  priority?: boolean;
  dict: Dict;
}) {
  const soldOut = stock <= 0;
  const badge = resolveProductBadge({ stock, discountPercent: discount, isNew });

  return (
    <Link href={`/produit/${slug}`} className="absolute inset-0 block overflow-hidden" aria-label={name}>
      <SmartImage
        src={images[0]}
        alt={name}
        label={rawName}
        loading={priority ? "eager" : "lazy"}
        className={`absolute inset-0 size-full transition-all duration-[900ms] ease-[var(--ease-soft)] group-hover/card:scale-[1.06] ${
          images[1] ? "md:group-hover/card:opacity-0" : ""
        } ${soldOut ? "opacity-65 grayscale-[35%]" : ""}`}
      />

      {images[1] && (
        <SmartImage
          src={images[1]}
          alt=""
          label={rawName}
          className="absolute inset-0 hidden size-full opacity-0 transition-all duration-[900ms] ease-[var(--ease-soft)] group-hover/card:scale-[1.06] group-hover/card:opacity-100 md:block"
        />
      )}

      {/* Architectural inner hairline that gently frames photography on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 border border-cream/0 transition-all duration-500 ease-[var(--ease-soft)] group-hover/card:inset-3 group-hover/card:border-cream/40"
      />

      {/* Measured contrast scrim on hover so bottom action dock stays razor legible */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/55 via-ink/15 to-transparent opacity-65 transition-opacity duration-400 md:opacity-10 md:group-hover/card:opacity-95"
      />

      {/* Single quiet editorial corner flag (zero bubbly pill clusters) */}
      {badge && (
        <span className="pointer-events-none absolute start-0 top-3 z-10">
          {badge.kind === "sold-out" && (
            <span className="inline-block bg-ink px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-cream">
              {dict.outOfStock}
            </span>
          )}
          {badge.kind === "discount" && (
            <span className="inline-block bg-clay px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums tracking-[0.06em] text-white transition-colors duration-300 group-hover/card:bg-ink">
              -{badge.percent}%
            </span>
          )}
          {badge.kind === "new" && (
            <span className="inline-block border-e border-y border-ink/12 bg-paper/95 px-2.5 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-ink transition-colors duration-300 group-hover/card:border-ink group-hover/card:bg-ink group-hover/card:text-cream">
              {dict.new}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
