"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useStore } from "./store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";

type CatChip = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  count: number;
};

export function MobileFilterSheet({
  categories,
  activeCat,
  q,
  sort,
  min,
  max,
  promo,
  instock,
}: {
  categories: CatChip[];
  activeCat: string;
  q: string;
  sort: string;
  min: string;
  max: string;
  promo: boolean;
  instock: boolean;
}) {
  const { lang, dict } = useStore();
  const [open, setOpen] = useState(false);
  const { rendered, exiting } = useAnimatedPresence(open, 250);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeFilters = [min, max, promo ? "1" : "", instock ? "1" : ""].filter(Boolean).length;

  const chipHref = (slug?: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (slug) params.set("cat", slug);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (min) params.set("min", min);
    if (max) params.set("max", max);
    if (promo) params.set("promo", "1");
    if (instock) params.set("instock", "1");
    const s = params.toString();
    return `/boutique${s ? `?${s}` : ""}`;
  };

  return (
    <div className="min-w-0 space-y-3 lg:hidden">
      {/* Horizontal category quick chips + Filter Sheet trigger */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-semibold text-ink shadow-xs transition active:scale-95"
        >
          <SlidersHorizontal className="size-3.5 text-clay" />
          <span>{dict.filters}</span>
          {activeFilters > 0 && (
            <span className="grid size-5 place-items-center rounded-full bg-clay text-[10px] font-bold text-white">
              {activeFilters}
            </span>
          )}
        </button>

        <div className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto py-0.5">
          <Link
            href={chipHref(undefined)}
            className={`inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
              !activeCat
                ? "bg-ink text-cream shadow-xs"
                : "border border-ink/12 bg-white/80 text-ink-soft hover:border-ink/30"
            }`}
          >
            {dict.allCategories}
          </Link>
          {categories.map((c) => {
            const label = lang === "ar" && c.nameAr ? c.nameAr : c.name;
            const active = activeCat === c.slug;
            return (
              <Link
                key={c.id}
                href={chipHref(c.slug)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
                  active
                    ? "bg-clay text-white shadow-xs"
                    : "border border-ink/12 bg-white/80 text-ink-soft hover:border-ink/30"
                }`}
              >
                <span>{label}</span>
                <span className={active ? "text-white/80" : "text-stone"}>{c.count}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Animated Slide-Up Filter Bottom Sheet */}
      {rendered && (
        <div className="fixed inset-0 z-[65] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={dict.filters}>
          <div
            onClick={() => setOpen(false)}
            className={`absolute inset-0 bg-ink/45 backdrop-blur-[2px] ${exiting ? "animate-fade-out" : "animate-fade-in"}`}
          />
          <div
            className={`relative flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-cream shadow-2xl ${
              exiting ? "animate-sheet-down" : "animate-sheet-up"
            }`}
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1.5 w-11 rounded-full bg-ink/15" />
            </div>
            <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3">
              <h2 className="font-display text-2xl font-semibold">{dict.filters}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={dict.close}
                className="grid size-10 place-items-center rounded-full hover:bg-linen active:scale-95"
              >
                <X className="size-5" />
              </button>
            </div>

            <form action="/boutique" onSubmit={() => setOpen(false)} className="flex-1 space-y-6 overflow-y-auto p-5 pb-8">
              {q && <input type="hidden" name="q" value={q} />}
              {activeCat && <input type="hidden" name="cat" value={activeCat} />}
              {sort !== "newest" && <input type="hidden" name="sort" value={sort} />}

              <div>
                <p className="eyebrow mb-3 text-ink">{dict.priceRange} (DH)</p>
                <div className="flex items-center gap-2.5">
                  <input
                    name="min"
                    type="number"
                    min={0}
                    defaultValue={min}
                    placeholder={dict.min}
                    className="field py-2.5 text-sm"
                  />
                  <span className="text-stone">–</span>
                  <input
                    name="max"
                    type="number"
                    min={0}
                    defaultValue={max}
                    placeholder={dict.max}
                    className="field py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-ink/10 bg-white/80 px-4 text-sm font-medium">
                  <input type="checkbox" name="promo" value="1" defaultChecked={promo} className="size-4 accent-clay" />
                  {dict.onlyPromo}
                </label>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-ink/10 bg-white/80 px-4 text-sm font-medium">
                  <input type="checkbox" name="instock" value="1" defaultChecked={instock} className="size-4 accent-clay" />
                  {dict.inStockOnly}
                </label>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button type="submit" className="btn btn-primary min-h-[46px] flex-1 py-3">
                  {dict.apply}
                </button>
                <Link
                  href="/boutique"
                  onClick={() => setOpen(false)}
                  className="btn btn-outline min-h-[46px] py-3"
                >
                  {dict.reset}
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
