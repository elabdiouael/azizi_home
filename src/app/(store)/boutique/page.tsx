import Link from "next/link";
import type { Metadata } from "next";
import { getDict } from "@/lib/lang";
import { getCategoriesWithCounts, searchProducts } from "@/lib/data";
import { ProductCard } from "@/components/cards/product-card";
import { AtelierButton } from "@/components/ui/button";
import { MobileFilterSheet } from "@/components/store/mobile-filter-sheet";
import { toCard } from "@/lib/card";
import { AutoSubmitSelect } from "@/components/store/auto-submit-select";
import { loc, t } from "@/lib/i18n";

export const metadata: Metadata = { title: "Boutique" };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const q = str(sp.q).trim();
  const cat = str(sp.cat);
  const sort = str(sp.sort) || "newest";
  const min = str(sp.min);
  const max = str(sp.max);
  const promo = str(sp.promo) === "1";
  const instock = str(sp.instock) === "1";
  const page = Number(str(sp.page)) || 1;

  const [{ lang, dict }, categories, result] = await Promise.all([
    getDict(),
    getCategoriesWithCounts(),
    searchProducts({
      q: q || undefined,
      cat: cat || undefined,
      sort,
      min: min ? Number(min) : undefined,
      max: max ? Number(max) : undefined,
      promo,
      instock,
      page,
    }),
  ]);

  const current = categories.find((c) => c.slug === cat);
  const title = current ? loc(current, "name", lang) : q ? `« ${q} »` : promo ? dict.sale : dict.shop;

  const buildHref = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const base: Record<string, string | undefined> = {
      q: q || undefined,
      cat: cat || undefined,
      sort: sort !== "newest" ? sort : undefined,
      min: min || undefined,
      max: max || undefined,
      promo: promo ? "1" : undefined,
      instock: instock ? "1" : undefined,
    };
    for (const [k, v] of Object.entries({ ...base, ...patch })) if (v) params.set(k, v);
    const s = params.toString();
    return `/boutique${s ? `?${s}` : ""}`;
  };

  const filters = (
    <form action="/boutique" className="space-y-8">
      {q && <input type="hidden" name="q" value={q} />}
      {sort !== "newest" && <input type="hidden" name="sort" value={sort} />}
      <div>
        <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-clay">{dict.categories}</p>
        <ul className="divide-y divide-ink/8 border-y border-ink/10">
          <li>
            <Link
              href={buildHref({ cat: undefined, page: undefined })}
              className={`flex items-center justify-between px-3 py-2.5 text-sm transition-colors duration-250 hover:bg-ink hover:text-cream ${
                !cat ? "bg-ink font-semibold text-cream" : "bg-paper/60 text-ink"
              }`}
            >
              {dict.allCategories}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={buildHref({ cat: c.slug, page: undefined })}
                className={`group/fl flex items-center justify-between px-3 py-2.5 text-sm transition-colors duration-250 hover:bg-ink hover:text-cream ${
                  cat === c.slug ? "bg-ink font-semibold text-cream" : "bg-paper/60 text-ink"
                }`}
              >
                <span>{loc(c, "name", lang)}</span>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    cat === c.slug ? "text-brass" : "text-stone group-hover/fl:text-brass"
                  }`}
                >
                  {c.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {cat && <input type="hidden" name="cat" value={cat} />}
      </div>
      <div>
        <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-clay">{dict.priceRange} (DH)</p>
        <div className="flex items-center gap-2">
          <input name="min" type="number" min={0} defaultValue={min} placeholder={dict.min} className="field py-2 text-sm" />
          <span className="text-stone">–</span>
          <input name="max" type="number" min={0} defaultValue={max} placeholder={dict.max} className="field py-2 text-sm" />
        </div>
      </div>
      <div className="space-y-3">
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="promo" value="1" defaultChecked={promo} className="size-4 accent-clay" />
          {dict.onlyPromo}
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" name="instock" value="1" defaultChecked={instock} className="size-4 accent-clay" />
          {dict.inStockOnly}
        </label>
      </div>
      <div className="flex gap-2">
        <AtelierButton type="submit" variant="primary" size="sm" className="flex-1">
          {dict.apply}
        </AtelierButton>
        <AtelierButton href="/boutique" variant="outline" size="sm">
          {dict.reset}
        </AtelierButton>
      </div>
    </form>
  );

  return (
    <div className="container-x pb-8 pt-6 md:pt-12">
      <nav className="mb-5 text-xs text-stone">
        <Link href="/" className="hover:text-ink">{dict.home}</Link>
        <span className="mx-2">/</span>
        <Link href="/boutique" className="hover:text-ink">{dict.shop}</Link>
        {current && (
          <>
            <span className="mx-2">/</span>
            <span className="text-ink">{loc(current, "name", lang)}</span>
          </>
        )}
      </nav>

      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-6 md:mb-10 md:pb-8">
        <div>
          <h1 className="font-display text-4xl font-medium sm:text-5xl md:text-6xl">{title}</h1>
          {current && loc(current, "description", lang) && (
            <p className="mt-2.5 max-w-xl text-sm text-ink-soft md:text-base">{loc(current, "description", lang)}</p>
          )}
          <p className="mt-2 text-sm text-stone">{t(dict, "results", { n: result.total })}</p>
        </div>
        <form action="/boutique" className="flex items-center gap-2">
          {Object.entries({ q, cat, min, max, promo: promo ? "1" : "", instock: instock ? "1" : "" })
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <label htmlFor="sort" className="text-sm text-stone">{dict.sortBy}</label>
          <AutoSubmitSelect
            id="sort"
            name="sort"
            defaultValue={sort}
            options={[
              { value: "newest", label: dict.sortNewest },
              { value: "price-asc", label: dict.sortPriceAsc },
              { value: "price-desc", label: dict.sortPriceDesc },
              { value: "name", label: dict.sortName },
            ]}
          />
        </form>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{filters}</div>
        </aside>

        <MobileFilterSheet
          categories={categories.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            nameAr: c.nameAr,
            count: c.count,
          }))}
          activeCat={cat}
          q={q}
          sort={sort}
          min={min}
          max={max}
          promo={promo}
          instock={instock}
        />

        <div className="min-w-0">
          {result.items.length === 0 ? (
            <div className="border border-ink/12 bg-paper p-16 text-center">
              <p className="text-ink-soft">{dict.noProducts}</p>
              <div className="mt-6">
                <AtelierButton href="/boutique" variant="primary" size="md">
                  {dict.reset}
                </AtelierButton>
              </div>
            </div>
          ) : (
            <div className="grid animate-fade-up grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:gap-6">
              {result.items.map((p, i) => (
                <ProductCard key={p.id} product={toCard(p)} priority={i < 3} />
              ))}
            </div>
          )}

          {result.pages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-2 md:mt-14">
              {result.page > 1 && (
                <AtelierButton href={buildHref({ page: String(result.page - 1) })} variant="outline" size="sm">
                  {dict.previous}
                </AtelierButton>
              )}
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={buildHref({ page: n > 1 ? String(n) : undefined })}
                  className={`grid size-10 place-items-center border font-mono text-sm font-semibold tabular-nums transition-all duration-250 active:scale-95 ${
                    n === result.page
                      ? "border-ink bg-ink text-cream"
                      : "border-ink/14 bg-paper text-ink hover:border-ink hover:bg-ink hover:text-cream"
                  }`}
                >
                  {n}
                </Link>
              ))}
              {result.page < result.pages && (
                <AtelierButton href={buildHref({ page: String(result.page + 1) })} variant="outline" size="sm">
                  {dict.next}
                </AtelierButton>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
