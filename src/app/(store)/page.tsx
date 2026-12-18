import { Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { getCategoriesWithCounts, getFeaturedProducts, getNewProducts } from "@/lib/data";
import { EditorialHero } from "@/components/landing/editorial-hero";
import { ScrollChoreography } from "@/components/animations/ScrollChoreography";
import { NightHeading } from "@/components/home/night-heading";
import { PromiseSeal } from "@/components/home/promise-seal";
import { DoorGallery } from "@/components/home/door-gallery";
import { Vitrine } from "@/components/home/vitrine";
import { PromoAffiche } from "@/components/home/promo-affiche";
import { ReelsCinema } from "@/components/home/reels-cinema";
import { TagRail } from "@/components/home/tag-rail";
import { AtelierCarnet } from "@/components/home/atelier-carnet";
import { ZelligeWall } from "@/components/home/zellige-wall";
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
  const wallImages = Array.from(new Set([...featuredCards, ...freshCards].flatMap((p) => p.images.slice(0, 2)))).slice(0, 10);

  const totalProductsCount = categories.reduce((n, c) => n + c.count, 0);
  const doors = categories.map((c) => ({ id: c.id, slug: c.slug, name: loc(c, "name", lang), image: c.image, count: c.count }));
  const promoTitle = loc(s, "promoTitle", lang);

  return (
    <div className="home-night text-cream">
      <div aria-hidden="true" className="home-night-bg" />

      {/* 1. live 3D hero (unchanged) */}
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
        shopLabel={dict.products}
        categoriesLabel={dict.categories}
        studio3dLabel={dict.studio3d}
        liveLabel={dict.heroLive}
        dragHint={dict.heroDragHint}
        tickerItems={[
          ...featuredCards.slice(0, 5).map((p) => ({
            label: rtl && p.nameAr ? p.nameAr : p.name,
            price: p.price,
            href: `/produit/${p.slug}`,
          })),
          { label: dict.benefitDelivery },
          { label: dict.benefitCod },
        ]}
        rtl={rtl}
      />

      {/* 2. Le Sceau: the four promises around a turning gold seal */}
      <PromiseSeal items={benefits} storeName={s.storeName} rtl={rtl} />

      {/* 3. Les Portes: categories as riad doors that open */}
      {doors.length > 0 && (
        <ScrollChoreography optimizeBelowFold>
          <section className="container-x pt-24 md:pt-36">
            <NightHeading title={dict.shopByCategory} sub={dict.shopByCategorySub} href="/boutique" cta={dict.viewAll} rtl={rtl} />
            <DoorGallery categories={doors} productsLabel={dict.products} />
          </section>
        </ScrollChoreography>
      )}

      {/* 4. La Vitrine: a lit stage with a column of tickets */}
      {featuredCards.length > 0 && (
        <ScrollChoreography optimizeBelowFold>
          <section className="container-x pt-24 md:pt-36">
            <NightHeading title={dict.featured} sub={dict.featuredSub} href="/boutique" cta={dict.viewAll} rtl={rtl} />
            <Vitrine products={featuredCards} label={dict.featured} />
          </section>
        </ScrollChoreography>
      )}

      {/* 5. L'Affiche: the one ivory room, the arch opens as you scroll */}
      {promoTitle && (
        <PromoAffiche
          badge={dict.promoBadge}
          title={promoTitle}
          text={loc(s, "promoText", lang)}
          cta={dict.promoCta}
          href={s.promoLink || "/boutique"}
          image={s.promoImage || featuredCards[1]?.images[0] || null}
          rtl={rtl}
        />
      )}

      {/* 6. Le Cinéma: showroom videos on a film strip */}
      {reelCards.length > 0 && (
        <ScrollChoreography optimizeBelowFold>
          <section className="container-x pt-24 md:pt-36">
            <NightHeading title={dict.showroomReels} sub={dict.showroomReelsSub} href="/boutique" cta={dict.viewAll} rtl={rtl} />
            <ReelsCinema products={reelCards} />
          </section>
        </ScrollChoreography>
      )}

      {/* 7. Les Étiquettes: new pieces hanging from a brass rail */}
      {freshCards.length > 0 && (
        <section className="container-x pt-24 md:pt-36">
          <NightHeading title={dict.newArrivals} sub={dict.newArrivalsSub} href="/boutique?sort=newest" cta={dict.viewAll} rtl={rtl} />
          <TagRail products={freshCards} prevLabel={dict.previous} nextLabel={dict.next} />
        </section>
      )}

      {/* 8. Le Carnet de l'atelier */}
      <AtelierCarnet
        title={loc(s, "aboutTitle", lang)}
        text={loc(s, "aboutText", lang)}
        image={s.aboutImage || null}
        storeName={s.storeName}
        ctaLabel={dict.discoverMore}
        pillars={benefits}
        rtl={rtl}
      />

      {/* 9. Le Mur: Instagram set into a zellige wall */}
      {s.instagram && <ZelligeWall instagramUrl={s.instagram} title={dict.followUs} subtitle={dict.followUsSub} images={wallImages} />}
    </div>
  );
}
