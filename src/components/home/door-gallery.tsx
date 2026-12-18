"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";

export type DoorCategory = { id: number; slug: string; name: string; image: string | null; count: number };

/**
 * Les Portes: every category is a studded riad door. On a computer the door swings open
 * on hover or keyboard focus; on a phone it opens by itself as it slides to the centre.
 */
export function DoorGallery({ categories, productsLabel }: { categories: DoorCategory[]; productsLabel: string }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const root = list.current;
    if (!root || !window.matchMedia("(hover: none)").matches) return;
    const doors = root.querySelectorAll<HTMLElement>("[data-door]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-open", e.intersectionRatio >= 0.6);
      },
      { threshold: [0, 0.6, 1] },
    );
    doors.forEach((d) => io.observe(d));
    return () => io.disconnect();
  }, []);

  const cols = Math.min(categories.length, 8);

  return (
    <div className="relative">
      <ul
        ref={list}
        style={{ "--doors": cols } as CSSProperties}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[19vw] pb-4 pt-2 md:gap-7 md:px-6 lg:mx-0 lg:grid lg:grid-cols-[repeat(var(--doors),minmax(0,1fr))] lg:gap-5 lg:overflow-visible lg:px-0"
      >
        {categories.map((c, i) => (
          <li key={c.id} className="w-[62vw] max-w-[250px] shrink-0 snap-center md:w-[220px] lg:w-auto lg:max-w-none">
            <Link
              href={`/boutique?cat=${c.slug}`}
              data-door
              className={`door group/door block rounded-t-full outline-none ${i === 0 ? "door-ajar" : ""}`}
            >
              <div className="door-frame">
                <div className="door-opening">
                  {c.image ? (
                    <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 14vw, (min-width: 768px) 220px, 62vw" className="door-room object-cover" />
                  ) : (
                    <span className="door-room absolute inset-0 bg-navy" />
                  )}
                  <span aria-hidden="true" className="door-light" />
                  <span aria-hidden="true" className="door-leaf door-leaf-l">
                    <span className="door-knocker" />
                  </span>
                  <span aria-hidden="true" className="door-leaf door-leaf-r">
                    <span className="door-knocker" />
                  </span>
                </div>
              </div>
              <div className="mt-5 text-center">
                <h3 className="font-display text-[1.2rem] font-semibold leading-tight text-cream transition-colors duration-300 group-hover/door:text-gold-light md:text-[1.3rem]">
                  {c.name}
                </h3>
                <p className="mt-1.5 text-[12.5px] font-semibold tabular-nums text-gold/85">
                  {c.count} {productsLabel}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <div aria-hidden="true" className="mx-auto mt-4 h-px max-w-5xl bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
    </div>
  );
}
