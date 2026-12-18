"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CardProduct } from "@/lib/card";
import { ProductCard } from "./product-card";

/** Carte Nuit, in a snap carousel: swipe on phones, drag-free arrows on desktop. */
export function NightCarousel({ products, rtl, prevLabel, nextLabel }: { products: CardProduct[]; rtl: boolean; prevLabel: string; nextLabel: string }) {
  const track = useRef<HTMLUListElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = (card?.getBoundingClientRect().width ?? 300) + 20;
    el.scrollBy({ left: dir * step * (rtl ? -1 : 1), behavior: "smooth" });
  };
  const Prev = rtl ? ArrowRight : ArrowLeft;
  const Next = rtl ? ArrowLeft : ArrowRight;

  return (
    <div className="relative">
      <ul
        ref={track}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-6 pt-2 md:-mx-2 md:gap-5 md:scroll-px-2 md:px-2"
      >
        {products.map((p) => (
          <li key={p.id} className="w-[64vw] shrink-0 snap-start sm:w-[40vw] md:w-[29%] lg:w-[23%]">
            <ProductCard product={p} variant="nuit" />
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-end gap-2 max-md:hidden">
        {[
          { dir: -1 as const, Icon: Prev, label: prevLabel },
          { dir: 1 as const, Icon: Next, label: nextLabel },
        ].map(({ dir, Icon, label }) => (
          <button
            key={dir}
            type="button"
            onClick={() => scrollBy(dir)}
            aria-label={label}
            className="grid size-12 cursor-pointer place-items-center rounded-full bg-navy text-gold-light shadow-[0_12px_24px_-12px_rgba(6,14,30,0.8),inset_0_0_0_1px_rgba(212,175,90,0.45)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-navy-deep active:scale-95"
          >
            <Icon className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}
