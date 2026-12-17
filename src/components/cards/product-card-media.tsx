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
        className={`absolute inset-0 size-full transition-all duration-[820ms] ease-[var(--ease-soft)] group-hover/card:scale-[1.06] ${
          images[1] ? "group-hover/card:opacity-0" : ""
        } ${soldOut ? "opacity-65 grayscale-[35%]" : ""}`}
      />

      {images[1] && (
        <SmartImage
          src={images[1]}
          alt=""
          label={rawName}
          loading="lazy"
          className="absolute inset-0 size-full opacity-0 transition-all duration-[820ms] ease-[var(--ease-soft)] group-hover/card:scale-[1.06] group-hover/card:opacity-100"
        />
      )}

      {/* Architectural inner brass-cream hairline that frames photography on hover & finger touch */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2.5 rounded-[14px] border border-cream/0 transition-all duration-500 ease-[var(--ease-soft)] group-hover/card:inset-3 group-hover/card:border-brass/55"
      />

      {/* Measured contrast scrim on hover/touch so bottom action dock stays razor legible */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/60 via-ink/18 to-transparent opacity-55 transition-opacity duration-400 group-hover/card:opacity-95 md:opacity-15"
      />

      {/* Single quiet editorial corner flag */}
      {badge && (
        <span className="pointer-events-none absolute start-0 top-3 z-10">
          {badge.kind === "sold-out" && (
            <span className="inline-block rounded-e-full bg-ink px-3 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-cream shadow-sm">
              {dict.outOfStock}
            </span>
          )}
          {badge.kind === "discount" && (
            <span className="inline-block rounded-e-full bg-clay px-3 py-1 font-mono text-[11px] font-semibold tabular-nums tracking-[0.06em] text-white shadow-sm transition-colors duration-300 group-hover/card:bg-ink">
              -{badge.percent}%
            </span>
          )}
          {badge.kind === "new" && (
            <span className="inline-block rounded-e-full border-e border-y border-ink/14 bg-paper/95 px-3 py-1 text-[10.5px] font-semibold tracking-[0.1em] text-ink shadow-sm transition-colors duration-300 group-hover/card:border-ink group-hover/card:bg-ink group-hover/card:text-cream">
              {dict.new}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
