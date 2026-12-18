import Link from "next/link";
import Image from "next/image";

export type BentoCategoryItem = {
  id: number;
  slug: string;
  name: string;
  rawName: string;
  image: string | null;
  count: number;
};

/**
 * Categories as a row of Moroccan arch windows (bab): the photo sits inside a
 * round-topped opening, the name is set underneath like a doorway plaque.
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
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-6">
      {list.map((c) => (
        <li key={c.id} className="bento-stagger-item w-[42vw] shrink-0 snap-start sm:w-[30vw] md:w-auto">
          <Link href={`/boutique?cat=${c.slug}`} className="group block rounded-t-full focus-visible:outline-offset-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-linen ring-1 ring-ink/10 transition-[box-shadow] duration-300 group-hover:ring-2 group-hover:ring-majorelle">
              {c.image && (
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 30vw, 42vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                />
              )}
            </div>
            <p className="mt-3 text-center font-display text-lg font-semibold leading-tight text-ink transition-colors group-hover:text-majorelle">
              {c.name}
            </p>
            <p className="mt-0.5 text-center text-xs text-stone">
              {c.count} {productsLabel}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
