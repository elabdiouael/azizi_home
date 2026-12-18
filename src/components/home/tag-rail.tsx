"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { discountPercent, formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";

/**
 * Les Étiquettes: new pieces hang like paper price tags from a brass rail.
 * They swing once when the rail comes into view, and again under the pointer.
 */
export function TagRail({ products, prevLabel, nextLabel }: { products: CardProduct[]; prevLabel: string; nextLabel: string }) {
  const { lang } = useStore();
  const rtl = lang === "ar";
  const track = useRef<HTMLUListElement>(null);
  const [swing, setSwing] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSwing(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const step = (el.querySelector("li")?.getBoundingClientRect().width ?? 240) + 28;
    el.scrollBy({ left: dir * step * (rtl ? -1 : 1), behavior: "smooth" });
  };
  const Prev = rtl ? ArrowRight : ArrowLeft;
  const Next = rtl ? ArrowLeft : ArrowRight;

  return (
    <div className="relative">
      <ul
        ref={track}
        data-swing={swing ? "" : undefined}
        className="tag-rail no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-10 md:-mx-2 md:gap-7 md:scroll-px-2 md:px-2"
      >
        {products.map((p, i) => (
          <HangingTag key={p.id} product={p} index={i} />
        ))}
      </ul>
      <div className="flex justify-end gap-2 max-md:hidden">
        {[
          { dir: -1 as const, Icon: Prev, label: prevLabel },
          { dir: 1 as const, Icon: Next, label: nextLabel },
        ].map(({ dir, Icon, label }) => (
          <button
            key={dir}
            type="button"
            onClick={() => scrollBy(dir)}
            aria-label={label}
            className="grid size-12 cursor-pointer place-items-center rounded-full border border-gold/45 text-gold-light transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-gold/10 active:scale-95"
          >
            <Icon className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}

function HangingTag({ product: p, index }: { product: CardProduct; index: number }) {
  const { lang, dict, add } = useStore();
  const [added, setAdded] = useState(false);
  const name = lang === "ar" && p.nameAr ? p.nameAr : p.name;
  const off = discountPercent(p.price, p.compareAtPrice);

  const handleAdd = () => {
    add({ id: p.id, slug: p.slug, name: p.name, nameAr: p.nameAr, image: p.images[0], price: p.price, qty: 1, color: p.colors[0] ?? null, stock: p.stock });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <li className="w-[64vw] max-w-[250px] shrink-0 snap-start md:w-[236px]" style={{ "--i": index } as CSSProperties}>
      <div className="hang-tag">
        <span aria-hidden="true" className="hang-hook" />
        <span aria-hidden="true" className="hang-string" />
        <article className="hang-card relative bg-[#fbf6ec] px-3 pb-4 pt-9 text-ink">
          <span aria-hidden="true" className="hang-grommet" />
          <Link href={`/produit/${p.slug}`} className="group/img relative block aspect-[4/5] overflow-hidden rounded-[10px] bg-linen">
            {p.images[0] && (
              <Image src={p.images[0]} alt={name} fill sizes="(min-width: 768px) 236px, 64vw" className="object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover/img:scale-105" />
            )}
            <span className="absolute start-2 top-2 rounded-full bg-navy px-2.5 py-1 text-[11px] font-bold text-gold-light">{off > 0 ? `-${off}%` : dict.new}</span>
          </Link>
          <div className="mt-3.5 border-t border-dashed border-ink/20 pt-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/produit/${p.slug}`} className="line-clamp-2 font-display text-[1.06rem] font-semibold leading-snug text-navy hover:text-gold-deep">
                  {name}
                </Link>
                <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-[14px] tabular-nums">
                  <span className="font-bold text-navy">{formatPrice(p.price, lang)}</span>
                  {off > 0 && p.compareAtPrice && <span className="text-[12.5px] text-ink-soft/70 line-through">{formatPrice(p.compareAtPrice, lang)}</span>}
                </p>
              </div>
              {p.stock > 0 && (
                <button
                  type="button"
                  onClick={handleAdd}
                  aria-label={`${dict.addToCart} — ${name}`}
                  title={dict.addToCart}
                  className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-[transform,background-color] duration-300 active:scale-90 ${
                    added ? "bg-olive text-white" : "bg-navy text-gold-light hover:bg-navy-deep"
                  }`}
                >
                  {added ? <Check className="size-4" /> : <Plus className="size-4.5" />}
                </button>
              )}
            </div>
          </div>
        </article>
      </div>
    </li>
  );
}
