import Link from "next/link";
import Image from "next/image";
import { Box, LayoutGrid, Sparkles } from "lucide-react";
import type { CardProduct } from "@/lib/card";
import { formatPrice } from "@/lib/format";
import { KhatamClipDef, KHATAM_CLIP_ID, KhatamGlyph } from "@/components/landing/zellige";
import { HeroMedallion } from "@/components/landing/hero-medallion/hero-medallion";

export type HeroTickerItem = { label: string; price?: number; href?: string };

/** "L'art de vivre, chez vous." → ["L'art de vivre,", "chez vous."] — second half set in gold. */
function splitTitle(title: string): [string, string] {
  const i = Math.max(title.lastIndexOf(","), title.lastIndexOf("،"));
  if (i <= 0 || i >= title.length - 1) return [title, ""];
  return [title.slice(0, i + 1), title.slice(i + 1).trim()];
}

/**
 * Midnight-navy hero card: engraved serif headline, gold accents, and a live
 * WebGL medallion (gilded khatam framing the collection photo) that leans toward
 * the visitor, spins when dragged and ripples when clicked. Below it, a "live"
 * ticker of the pieces of the moment.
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
  totalProductsCount,
  categoriesCount,
  shopLabel,
  categoriesLabel,
  studio3dLabel,
  liveLabel,
  dragHint,
  tickerItems,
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
  liveLabel: string;
  dragHint: string;
  tickerItems: HeroTickerItem[];
  rtl: boolean;
}) {
  const lang = rtl ? "ar" : "fr";
  const spotName = spotlight ? (rtl && spotlight.nameAr ? spotlight.nameAr : spotlight.name) : null;
  const [titleA, titleB] = splitTitle(title);

  return (
    <section className="container-x pt-3 md:pt-5">
      <KhatamClipDef />
      <div className="navy-hero relative isolate flex min-h-[calc(100svh-110px)] overflow-hidden rounded-[28px] text-cream shadow-[0_40px_80px_-40px_rgba(6,14,30,0.75)] sm:min-h-[640px] md:rounded-[36px] lg:min-h-[min(720px,calc(100svh-170px))]">
        {/* the whole card is the 3D scene */}
        <HeroMedallion imageUrl={heroImage || null}>
          <div className="relative h-full w-full" style={{ clipPath: `url(#${KHATAM_CLIP_ID})` }}>
            {heroImage ? (
              <Image src={heroImage} alt="" fill priority sizes="(min-width: 1024px) 30vw, 60vw" className="object-cover" />
            ) : (
              <div className="h-full w-full bg-navy" />
            )}
          </div>
        </HeroMedallion>
        {/* veil so the copy stays readable over the scene */}
        <div aria-hidden="true" className="hero-veil pointer-events-none absolute inset-0" />

        <div className="pointer-events-none relative flex w-full flex-col justify-end px-6 pb-8 pt-10 sm:px-10 lg:w-[56%] lg:justify-center lg:px-14 lg:py-14 xl:px-16">
          <div className="pointer-events-auto">
            <div className="hero-rise flex flex-wrap items-center gap-x-4 gap-y-2">
              {eyebrow && (
                <span className="inline-flex items-center rounded-full bg-gradient-to-b from-gold-light to-gold px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-navy-deep shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] rtl:text-[13px] rtl:tracking-normal">
                  {eyebrow}
                </span>
              )}
              <span className="text-[14px] text-cream/70 max-sm:hidden">{studio3dLabel} · 360°</span>
            </div>

            <h1 className="hero-rise hero-rise-2 mt-4 font-display text-[2.6rem] font-bold leading-[0.98] tracking-[-0.015em] sm:text-[4.4rem] xl:text-[5.4rem] rtl:leading-[1.2]">
              <span className="block text-cream">{titleA}</span>
              {titleB && <span className="hero-gold-text block">{titleB}</span>}
            </h1>

            <p className="hero-rise hero-rise-3 mt-4 max-w-[32rem] text-[15px] leading-[1.6] md:mt-5 text-cream/78 md:text-[17px]">
              {subtitle}
            </p>

            <ul className="hero-rise hero-rise-3 mt-6 flex flex-wrap gap-2.5 max-sm:hidden">
              <li className="hero-chip">
                <Sparkles aria-hidden="true" className="size-4 text-gold" strokeWidth={1.8} />
                <span className="tabular-nums">{totalProductsCount}</span> {shopLabel}
              </li>
              <li className="hero-chip">
                <LayoutGrid aria-hidden="true" className="size-4 text-gold" strokeWidth={1.8} />
                <span className="tabular-nums">{categoriesCount}</span> {categoriesLabel}
              </li>
              <li className="hero-chip">
                <Box aria-hidden="true" className="size-4 text-gold" strokeWidth={1.8} />
                {studio3dLabel}
              </li>
            </ul>

            <div className="hero-rise hero-rise-4 mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
              <Link
                href="/boutique"
                className="inline-flex h-12 items-center rounded-full bg-gradient-to-b from-gold-light to-gold px-5 sm:h-13 sm:px-7 text-[15px] font-bold text-navy-deep shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_16px_32px_-16px_rgba(212,175,90,0.8)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_20px_40px_-14px_rgba(212,175,90,0.95)] focus-visible:outline-gold-light active:translate-y-0"
              >
                {shopNowLabel}
              </Link>
              {secondaryHref && secondaryLabel && (
                <Link
                  href={secondaryHref}
                  className="inline-flex h-12 items-center rounded-full border border-cream/25 bg-navy-deep/30 px-5 sm:h-13 sm:px-7 text-[15px] font-semibold text-cream backdrop-blur-sm transition-colors duration-200 hover:border-gold hover:text-gold-light focus-visible:outline-gold-light"
                >
                  {secondaryLabel}
                </Link>
              )}
            </div>
          </div>
        </div>

        <p className="pointer-events-none absolute bottom-5 end-8 text-[12px] text-cream/50 max-lg:hidden">{dragHint}</p>

        {spotlight && spotName && (
          <Link
            href={`/produit/${spotlight.slug}`}
            className="hero-rise hero-rise-4 absolute end-6 top-6 flex max-w-[60%] items-center gap-3 rounded-full border border-gold/30 bg-navy-deep/70 py-1.5 pe-5 ps-1.5 text-cream backdrop-blur-md transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-gold max-sm:hidden lg:end-10 lg:top-8"
          >
            {spotlight.images[0] && (
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full ring-1 ring-gold/50">
                <Image src={spotlight.images[0]} alt="" fill sizes="40px" className="object-cover" />
              </span>
            )}
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium">{spotName}</span>
              <span className="block text-[13px] font-bold tabular-nums text-gold-light">{formatPrice(spotlight.price, lang)}</span>
            </span>
          </Link>
        )}
      </div>

      {tickerItems.length > 0 && (
        <div className="hero-rise hero-rise-4 mt-4 flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-navy-deep via-navy to-navy-deep p-1.5 pe-0 text-cream shadow-[0_20px_40px_-26px_rgba(6,14,30,0.8)] md:mt-5">
          <span className="relative z-10 inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-navy-deep rtl:text-[13px] rtl:tracking-normal">
            <span aria-hidden="true" className="live-dot size-1.5 rounded-full bg-[#c0392b]" />
            {liveLabel}
          </span>
          <div className="ticker-mask min-w-0 flex-1 overflow-hidden">
            <div dir="ltr" className="ticker-track flex w-max">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 items-center">
                  {tickerItems.map((item, i) => {
                    const content = (
                      <>
                        <KhatamGlyph className="size-2.5 shrink-0 text-gold" />
                        <span dir="auto" className="whitespace-nowrap text-[14px] font-semibold">
                          {item.label}
                        </span>
                        {item.price != null && (
                          <span className="whitespace-nowrap text-[14px] font-medium tabular-nums text-gold-light">
                            {formatPrice(item.price, lang)}
                          </span>
                        )}
                      </>
                    );
                    return (
                      <li key={`${copy}-${i}`} className="px-5">
                        {item.href ? (
                          <Link
                            href={item.href}
                            tabIndex={copy === 1 ? -1 : undefined}
                            className="flex items-center gap-2.5 transition-colors hover:text-gold-light"
                          >
                            {content}
                          </Link>
                        ) : (
                          <span className="flex items-center gap-2.5 text-cream/80">{content}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
