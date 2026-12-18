import Link from "next/link";
import Image from "next/image";
import { LuxeTilt } from "@/components/cards/luxe-tilt";

export type BentoCategoryItem = {
  id: number;
  slug: string;
  name: string;
  rawName: string;
  image: string | null;
  count: number;
};

/**
 * Carte Arche: a navy horseshoe-arch niche with a gilded rim; the room photo
 * sits inside the arch. Tilts toward the pointer with a gold glare.
 * Mobile: horizontal snap scroll. Desktop: one even arcade.
 */
export function CategoriesBento({
  categories,
  productsLabel,
}: {
  categories: BentoCategoryItem[];
  productsLabel: string;
  ctaLabel: string;
  rtl: boolean;
}) {
  const list = categories.slice(0, 6);

  return (
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 pt-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-6">
      {list.map((c) => (
        <LuxeTilt as="li" max={10} key={c.id} className="bento-stagger-item w-[46vw] shrink-0 snap-start sm:w-[30vw] md:w-auto">
          <Link
            href={`/boutique?cat=${c.slug}`}
            className="luxe-surface arch-card group/arch relative block overflow-hidden rounded-t-full rounded-b-[22px] p-2 pb-4 focus-visible:outline-offset-4"
          >
            <span className="luxe-glare" />
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[14px] bg-navy ring-1 ring-gold/40">
              {c.image && (
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 30vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/arch:scale-[1.08]"
                />
              )}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy-deep/70 to-transparent" />
              <span className="absolute bottom-2.5 start-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-b from-gold-light to-gold px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-navy-deep rtl:translate-x-1/2">
                {c.count} {productsLabel}
              </span>
            </div>
            <p className="mt-3 px-1 text-center font-display text-[17px] font-bold leading-tight text-cream transition-colors group-hover/arch:text-gold-light">
              {c.name}
            </p>
          </Link>
        </LuxeTilt>
      ))}
    </ul>
  );
}
