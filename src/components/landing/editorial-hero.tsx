import Link from "next/link";
import Image from "next/image";
import type { CardProduct } from "@/lib/card";
import { formatPrice } from "@/lib/format";
import { KhatamClipDef, KHATAM_CLIP_ID, ZelligeLattice } from "@/components/landing/zellige";

/**
 * Majorelle hero: a full-bleed field of Majorelle blue, a Kufic headline, and the
 * collection photo seen through a khatam — the eight-pointed star of zellige.
 * One orchestrated moment on load (the star turns into place); nothing else moves.
 */
export function EditorialHero({
  eyebrow,
  title,
  subtitle,
  shopNowLabel,
  secondaryHref,
  secondaryLabel,
  heroImage,
  spotlight,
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
  const lang = rtl ? "ar" : "fr";
  const spotName = spotlight ? (rtl && spotlight.nameAr ? spotlight.nameAr : spotlight.name) : null;

  return (
    <section className="majorelle-hero relative isolate overflow-x-clip bg-majorelle text-cream">
      <KhatamClipDef />
      <ZelligeLattice className="pointer-events-none absolute inset-y-0 end-0 -z-10 h-full w-[70%] text-cream/[0.07] md:w-[55%]" />

      <div className="container-x grid grid-cols-1 items-center gap-10 pb-16 pt-8 md:pb-24 md:pt-12 lg:grid-cols-12 lg:gap-6 lg:pb-28 lg:pt-14">
        <div className="min-w-0 lg:col-span-7">
          {eyebrow && (
            <p className="hero-rise inline-flex items-center gap-2 rounded-full bg-saffron px-3.5 py-1.5 text-[13px] font-medium text-ink">
              <span aria-hidden="true" className="khatam-dot size-2.5 bg-ink" />
              {eyebrow}
            </p>
          )}

          <h1 className="hero-rise hero-rise-2 mt-5 text-balance font-display text-[3.1rem] font-semibold leading-[0.98] tracking-[-0.01em] sm:text-[4.4rem] xl:text-[6.2rem]">
            {title}
          </h1>

          <p className="hero-rise hero-rise-3 mt-6 max-w-[34rem] text-[16px] leading-[1.65] text-cream/82 md:text-[18px]">
            {subtitle}
          </p>

          <div className="hero-rise hero-rise-4 mt-8 flex flex-wrap items-center gap-3 md:mt-10">
            <Link
              href="/boutique"
              className="inline-flex h-13 items-center rounded-full bg-saffron px-7 text-[15px] font-semibold text-ink shadow-[0_14px_30px_-14px_rgba(10,12,40,0.7)] transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-cream"
            >
              {shopNowLabel}
            </Link>
            {secondaryHref && secondaryLabel && (
              <Link
                href={secondaryHref}
                className="inline-flex h-13 items-center rounded-full border border-cream/45 px-7 text-[15px] font-medium text-cream transition-colors duration-200 hover:border-cream hover:bg-cream hover:text-majorelle focus-visible:outline-cream"
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[30rem] lg:col-span-5 lg:max-w-none">
          <div className="khatam-window relative aspect-square w-full">
            <div className="absolute inset-0" style={{ clipPath: `url(#${KHATAM_CLIP_ID})` }}>
              {heroImage ? (
                <Image src={heroImage} alt={title} fill priority sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
              ) : (
                <div className="h-full w-full bg-majorelle-deep" />
              )}
            </div>
            {/* saffron outline of the same star, offset like a glazed tile edge */}
            <svg aria-hidden="true" viewBox="0 0 1 1" className="khatam-rim pointer-events-none absolute inset-0 h-full w-full overflow-visible">
              <use href="#khatam-shape" fill="none" stroke="var(--color-saffron)" strokeWidth="0.006" />
            </svg>
          </div>

          {spotlight && spotName && (
            <Link
              href={`/produit/${spotlight.slug}`}
              className="hero-rise hero-rise-4 absolute bottom-2 start-1/2 flex max-w-[88%] -translate-x-1/2 items-center gap-3 rounded-full bg-cream py-1.5 pe-5 ps-1.5 text-ink shadow-[0_18px_40px_-18px_rgba(10,12,40,0.8)] transition-transform duration-200 hover:-translate-y-0.5 rtl:translate-x-1/2 sm:bottom-4"
            >
              {spotlight.images[0] && (
                <span className="relative size-10 shrink-0 overflow-hidden rounded-full">
                  <Image src={spotlight.images[0]} alt="" fill sizes="40px" className="object-cover" />
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-medium">{spotName}</span>
                <span className="block text-[13px] font-semibold tabular-nums text-majorelle">{formatPrice(spotlight.price, lang)}</span>
              </span>
            </Link>
          )}
        </div>
      </div>

      {/* lambrequin: the scalloped valance that edges riad galleries */}
      <div aria-hidden="true" className="lambrequin absolute inset-x-0 top-full h-[22px] md:h-[30px]" />
    </section>
  );
}
