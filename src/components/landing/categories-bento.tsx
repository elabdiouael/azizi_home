import { CategoryCard } from "@/components/cards/category-card";
import { Tilt3DSurface } from "@/components/animations/Tilt3DSurface";

export type BentoCategoryItem = {
  id: number;
  slug: string;
  name: string;
  rawName: string;
  image: string | null;
  count: number;
};

/**
 * Asymmetric Editorial Bento Layout on desktop (hero 2x2 anchor + cinematic landscape & paired cards),
 * paired with a smooth thumb-friendly horizontal lookbook carousel on mobile.
 */
function getBentoSpanClass(index: number): string {
  switch (index) {
    case 0:
      return "md:col-span-6 md:row-span-2";
    case 1:
      return "md:col-span-6 md:row-span-1";
    case 2:
      return "md:col-span-3 md:row-span-1";
    case 3:
      return "md:col-span-3 md:row-span-1";
    case 4:
      return "md:col-span-5 md:row-span-1";
    case 5:
      return "md:col-span-7 md:row-span-1";
    default:
      return "md:col-span-6 md:row-span-1";
  }
}

export function CategoriesBento({
  categories,
  productsLabel,
  ctaLabel,
  rtl,
}: {
  categories: BentoCategoryItem[];
  productsLabel: string;
  ctaLabel: string;
  rtl: boolean;
}) {
  const list = categories.slice(0, 6);

  return (
    <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:auto-rows-[225px] md:scroll-px-0 md:grid-cols-12 md:gap-5 md:overflow-visible md:px-0 lg:auto-rows-[250px] lg:gap-6">
      {list.map((c, i) => (
        <Tilt3DSurface
          key={c.id}
          intensity={5.2}
          radiusClassName="rounded-[24px]"
          className={`bento-stagger-item w-[74vw] shrink-0 snap-start sm:w-[46vw] md:h-full md:w-auto ${getBentoSpanClass(i)}`}
        >
          <CategoryCard
            index={i}
            slug={c.slug}
            name={c.name}
            rawName={c.rawName}
            image={c.image}
            count={c.count}
            productsLabel={productsLabel}
            ctaLabel={ctaLabel}
            rtl={rtl}
            featured={i === 0}
            bentoClassName="h-full w-full"
          />
        </Tilt3DSurface>
      ))}
    </div>
  );
}
