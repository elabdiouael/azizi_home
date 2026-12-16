import { Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { getCategoriesWithCounts, getFeaturedProducts, getNewProducts } from "@/lib/data";
import { ProductCard } from "@/components/cards/product-card";
import { CategoryCard } from "@/components/cards/category-card";
import { BenefitCard } from "@/components/cards/benefit-card";
import { AtelierButton } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { EditorialPromoBanner } from "@/components/ui/editorial-promo-banner";
import { AtelierStorySection } from "@/components/ui/atelier-story-section";
import { SocialGalleryBanner } from "@/components/ui/social-gallery-banner";
import { HeroStage } from "@/components/store/hero-stage";
import { ShowroomReels } from "@/components/store/showroom-reels";
import { Reveal } from "@/components/motion/reveal";
import { toCard } from "@/lib/card";
import { loc } from "@/lib/i18n";

export default async function HomePage() {
  const [{ lang, dict }, s, categories, featured, fresh] = await Promise.all([
    getDict(),
    getSettings(),
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    getNewProducts(8),
  ]);
  const rtl = lang === "ar";

  const benefits = [
    { icon: Truck, title: dict.benefitDelivery, sub: dict.benefitDeliverySub },
    { icon: HandCoins, title: dict.benefitCod, sub: dict.benefitCodSub },
    { icon: ShieldCheck, title: dict.benefitQuality, sub: dict.benefitQualitySub },
    { icon: Headset, title: dict.benefitSupport, sub: dict.benefitSupportSub },
  ];

  const featuredCards = featured.map(toCard);
  const freshCards = fresh.map(toCard);
  const seenIds = new Set<number>();
  const reelCards = [...featuredCards, ...freshCards].filter((p) => {
    if (!p.videoUrl || seenIds.has(p.id)) return false;
    seenIds.add(p.id);
    return true;
  });

  const totalProductsCount = categories.reduce((n, c) => n + c.count, 0);

  return (
    <>
      {/* HERO — Architectural Split Stage with Photos / Video / 3D Studio */}
      <section className="relative isolate overflow-x-clip">
        <div className="container-x grid grid-cols-1 items-center gap-8 pb-14 pt-6 md:gap-14 md:pt-12 lg:grid-cols-[1.04fr_1fr] lg:gap-16 lg:pb-24">
          <div className="order-2 min-w-0 animate-fade-up lg:order-1">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-clay md:mb-6">
              <span aria-hidden="true" className="h-px w-10 bg-clay" />
              <span>{loc(s, "heroEyebrow", lang)}</span>
            </div>

            <h1 className="text-balance font-display text-[2.6rem] font-medium leading-[0.96] tracking-[-0.02em] text-ink sm:text-6xl xl:text-[5.25rem]">
              {loc(s, "heroTitle", lang)}
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft md:mt-7 md:text-[17px]">
              {loc(s, "heroSubtitle", lang)}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-10">
              <AtelierButton href="/boutique" variant="primary" size="lg" arrow rtl={rtl}>
                {dict.shopNow}
              </AtelierButton>
              {categories[0] && (
                <AtelierButton
                  href={`/boutique?cat=${categories[0].slug}`}
                  variant="outline"
                  size="lg"
                >
                  {loc(categories[0], "name", lang)}
                </AtelierButton>
              )}
            </div>

            {/* Architectural Metric Strip with subtle hover highlight per stat */}
            <dl className="mt-9 grid grid-cols-3 gap-px border border-ink/12 bg-ink/12 sm:mt-12">
              <div className="group/stat bg-paper px-4 py-4 transition-colors duration-300 hover:bg-ink hover:text-cream">
                <dt className="truncate text-[11px] font-semibold tracking-[0.12em] text-stone transition-colors duration-300 group-hover/stat:text-cream/70">
                  {dict.shop}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-medium leading-none tabular-nums md:text-4xl">
                  {totalProductsCount}+
                </dd>
              </div>
              <div className="group/stat bg-paper px-4 py-4 transition-colors duration-300 hover:bg-ink hover:text-cream">
                <dt className="truncate text-[11px] font-semibold tracking-[0.12em] text-stone transition-colors duration-300 group-hover/stat:text-cream/70">
                  {dict.categories}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-medium leading-none tabular-nums md:text-4xl">
                  {categories.length}+
                </dd>
              </div>
              <div className="group/stat bg-paper px-4 py-4 transition-colors duration-300 hover:bg-ink hover:text-cream">
                <dt className="truncate text-[11px] font-semibold tracking-[0.12em] text-stone transition-colors duration-300 group-hover/stat:text-cream/70">
                  {dict.studio3d}
                </dt>
                <dd className="mt-1.5 font-display text-3xl font-medium leading-none tabular-nums text-clay transition-colors duration-300 group-hover/stat:text-brass md:text-4xl">
                  360°
                </dd>
              </div>
            </dl>
          </div>

          <div className="order-1 lg:order-2">
            <HeroStage
              heroImage={s.heroImage}
              heroAlt={loc(s, "heroTitle", lang)}
              storeName={s.storeName}
              spotlight={featuredCards[0] ?? null}
            />
          </div>
        </div>
      </section>

      {/* SERVICE PILLARS — Hover-inverting architectural grid */}
      <Reveal>
        <section className="border-y border-ink/12 bg-ink/12">
          <div className="container-x !px-0 md:!px-9">
            <div className="grid grid-cols-2 gap-px border-x border-ink/12 bg-ink/12 lg:grid-cols-4">
              {benefits.map((b, i) => (
                <BenefitCard key={b.title} index={i} icon={b.icon} title={b.title} sub={b.sub} />
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* SHOWROOM VIDEO REELS */}
      {reelCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-24">
            <SectionHeader
              index="01"
              eyebrow={dict.livePreview}
              title={dict.showroomReels}
              sub={dict.showroomReelsSub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <ShowroomReels products={reelCards} />
          </section>
        </Reveal>
      )}

      {/* COLLECTIONS / CATEGORIES */}
      {categories.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHeader
              index="02"
              eyebrow={dict.categories}
              title={dict.shopByCategory}
              sub={dict.shopByCategorySub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:scroll-px-0 md:grid-cols-3 md:gap-5 md:px-0 lg:grid-cols-4 lg:gap-6">
              {categories.slice(0, 8).map((c, i) => (
                <CategoryCard
                  key={c.id}
                  index={i}
                  slug={c.slug}
                  name={loc(c, "name", lang)}
                  rawName={c.name}
                  image={c.image}
                  count={c.count}
                  productsLabel={dict.products}
                  ctaLabel={dict.discoverMore}
                  rtl={rtl}
                />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* FEATURED COLLECTION */}
      {featuredCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHeader
              index="03"
              eyebrow={s.storeName}
              title={dict.featured}
              sub={dict.featuredSub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {featuredCards.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* EDITORIAL CAMPAIGN PROMO */}
      {loc(s, "promoTitle", lang) && (
        <Reveal>
          <EditorialPromoBanner
            eyebrow={dict.promoBadge}
            title={loc(s, "promoTitle", lang)}
            text={loc(s, "promoText", lang)}
            cta={dict.promoCta}
            href={s.promoLink || "/boutique"}
            image={s.promoImage}
            storeName={s.storeName}
            rtl={rtl}
          />
        </Reveal>
      )}

      {/* NEW ARRIVALS */}
      {freshCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHeader
              index="04"
              eyebrow={dict.new}
              title={dict.newArrivals}
              sub={dict.newArrivalsSub}
              href="/boutique?sort=newest"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {freshCards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* ATELIER STORY */}
      <Reveal>
        <AtelierStorySection
          eyebrow={dict.about}
          title={loc(s, "aboutTitle", lang)}
          text={loc(s, "aboutText", lang)}
          image={s.aboutImage}
          storeName={s.storeName}
          qualityLabel={dict.benefitQuality}
          ctaLabel={dict.discoverMore}
          pillars={benefits}
          rtl={rtl}
        />
      </Reveal>

      {/* INSTAGRAM COMMUNITY */}
      {s.instagram && (
        <Reveal>
          <SocialGalleryBanner
            instagramUrl={s.instagram}
            title={dict.followUs}
            subtitle={dict.followUsSub}
            rtl={rtl}
          />
        </Reveal>
      )}
    </>
  );
}
