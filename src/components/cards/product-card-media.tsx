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
        className="pointer-events-none absolute inset-2.5 rounded-[16px] border border-gold-light/0 transition-all duration-500 ease-[var(--ease-soft)] group-hover/card:inset-3 group-hover/card:border-gold-light/70"
      />

      {/* Measured contrast scrim on hover/touch so bottom action dock stays razor legible */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-deep/70 via-navy-deep/20 to-transparent opacity-60 transition-opacity duration-400 group-hover/card:opacity-95 md:opacity-20"
      />

      {/* Single quiet editorial corner flag */}
      {badge && (
        <span className="pointer-events-none absolute start-3 top-3 z-10">
          {badge.kind === "sold-out" && (
            <span className="inline-block rounded-full bg-navy-deep/90 px-3 py-1 text-[11px] font-bold text-cream shadow-sm">
              {dict.outOfStock}
            </span>
          )}
          {badge.kind === "discount" && (
            <span className="inline-block rounded-full bg-gradient-to-b from-gold-light to-gold px-3 py-1 text-[12px] font-bold tabular-nums text-navy-deep shadow-[0_6px_14px_-6px_rgba(166,124,46,0.8)]">
              -{badge.percent}%
            </span>
          )}
          {badge.kind === "new" && (
            <span className="inline-block rounded-full bg-navy-deep/90 px-3 py-1 text-[11px] font-bold text-gold-light shadow-sm ring-1 ring-gold/40">
              {dict.new}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
