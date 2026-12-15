import Link from "next/link";
import { ArrowRight, ArrowLeft, Truck, HandCoins, ShieldCheck, Headset } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { getDict } from "@/lib/lang";
import { getSettings } from "@/lib/settings";
import { getCategoriesWithCounts, getFeaturedProducts, getNewProducts } from "@/lib/data";
import { ProductCard } from "@/components/store/product-card";
import { HeroStage } from "@/components/store/hero-stage";
import { ShowroomReels } from "@/components/store/showroom-reels";
import { Reveal } from "@/components/motion/reveal";
import { toCard } from "@/lib/card";
import { SmartImage } from "@/components/smart-image";
import { loc } from "@/lib/i18n";

function SectionHead({
  eyebrow,
  title,
  sub,
  href,
  cta,
  rtl,
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
  rtl?: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-14">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="eyebrow mb-3 flex items-center gap-3 md:mb-4">
            <span className="h-px w-8 bg-clay/60" />
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[2.25rem] font-medium leading-[1.02] tracking-tight sm:text-5xl md:text-6xl">
          {title}
        </h2>
        {sub && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-soft md:mt-4">{sub}</p>}
      </div>
      {href && cta && (
        <Link
          href={href}
          className="group inline-flex items-center gap-3 rounded-full border border-ink/15 py-2 ps-5 pe-2 text-sm font-semibold transition hover:border-ink hover:bg-ink hover:text-cream active:scale-95"
        >
          {cta}
          <span className="grid size-8 place-items-center rounded-full bg-ink text-cream transition group-hover:bg-clay">
            <Arrow className="size-3.5 transition group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </span>
        </Link>
      )}
    </div>
  );
}

export default async function HomePage() {
  const [{ lang, dict }, s, categories, featured, fresh] = await Promise.all([
    getDict(),
    getSettings(),
    getCategoriesWithCounts(),
    getFeaturedProducts(8),
    getNewProducts(8),
  ]);
  const rtl = lang === "ar";
  const Arrow = rtl ? ArrowLeft : ArrowRight;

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

  return (
    <>
      {/* HERO with interactive Photos / Vidéo / Studio 3D Stage */}
      <section className="relative isolate overflow-x-clip">
        <div className="container-x grid grid-cols-1 items-center gap-7 pb-12 pt-4 md:gap-14 md:pt-12 lg:grid-cols-[1.02fr_1fr] lg:gap-16 lg:pb-24">
          <div className="order-2 min-w-0 animate-fade-up lg:order-1">
            <p className="eyebrow mb-3 flex items-center gap-3 md:mb-5">
              <span className="h-px w-8 bg-clay" />
              {loc(s, "heroEyebrow", lang)}
            </p>
            <h1 className="text-balance font-display text-[2.45rem] font-medium leading-[0.98] tracking-[-0.02em] sm:text-6xl xl:text-[5.5rem]">
              {loc(s, "heroTitle", lang)}
            </h1>
            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-ink-soft md:mt-7 md:text-lg">
              {loc(s, "heroSubtitle", lang)}
            </p>
            <div className="mt-5 flex flex-row gap-2.5 sm:mt-9 sm:gap-3">
              <Link
                href="/boutique"
                className="btn btn-primary group flex-1 px-5 py-3.5 shadow-lg shadow-ink/15 active:scale-[0.98] sm:flex-none sm:px-8 sm:py-4"
              >
                {dict.shopNow}{" "}
                <Arrow className="size-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </Link>
              {categories[0] && (
                <Link
                  href={`/boutique?cat=${categories[0].slug}`}
                  className="btn btn-outline min-w-0 px-4 py-3.5 active:scale-[0.98] sm:px-8 sm:py-4"
                >
                  <span className="truncate">{loc(categories[0], "name", lang)}</span>
                </Link>
              )}
            </div>
            <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-ink/10 pt-5 sm:mt-11 sm:flex sm:gap-12 sm:pt-6">
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                  {dict.shop}
                </dt>
                <dd className="mt-1 font-display text-3xl leading-none md:text-4xl">
                  {categories.reduce((n, c) => n + c.count, 0)}+
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                  {dict.categories}
                </dt>
                <dd className="mt-1 font-display text-3xl leading-none md:text-4xl">{categories.length}+</dd>
              </div>
              <div className="min-w-0">
                <dt className="truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-stone">
                  {dict.studio3d}
                </dt>
                <dd className="mt-1 font-display text-3xl leading-none text-clay md:text-4xl">360°</dd>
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

      {/* BENEFITS */}
      <Reveal>
        <section className="border-y border-ink/8 bg-white/45">
          <div className="container-x grid grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <div
                key={b.title}
                className={`flex flex-col items-start gap-2.5 py-6 sm:flex-row sm:items-center sm:gap-4 md:py-7 lg:px-6 ${
                  i % 2 === 1 ? "border-s border-ink/8 ps-4 sm:ps-5" : "pe-4 sm:pe-5"
                } ${i >= 2 ? "border-t border-ink/8 lg:border-t-0" : ""} ${i === 2 ? "lg:border-s lg:ps-6" : ""} ${
                  i === 0 ? "lg:ps-0" : ""
                }`}
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-full border border-clay/20 bg-linen/70 text-clay md:size-11">
                  <b.icon className="size-[18px]" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-[13px] font-semibold leading-snug md:text-[13.5px]">{b.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-stone">{b.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* SHOWROOM VIDEO REELS (Swipeable mobile-first vertical showcase) */}
      {reelCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-16 md:pt-24">
            <SectionHead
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

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHead
              eyebrow={dict.categories}
              title={dict.shopByCategory}
              sub={dict.shopByCategorySub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:scroll-px-0 md:grid-cols-3 md:gap-4 md:px-0 lg:grid-cols-4 lg:gap-5">
              {categories.slice(0, 8).map((c, i) => (
                <Link
                  key={c.id}
                  href={`/boutique?cat=${c.slug}`}
                  className="group relative w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-auto"
                >
                  <div
                    className={`relative aspect-[3/4] overflow-hidden bg-linen ${
                      i % 4 === 0 || i % 4 === 3
                        ? "rounded-b-[1.5rem] rounded-t-[50%_37.5%]"
                        : "rounded-[1.5rem]"
                    }`}
                  >
                    <SmartImage
                      src={c.image}
                      alt={c.name}
                      label={c.name}
                      className="absolute inset-0 size-full transition duration-[1100ms] ease-[var(--ease-soft)] group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/15 to-transparent transition duration-500 group-hover:from-ink/88" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-cream md:p-5">
                      <div className="min-w-0">
                        <p className="font-display text-2xl font-medium leading-tight md:text-[1.75rem]">
                          {loc(c, "name", lang)}
                        </p>
                        <p className="mt-1 text-xs font-medium text-cream/80">
                          {c.count} {dict.products}
                        </p>
                      </div>
                      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-cream/35 transition duration-300 group-hover:border-cream group-hover:bg-cream group-hover:text-ink">
                        <Arrow className="size-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* FEATURED */}
      {featuredCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHead
              eyebrow={s.storeName}
              title={dict.featured}
              sub={dict.featuredSub}
              href="/boutique"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
              {featuredCards.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* PROMO (clean typography, zero pulsing dots) */}
      {loc(s, "promoTitle", lang) && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink text-cream shadow-xl shadow-ink/12">
              <div aria-hidden className="absolute -start-24 -top-24 -z-10 size-72 rounded-full border border-cream/10" />
              <div aria-hidden className="absolute -start-12 -top-12 -z-10 size-72 rounded-full border border-cream/5" />
              <div className="grid items-stretch md:grid-cols-2">
                <div className="relative z-10 flex flex-col justify-center p-7 py-12 md:p-14 lg:p-20">
                  <span className="mb-5 inline-flex w-fit items-center rounded-full bg-clay px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-widest text-white">
                    {dict.promoBadge}
                  </span>
                  <h2 className="font-display text-4xl font-medium leading-[1.05] md:text-6xl">
                    {loc(s, "promoTitle", lang)}
                  </h2>
                  <p className="mt-4 max-w-md text-cream/75 md:mt-5">{loc(s, "promoText", lang)}</p>
                  <Link
                    href={s.promoLink || "/boutique"}
                    className="btn group mt-8 w-fit bg-cream px-8 py-4 text-ink hover:bg-clay hover:text-white active:scale-95"
                  >
                    {dict.promoCta} <Arrow className="size-4" />
                  </Link>
                </div>
                <div className="relative min-h-68 md:min-h-[28rem]">
                  <SmartImage
                    src={s.promoImage}
                    alt={loc(s, "promoTitle", lang)}
                    label={s.storeName}
                    className="absolute inset-0 size-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/15 to-transparent md:via-transparent rtl:bg-gradient-to-l" />
                </div>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* NEW ARRIVALS */}
      {freshCards.length > 0 && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <SectionHead
              eyebrow={dict.new}
              title={dict.newArrivals}
              sub={dict.newArrivalsSub}
              href="/boutique?sort=newest"
              cta={dict.viewAll}
              rtl={rtl}
            />
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-9 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
              {freshCards.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* ABOUT */}
      <Reveal>
        <section className="container-x pt-18 md:pt-28">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
            <div className="relative order-2 lg:order-1">
              <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2rem] rounded-t-[50%_40%] bg-linen sm:aspect-square sm:rounded-[2rem]">
                <SmartImage
                  src={s.aboutImage}
                  alt={loc(s, "aboutTitle", lang)}
                  label={s.storeName}
                  className="absolute inset-0 size-full"
                />
              </div>
              <div className="absolute -bottom-6 -end-2 hidden rounded-2xl bg-clay p-6 text-white shadow-xl sm:block md:-end-6">
                <p className="font-display text-5xl leading-none">100%</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-white/85">
                  {dict.benefitQuality}
                </p>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="eyebrow mb-4">{dict.about}</p>
              <h2 className="text-balance font-display text-[2.4rem] font-medium leading-[1.02] tracking-tight md:text-6xl">
                {loc(s, "aboutTitle", lang)}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-ink-soft md:mt-6 md:text-lg">
                {loc(s, "aboutText", lang)}
              </p>
              <ul className="mt-7 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-ink/10 pt-7">
                {benefits.map((b) => (
                  <li key={b.title} className="flex items-center gap-3 text-sm font-medium">
                    <b.icon className="size-4 shrink-0 text-clay" strokeWidth={1.75} />
                    {b.title}
                  </li>
                ))}
              </ul>
              <Link href="/a-propos" className="btn btn-outline mt-8 active:scale-95">
                {dict.discoverMore} <Arrow className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* INSTAGRAM */}
      {s.instagram && (
        <Reveal>
          <section className="container-x pt-18 md:pt-28">
            <div className="relative isolate flex flex-col items-center overflow-hidden rounded-[2rem] border border-ink/10 bg-linen/60 px-6 py-14 text-center md:py-20">
              <div
                aria-hidden
                className="absolute left-1/2 top-full -z-10 size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/25"
              />
              <div
                aria-hidden
                className="absolute left-1/2 top-full -z-10 size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brass/20"
              />
              <div className="grid size-14 place-items-center rounded-full bg-ink text-cream">
                <Instagram className="size-6" />
              </div>
              <h2 className="mt-6 font-display text-[2.4rem] font-medium leading-none tracking-tight md:text-6xl">
                {dict.followUs}
              </h2>
              <p className="mt-3 max-w-md text-ink-soft">{dict.followUsSub}</p>
              <a
                href={s.instagram}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary mt-7 active:scale-95"
                dir="ltr"
              >
                @{s.instagram.replace(/\/$/, "").split("/").pop()}
              </a>
            </div>
          </section>
        </Reveal>
      )}
    </>
  );
}
