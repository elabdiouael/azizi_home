import { AtelierButton } from "@/components/ui/button";
import { HeroStage } from "@/components/store/hero-stage";
import { MagneticPull } from "@/components/animations/MagneticPull";
import { Tilt3DSurface } from "@/components/animations/Tilt3DSurface";
import type { CardProduct } from "@/lib/card";

export function EditorialHero({
  eyebrow,
  title,
  subtitle,
  shopNowLabel,
  secondaryHref,
  secondaryLabel,
  heroImage,
  storeName,
  spotlight,
  totalProductsCount,
  categoriesCount,
  shopLabel,
  categoriesLabel,
  studio3dLabel,
  rtl,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  shopNowLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
  heroImage: string;
  storeName: string;
  spotlight: CardProduct | null;
  totalProductsCount: number;
  categoriesCount: number;
  shopLabel: string;
  categoriesLabel: string;
  studio3dLabel: string;
  rtl: boolean;
}) {
  return (
    <section className="relative isolate overflow-x-clip">
      <div className="container-x pb-10 pt-5 md:pb-16 md:pt-8 lg:pb-20 lg:pt-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Copy & Sculpted Actions — Asymmetric 6-col Anchor */}
          <div className="min-w-0 animate-fade-up lg:col-span-6 lg:pe-4">
            <div className="mb-3.5 flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-clay md:mb-5">
              <span aria-hidden="true" className="h-px w-10 bg-clay/80" />
              <span>{eyebrow}</span>
            </div>

            <h1 className="text-balance font-display text-[2.55rem] font-medium leading-[0.95] tracking-[-0.025em] text-ink sm:text-[3.75rem] xl:text-[5.1rem]">
              {title}
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft md:mt-6 md:text-[17px]">
              {subtitle}
            </p>

            {/* Sculpted Luxury Capsule CTA Pair with Spring Magnetic Pull */}
            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9">
              <MagneticPull strength={0.26} maxShiftPx={10}>
                <AtelierButton href="/boutique" variant="primary" size="lg" arrow rtl={rtl}>
                  {shopNowLabel}
                </AtelierButton>
              </MagneticPull>
              {secondaryHref && secondaryLabel && (
                <MagneticPull strength={0.22} maxShiftPx={8}>
                  <AtelierButton href={secondaryHref} variant="outline" size="lg">
                    {secondaryLabel}
                  </AtelierButton>
                </MagneticPull>
              )}
            </div>

            {/* Clean Unboxed Architectural Metric Ribbon (Lets 3D background breathe) */}
            <dl className="mt-8 grid max-w-md grid-cols-3 divide-x divide-ink/12 border-t border-ink/12 pt-5 sm:mt-11 sm:pt-6 rtl:divide-x-reverse">
              <div className="pe-3 sm:pe-4">
                <dt className="truncate text-[10.5px] font-semibold tracking-[0.1em] text-stone sm:text-[11px]">
                  {shopLabel}
                </dt>
                <dd className="mt-1 font-display text-[1.65rem] font-medium leading-none tabular-nums text-ink sm:text-3xl md:text-4xl">
                  {totalProductsCount}+
                </dd>
              </div>
              <div className="px-3 sm:px-4">
                <dt className="truncate text-[10.5px] font-semibold tracking-[0.1em] text-stone sm:text-[11px]">
                  {categoriesLabel}
                </dt>
                <dd className="mt-1 font-display text-[1.65rem] font-medium leading-none tabular-nums text-ink sm:text-3xl md:text-4xl">
                  {categoriesCount}+
                </dd>
              </div>
              <div className="ps-3 sm:ps-4">
                <dt className="truncate text-[10.5px] font-semibold tracking-[0.1em] text-stone sm:text-[11px]">
                  {studio3dLabel}
                </dt>
                <dd className="mt-1 font-display text-[1.65rem] font-medium leading-none tabular-nums text-clay sm:text-3xl md:text-4xl">
                  360°
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive Architectural Stage — Elevated 6-col Showcase with 3D Tilt & Specular Sheen */}
          <div className="lg:col-span-6">
            <Tilt3DSurface intensity={4.2} radiusClassName="rounded-[28px]">
              <HeroStage
                heroImage={heroImage}
                heroAlt={title}
                storeName={storeName}
                spotlight={spotlight}
              />
            </Tilt3DSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
