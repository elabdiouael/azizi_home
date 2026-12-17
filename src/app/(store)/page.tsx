import { Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { getCategoriesWithCounts, getFeaturedProducts, getNewProducts } from "@/lib/data";
import { ProductCard } from "@/components/cards/product-card";
import { BenefitCard } from "@/components/cards/benefit-card";
import { SectionHeader } from "@/components/ui/section-header";
import { EditorialPromoBanner } from "@/components/ui/editorial-promo-banner";
import { AtelierStorySection } from "@/components/ui/atelier-story-section";
import { SocialGalleryBanner } from "@/components/ui/social-gallery-banner";
import { EditorialHero } from "@/components/landing/editorial-hero";
import { CategoriesBento } from "@/components/landing/categories-bento";
import { ShowroomReels } from "@/components/store/showroom-reels";
import { ScrollChoreography } from "@/components/animations/ScrollChoreography";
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
  const bentoCategories = categories.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: loc(c, "name", lang),
    rawName: c.name,
    image: c.image,
    count: c.count,
  }));

  return (
    <>
      {/* 1. ASYMMETRIC EDITORIAL HERO OVER LIVE 3D MOROCCAN RIAD ARCHITECTURE */}
      <EditorialHero
        eyebrow={loc(s, "heroEyebrow", lang)}
        title={loc(s, "heroTitle", lang)}
        subtitle={loc(s, "heroSubtitle", lang)}
        shopNowLabel={dict.shopNow}
        secondaryHref={categories[0] ? `/boutique?cat=${categories[0].slug}` : undefined}
        secondaryLabel={categories[0] ? loc(categories[0], "name", lang) : undefined}
        heroImage={s.heroImage}
        storeName={s.storeName}
        spotlight={featuredCards[0] ?? null}
        totalProductsCount={totalProductsCount}
        categoriesCount={categories.length}
        shopLabel={dict.shop}
        categoriesLabel={dict.categories}
        studio3dLabel={dict.studio3d}
        rtl={rtl}
      />

      {/* 2. FLOATING SCULPTED SERVICE PILLARS */}
      <ScrollChoreography staggerSelector=".benefit-stagger-item">
        <section className="container-x pt-2 md:pt-4">
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <div key={b.title} className="benefit-stagger-item">
                <BenefitCard index={i} icon={b.icon} title={b.title} sub={b.sub} />
              </div>
            ))}
          </div>
        </section>
      </ScrollChoreography>

      {/* 3. ASYMMETRIC EDITORIAL BENTO LOOKBOOK — CATEGORIES */}
      {bentoCategories.length > 0 && (
        <ScrollChoreography staggerSelector=".bento-stagger-item" optimizeBelowFold>
          <section className="container-x pt-16 md:pt-24">
            <SectionHeader
              index="01"
              eyebrow={dict.categories}
              title={dict.shopByCategory}
              sub={dict.shopByCategorySub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <CategoriesBento
              categories={bentoCategories}
              productsLabel={dict.products}
              ctaLabel={dict.discoverMore}
              rtl={rtl}
            />
          </section>
        </ScrollChoreography>
      )}

      {/* 4. CURATED FEATURED COLLECTION */}
      {featuredCards.length > 0 && (
        <ScrollChoreography staggerSelector=".product-stagger-item" optimizeBelowFold>
          <section className="container-x pt-16 md:pt-28">
            <SectionHeader
              index="02"
              eyebrow={s.storeName}
              title={dict.featured}
              sub={dict.featuredSub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {featuredCards.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} />
              ))}
            </div>
          </section>
        </ScrollChoreography>
      )}

      {/* 5. EDITORIAL CAMPAIGN PROMO */}
      {loc(s, "promoTitle", lang) && (
        <ScrollChoreography optimizeBelowFold>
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
        </ScrollChoreography>
      )}

      {/* 6. LIVE SHOWROOM VIDEO REELS */}
      {reelCards.length > 0 && (
        <ScrollChoreography optimizeBelowFold>
          <section className="container-x pt-16 md:pt-28">
            <SectionHeader
              index="03"
              eyebrow={dict.livePreview}
              title={dict.showroomReels}
              sub={dict.showroomReelsSub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <ShowroomReels products={reelCards} />
          </section>
        </ScrollChoreography>
      )}

      {/* 7. NEW ARRIVALS */}
      {freshCards.length > 0 && (
        <ScrollChoreography staggerSelector=".product-stagger-item" optimizeBelowFold>
          <section className="container-x pt-16 md:pt-28">
            <SectionHeader
              index="04"
              eyebrow={dict.new}
              title={dict.newArrivals}
              sub={dict.newArrivalsSub}
              href="/boutique?sort=newest"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {freshCards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </ScrollChoreography>
      )}

      {/* 8. ATELIER STORY */}
      <ScrollChoreography optimizeBelowFold>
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
      </ScrollChoreography>

      {/* 9. INSTAGRAM COMMUNITY */}
      {s.instagram && (
        <ScrollChoreography optimizeBelowFold>
          <SocialGalleryBanner
            instagramUrl={s.instagram}
            title={dict.followUs}
            subtitle={dict.followUsSub}
            rtl={rtl}
          />
        </ScrollChoreography>
      )}
    </>
  );
}
