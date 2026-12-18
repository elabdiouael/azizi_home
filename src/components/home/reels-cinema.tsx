"use client";

import { useEffect, useRef, useState } from "react";
import { Box, Check, Play, Plus } from "lucide-react";
import { useStore } from "@/components/store/store-provider";
import { formatPrice } from "@/lib/format";
import type { CardProduct } from "@/lib/card";
import type { Dict, Lang } from "@/lib/i18n";

/** Le Cinéma: showroom videos run as frames of a film strip; each plays only while it is on screen. */
export function ReelsCinema({ products }: { products: CardProduct[] }) {
  const { lang, dict, openPreview, add } = useStore();
  const items = products.filter((p) => p.videoUrl).slice(0, 6);
  if (items.length === 0) return null;

  return (
    <div className="film relative -mx-5 sm:mx-0">
      <div className="no-scrollbar relative flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-6 py-9 sm:px-9 md:gap-5 md:py-11">
        {items.map((p) => (
          <FilmFrame
            key={p.id}
            product={p}
            lang={lang}
            dict={dict}
            onPreview={(tab) => openPreview(p, tab)}
            onAdd={() =>
              add({ id: p.id, slug: p.slug, name: p.name, nameAr: p.nameAr, image: p.images[0], price: p.price, qty: 1, color: p.colors[0] ?? null, stock: p.stock })
            }
          />
        ))}
      </div>
    </div>
  );
}

function FilmFrame({
  product,
  lang,
  dict,
  onPreview,
  onAdd,
}: {
  product: CardProduct;
  lang: Lang;
  dict: Dict;
  onPreview: (tab: "3d" | "video") => void;
  onAdd: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [added, setAdded] = useState(false);
  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const handleAdd = () => {
    onAdd();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1300);
  };

  return (
    <article className="group/f relative w-[62vw] max-w-[250px] shrink-0 snap-center md:w-[220px] lg:w-[236px]">
      <div className="relative aspect-[9/14] overflow-hidden rounded-[14px] bg-navy-deep ring-1 ring-cream/10 transition-[box-shadow] duration-500 group-hover/f:ring-gold/60">
        <video
          ref={video}
          src={product.videoUrl!}
          poster={product.images[0]}
          muted
          loop
          playsInline
          preload="metadata"
          className="size-full object-cover transition-transform duration-[900ms] ease-[var(--ease-soft)] group-hover/f:scale-[1.05]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/20" />

        <button
          type="button"
          onClick={() => onPreview("video")}
          aria-label={`${dict.videoPreview} — ${name}`}
          title={dict.videoPreview}
          className="absolute start-1/2 top-[40%] grid size-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-gold/60 bg-navy-deep/45 text-gold-light backdrop-blur-md transition-[opacity,transform] duration-500 ease-[var(--ease-soft)] hover:scale-110 rtl:translate-x-1/2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/f:opacity-100"
        >
          <Play className="size-5 translate-x-px fill-current" />
        </button>

        <div className="absolute inset-x-0 bottom-0 p-3.5">
          <p className="line-clamp-2 font-display text-[1.08rem] font-semibold leading-tight text-cream">{name}</p>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[14px] font-bold tabular-nums text-gold-light">{formatPrice(product.price, lang)}</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => onPreview("3d")}
                aria-label={`${dict.studio3d} — ${name}`}
                title={dict.studio3d}
                className="grid size-10 cursor-pointer place-items-center rounded-full border border-cream/30 bg-black/30 text-cream backdrop-blur-sm transition-colors hover:border-gold hover:text-gold-light"
              >
                <Box className="size-4" />
              </button>
              {product.stock > 0 && (
                <button
                  type="button"
                  onClick={handleAdd}
                  aria-label={`${dict.addToCart} — ${name}`}
                  title={dict.addToCart}
                  className={`grid size-10 cursor-pointer place-items-center rounded-full transition-[transform,background-color] duration-300 active:scale-90 ${
                    added ? "bg-olive text-white" : "bg-gradient-to-b from-gold-light to-gold text-navy-deep hover:scale-105"
                  }`}
                >
                  {added ? <Check className="size-4" /> : <Plus className="size-4" />}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
