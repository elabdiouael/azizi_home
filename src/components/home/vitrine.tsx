"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Box, Check, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import { KhatamGlyph } from "@/components/landing/zellige";
import { ProductSwatches } from "@/components/cards/product-swatches";

const DWELL_MS = 6500;

/**
 * La Vitrine: one big lit stage and a column of tickets. The stage turns to the next piece
 * on its own while the section is on screen; hovering or choosing a ticket takes over.
 */
export function Vitrine({ products, label }: { products: CardProduct[]; label: string }) {
  const { lang, dict, add, openPreview } = useStore();
  const rtl = lang === "ar";
  const items = products.slice(0, 6);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [added, setAdded] = useState(false);
  const [colors, setColors] = useState<Record<number, string | null>>({});

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = inView && !hovered && !reduced && items.length > 1;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % items.length), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [running, active, items.length]);

  if (items.length === 0) return null;
  const p = items[active];
  const name = (q: CardProduct) => (rtl && q.nameAr ? q.nameAr : q.name);
  const desc = rtl && p.descriptionAr ? p.descriptionAr : p.description;
  const off = discountPercent(p.price, p.compareAtPrice);
  const color = p.id in colors ? colors[p.id] : (p.colors[0] ?? null);
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  const addToCart = () => {
    add({ id: p.id, slug: p.slug, name: p.name, nameAr: p.nameAr, image: p.images[0], price: p.price, qty: 1, color, stock: p.stock });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div
      ref={root}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="grid gap-4 lg:grid-cols-12 lg:gap-7"
    >
      {/* stage */}
      <div className="vitrine-stage relative isolate overflow-hidden rounded-[30px] border border-gold/30 bg-navy-deep sm:min-h-[600px] lg:col-span-8 lg:min-h-[660px] lg:rounded-[38px]">
        <div className="relative aspect-[4/5] sm:absolute sm:inset-0 sm:aspect-auto">
        {items.map((q, i) => (
          <Image
            key={q.id}
            src={q.images[0]}
            alt={i === active ? name(q) : ""}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 62vw, 100vw"
            className={`-z-10 object-cover transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-soft)] ${
              i === active ? "scale-100 opacity-100" : "scale-[1.08] opacity-0"
            }`}
          />
        ))}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-deep via-navy-deep/45 to-navy-deep/10" />
        <div aria-hidden="true" className="vitrine-beam absolute inset-x-0 top-0 -z-10 h-3/4" />
        </div>

        <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3 sm:inset-x-7 sm:top-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy-deep/60 px-3.5 py-1.5 text-[12px] font-semibold text-gold-light backdrop-blur-md">
            <KhatamGlyph className="size-3 text-gold" />
            {label}
          </span>
          <span className="font-display text-[15px] tabular-nums text-cream/70" dir="ltr">
            <span className="text-gold-light">{String(active + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")}
          </span>
        </div>

        <div key={p.id} className="vitrine-copy relative -mt-28 p-5 pt-0 sm:absolute sm:inset-x-0 sm:bottom-0 sm:mt-0 sm:p-8 lg:p-10">
          {off > 0 && (
            <span className="mb-3 inline-block rounded-full bg-gradient-to-b from-gold-light to-gold px-3 py-1 text-[12.5px] font-bold tabular-nums text-navy-deep">
              -{off}%
            </span>
          )}
          <Link href={`/produit/${p.slug}`} className="block max-w-xl text-balance font-display text-[2.1rem] font-semibold leading-[1.02] text-cream transition-colors hover:text-gold-light sm:text-[2.8rem] lg:text-[3.4rem]">
            {name(p)}
          </Link>
          {desc && <p className="mt-3 line-clamp-2 max-w-lg text-[14.5px] leading-relaxed text-cream/68">{desc}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex items-baseline gap-3">
              <span className="hero-gold-text font-display text-[2rem] font-bold tabular-nums leading-none">{formatPrice(p.price, lang)}</span>
              {off > 0 && p.compareAtPrice && <span className="text-[15px] tabular-nums text-cream/45 line-through">{formatPrice(p.compareAtPrice, lang)}</span>}
            </div>
            <ProductSwatches colors={p.colors} selectedColor={color} onSelect={(c) => setColors((m) => ({ ...m, [p.id]: c }))} ariaLabel={dict.color} night />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {p.stock > 0 && (
              <button
                type="button"
                onClick={addToCart}
                className={`inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-6 text-[14px] font-bold transition-[transform,background-color] duration-300 active:scale-95 ${
                  added
                    ? "bg-olive text-white"
                    : "bg-gradient-to-b from-gold-light to-gold text-navy-deep shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_14px_28px_-14px_rgba(212,175,90,0.9)] hover:-translate-y-0.5"
                }`}
              >
                {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
                {added ? dict.added : dict.addToCart}
              </button>
            )}
            <button
              type="button"
              onClick={() => openPreview(p, "3d")}
              className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-cream/30 bg-navy-deep/40 px-5 text-[14px] font-semibold text-cream backdrop-blur-md transition-colors duration-300 hover:border-gold hover:text-gold-light"
            >
              <Box className="size-4 text-gold" />
              {dict.studio3d}
            </button>
            <Link href={`/produit/${p.slug}`} className="group/v inline-flex h-12 items-center gap-1.5 px-2 text-[13.5px] font-semibold text-gold-light hover:text-cream">
              {dict.viewFullProduct}
              <Arrow className="size-4 transition-transform duration-300 group-hover/v:translate-x-1 rtl:group-hover/v:-translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* tickets */}
      <ol className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 lg:col-span-4 lg:mx-0 lg:flex-col lg:justify-center lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0">
        {items.map((q, i) => {
          const on = i === active;
          return (
            <li key={q.id} className="w-[240px] shrink-0 snap-start lg:w-auto">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={on}
                aria-label={name(q)}
                className={`relative flex w-full cursor-pointer items-center gap-4 overflow-hidden rounded-[20px] border p-2.5 pe-4 text-start transition-[background-color,border-color,transform] duration-500 ease-[var(--ease-soft)] ${
                  on ? "border-gold/60 bg-white/[0.07] lg:-translate-x-2 rtl:lg:translate-x-2" : "border-cream/10 bg-white/[0.025] hover:border-gold/35 hover:bg-white/[0.05]"
                }`}
              >
                <span className={`relative h-[76px] w-[62px] shrink-0 overflow-hidden rounded-t-full rounded-b-[10px] ring-1 transition-[box-shadow] ${on ? "ring-gold" : "ring-gold/30"}`}>
                  <Image src={q.images[0]} alt="" fill sizes="62px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate font-display text-[1.05rem] font-semibold leading-tight ${on ? "text-cream" : "text-cream/75"}`}>{name(q)}</span>
                  <span className="mt-1 flex items-baseline gap-2 whitespace-nowrap text-[13px] tabular-nums">
                    <span className="font-bold text-gold-light">{formatPrice(q.price, lang)}</span>
                    {q.compareAtPrice && q.compareAtPrice > q.price && <span className="text-cream/40 line-through">{formatPrice(q.compareAtPrice, lang)}</span>}
                  </span>
                </span>
                <span className="font-display text-[14px] tabular-nums text-cream/30 max-lg:hidden" dir="ltr">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {on && (
                  <span
                    key={`${active}-${running}`}
                    aria-hidden="true"
                    className={`absolute bottom-0 start-0 h-[2px] bg-gradient-to-r from-gold to-gold-light rtl:bg-gradient-to-l ${running ? "vitrine-progress" : "w-full"}`}
                    style={running ? { animationDuration: `${DWELL_MS}ms` } : undefined}
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
