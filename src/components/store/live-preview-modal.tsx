"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Play,
  Ruler,
  ShoppingBag,
  X,
} from "lucide-react";
import { useStore, type PreviewMode } from "./store-provider";
import { useAnimatedPresence } from "@/components/motion/reveal";
import { Furniture3DViewer } from "@/components/three/furniture-viewer";
import { SmartImage } from "@/components/smart-image";
import { QtyControl } from "./cart-drawer";
import { discountPercent, formatPrice } from "@/lib/format";
import { resolveColorHex, resolveModelArchetype } from "@/lib/product-preview";
import type { CardProduct } from "@/lib/card";

export function LivePreviewModal() {
  const {
    previewProduct,
    previewMode,
    closePreview,
    lang,
    dict,
    add,
    wishlist,
    toggleWish,
  } = useStore();

  const [cachedProduct, setCachedProduct] = useState<CardProduct | null>(null);
  const [mode, setMode] = useState<PreviewMode>("3d");
  const [activePhoto, setActivePhoto] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const open = !!previewProduct;
  const { rendered, exiting } = useAnimatedPresence(open, 260);

  useEffect(() => {
    if (previewProduct) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initialize preview sheet state for opened product
      setCachedProduct(previewProduct);
      setMode(previewMode);
      setActivePhoto(0);
      setSelectedColor(previewProduct.colors[0] ?? null);
      setQty(1);
    }
  }, [previewProduct, previewMode]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePreview();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closePreview]);

  if (!rendered || !cachedProduct) return null;

  const p = cachedProduct;
  const name = lang === "ar" && p.nameAr ? p.nameAr : p.name;
  const description = lang === "ar" && p.descriptionAr ? p.descriptionAr : p.description;
  const off = discountPercent(p.price, p.compareAtPrice);
  const wished = wishlist.includes(p.id);
  const soldOut = p.stock <= 0;
  const archetype = resolveModelArchetype({ model3d: p.model3d, slug: p.slug, name: p.name });
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  const handleAdd = () => {
    add({
      id: p.id,
      slug: p.slug,
      name: p.name,
      nameAr: p.nameAr,
      image: p.images[0],
      price: p.price,
      qty,
      color: selectedColor,
      stock: p.stock,
    });
    closePreview();
  };

  const tabs: { id: PreviewMode; label: string; icon: typeof Box }[] = [
    { id: "3d", label: dict.studio3d, icon: Box },
    ...(p.videoUrl ? [{ id: "video" as const, label: dict.videoPreview, icon: Play }] : []),
    { id: "photos", label: dict.photos, icon: ImageIcon },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${dict.livePreview} — ${name}`}
    >
      {/* Animated fade-in / fade-out backdrop */}
      <div
        onClick={closePreview}
        className={`absolute inset-0 bg-ink/55 ${exiting ? "animate-fade-out" : "animate-fade-in"}`}
      />

      {/* Mobile Bottom Sheet / Desktop Split Modal */}
      <div
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-cream shadow-2xl md:max-h-[88dvh] md:max-w-5xl md:flex-row md:rounded-[2rem] ${
          exiting
            ? "animate-sheet-down md:animate-scale-out"
            : "animate-sheet-up md:animate-scale-in"
        }`}
      >
        {/* Mobile grab handle */}
        <div className="flex shrink-0 items-center justify-center pt-2.5 pb-1 md:hidden">
          <span className="h-1.5 w-11 rounded-full bg-ink/15" />
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={closePreview}
          aria-label={dict.close}
          className="absolute end-3 top-3 z-30 grid size-10 place-items-center rounded-full bg-cream/95 text-ink shadow-md ring-1 ring-ink/10 transition hover:bg-ink hover:text-cream active:scale-95"
        >
          <X className="size-5" />
        </button>

        {/* Left / Top Stage: 3D / Video / Photos */}
        <div className="relative flex w-full shrink-0 flex-col bg-linen md:w-[56%]">
          {/* Mode Switcher */}
          <div className="absolute start-3 top-3 z-20 flex items-center gap-1 rounded-full bg-[#f4f2ec]/95 p-1 shadow-md ring-1 ring-ink/10">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    active ? "bg-ink text-cream shadow-sm" : "text-ink-soft hover:text-ink"
                  }`}
                >
                  <Icon className="size-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden md:aspect-auto md:h-full md:min-h-[520px]">
            {mode === "3d" && (
              <div className="absolute inset-0 size-full animate-fade-in">
                <Furniture3DViewer
                  archetype={archetype}
                  images={p.images}
                  videoUrl={p.videoUrl}
                  model3dUrl={p.model3dUrl ?? null}
                  spinFrames={p.spinFrames ?? []}
                  colorName={selectedColor}
                  dict={dict}
                  title={name}
                  hideHeader
                  className="size-full"
                />
              </div>
            )}

            {mode === "video" && p.videoUrl && (
              <div className="absolute inset-0 size-full animate-fade-in bg-ink">
                <video
                  key={p.videoUrl}
                  src={p.videoUrl}
                  poster={p.images[0]}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  className="size-full object-cover"
                />
              </div>
            )}

            {mode === "photos" && (
              <div className="absolute inset-0 size-full animate-fade-in bg-linen">
                <SmartImage
                  key={activePhoto}
                  src={p.images[activePhoto] ?? p.images[0]}
                  alt={name}
                  label={p.name}
                  loading="eager"
                  className="size-full animate-fade-in"
                />
                {p.images.length > 1 && (
                  <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 px-3">
                    {p.images.map((src, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActivePhoto(i)}
                        aria-label={`${dict.photos} ${i + 1}`}
                        className={`relative size-12 overflow-hidden rounded-xl ring-2 transition active:scale-95 ${
                          i === activePhoto
                            ? "ring-clay scale-105 shadow-md"
                            : "ring-white/60 opacity-75 hover:opacity-100"
                        }`}
                      >
                        <SmartImage src={src} alt="" label={p.name} className="size-full" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right / Bottom Info & Thumb-Zone Actions */}
        <div className="flex flex-1 flex-col overflow-y-auto p-5 md:p-7">
          <div className="flex items-start justify-between gap-3 pe-8 md:pe-10">
            <div>
              <h2 className="font-display text-2xl font-medium leading-tight md:text-4xl">{name}</h2>
              <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                <span className="text-xl font-semibold tabular-nums md:text-2xl">
                  {formatPrice(p.price, lang)}
                </span>
                {off > 0 && (
                  <>
                    <span className="text-sm tabular-nums text-stone line-through">
                      {formatPrice(p.compareAtPrice!, lang)}
                    </span>
                    <span className="text-xs font-bold text-clay">-{off}%</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {description && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-soft">
              {description}
            </p>
          )}

          {p.dimensions && (
            <p className="mt-3 flex items-center gap-2 text-xs text-stone">
              <Ruler className="size-3.5 text-clay" />
              <span>{p.dimensions}</span>
            </p>
          )}

          {p.colors.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone">
                {dict.color} · <span className="normal-case text-ink">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {p.colors.map((c) => {
                  const hex = resolveColorHex(c);
                  const active = c === selectedColor;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        active
                          ? "border-ink bg-ink text-cream shadow-sm"
                          : "border-ink/15 bg-white text-ink hover:border-ink/40"
                      }`}
                    >
                      <span
                        className="grid size-4 place-items-center rounded-full ring-1 ring-black/15"
                        style={{ backgroundColor: hex }}
                      >
                        {active && <Check className="size-2.5 text-white drop-shadow" />}
                      </span>
                      <span className="whitespace-nowrap">{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions pinned cleanly at bottom */}
          <div className="mt-auto pt-5">
            {!soldOut ? (
              <div className="flex items-center gap-2.5">
                <QtyControl
                  value={qty}
                  max={p.stock}
                  onChange={(v) => setQty(Math.max(1, Math.min(v, p.stock)))}
                />
                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn btn-primary min-h-[44px] flex-1 py-3 active:scale-[0.98]"
                >
                  <ShoppingBag className="size-4" />
                  <span>{dict.addToCart}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleWish(p.id)}
                  aria-label={dict.wishlist}
                  aria-pressed={wished}
                  className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/15 bg-white transition hover:border-ink active:scale-90"
                >
                  <Heart className={`size-4 ${wished ? "fill-clay text-clay animate-heart-pop" : ""}`} />
                </button>
              </div>
            ) : (
              <p className="rounded-xl bg-linen py-3 text-center text-sm font-semibold text-stone">
                {dict.outOfStock}
              </p>
            )}

            <Link
              href={`/produit/${p.slug}`}
              onClick={closePreview}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 py-2 text-xs font-semibold text-ink-soft transition hover:text-clay"
            >
              <span>{dict.viewFullProduct}</span>
              <Arrow className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
