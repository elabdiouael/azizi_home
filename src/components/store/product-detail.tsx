"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Play,
  Ruler,
  Package,
  Truck,
  HandCoins,
  Share2,
} from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons";
import { Furniture3DViewer } from "@/components/three/furniture-viewer";
import { QtyControl } from "./cart-drawer";
import { useStore } from "./store-provider";
import { AtelierButton } from "@/components/ui/button";
import { discountPercent, formatPrice } from "@/lib/format";
import { resolveColorHex, resolveModelArchetype } from "@/lib/product-preview";
import { t } from "@/lib/i18n";

export type DetailProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  description: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  images: string[];
  colors: string[];
  dimensions: string | null;
  material: string | null;
  sku: string | null;
  categoryName: string | null;
  videoUrl?: string | null;
  model3d?: string | null;
  model3dUrl?: string | null;
  spinFrames?: string[];
};

type MediaTab = "photos" | "video" | "3d";

export function ProductGallery({
  images,
  name,
  videoUrl,
  model3d,
  model3dUrl,
  spinFrames,
  slug,
  selectedColor,
  mode: controlledMode,
  onModeChange,
}: {
  images: string[];
  name: string;
  videoUrl?: string | null;
  model3d?: string | null;
  model3dUrl?: string | null;
  spinFrames?: string[];
  slug?: string;
  selectedColor?: string | null;
  mode?: MediaTab;
  onModeChange?: (m: MediaTab) => void;
}) {
  const { dict } = useStore();
  const [internalMode, setInternalMode] = useState<MediaTab>("photos");
  const [active, setActive] = useState(0);

  const mode = controlledMode ?? internalMode;
  const setMode = onModeChange ?? setInternalMode;

  const list = images.length ? images : [""];
  const archetype = resolveModelArchetype({ model3d, slug, name });

  const tabs: { id: MediaTab; label: string; icon: typeof ImageIcon }[] = [
    { id: "photos", label: dict.photos, icon: ImageIcon },
    ...(videoUrl ? [{ id: "video" as const, label: dict.videoPreview, icon: Play }] : []),
    { id: "3d", label: dict.studio3d, icon: Box },
  ];

  return (
    <div className="space-y-3.5">
      {/* Interactive Sculpted Stage Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label={dict.livePreview}
          className="inline-flex items-center gap-1 rounded-full border border-ink/12 bg-paper/94 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_26px_-16px_rgba(15,33,64,0.22)]"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setMode(tab.id)}
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold tracking-[0.04em] transition-all duration-300 ease-[var(--ease-soft)] active:scale-95 ${
                  isActive
                    ? "bg-ink text-cream shadow-[0_8px_18px_-8px_rgba(15,33,64,0.5)]"
                    : "text-ink-soft hover:bg-linen/80 hover:text-ink"
                }`}
              >
                <Icon className={`size-3.5 ${isActive ? "text-brass" : ""}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        {mode === "3d" && selectedColor && (
          <span className="inline-flex items-center gap-2 text-xs font-medium text-ink-soft animate-fade-in">
            <span
              className="size-3.5 rounded-full ring-2 ring-paper shadow-sm"
              style={{ backgroundColor: resolveColorHex(selectedColor) }}
            />
            <span className="max-w-[120px] truncate">{selectedColor}</span>
          </span>
        )}
      </div>

      {/* Main Stage */}
      {mode === "photos" && (
        <div className="flex flex-col-reverse gap-3.5 md:flex-row">
          {list.length > 1 && (
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 md:w-20 md:flex-col md:pb-0">
              {list.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`relative aspect-square w-18 shrink-0 cursor-pointer overflow-hidden rounded-2xl border transition-all duration-250 active:scale-95 md:w-20 ${
                    i === active
                      ? "border-clay ring-2 ring-clay/30 shadow-md"
                      : "border-ink/12 opacity-75 hover:border-ink/40 hover:opacity-100"
                  }`}
                  aria-label={`Image ${i + 1}`}
                >
                  <SmartImage src={src} alt="" label={name} className="absolute inset-0 size-full" />
                </button>
              ))}
            </div>
          )}
          <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[26px] border border-ink/10 bg-linen shadow-[0_26px_60px_-34px_rgba(15,33,64,0.3)]">
            <SmartImage
              key={active}
              src={list[active]}
              alt={name}
              label={name}
              loading="eager"
              className="absolute inset-0 size-full animate-fade-in"
            />
          </div>
        </div>
      )}

      {mode === "video" && videoUrl && (
        <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] border border-ink/12 bg-ink shadow-[0_26px_60px_-34px_rgba(15,33,64,0.35)] animate-fade-in">
          <video
            key={videoUrl}
            src={videoUrl}
            poster={list[0]}
            autoPlay
            muted
            loop
            playsInline
            controls
            className="size-full object-cover"
          />
        </div>
      )}

      {mode === "3d" && (
        <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] border border-ink/12 bg-linen shadow-[0_26px_60px_-34px_rgba(15,33,64,0.3)] animate-fade-in md:aspect-square">
          <div className="absolute inset-0 size-full">
            <Furniture3DViewer
              archetype={archetype}
              images={images}
              videoUrl={videoUrl}
              model3dUrl={model3dUrl ?? null}
              spinFrames={spinFrames ?? []}
              colorName={selectedColor}
              dict={dict}
              title={name}
              className="size-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function ProductBuyBox({
  product,
  selectedColor,
  onColorChange,
  onOpen3D,
}: {
  product: DetailProduct;
  selectedColor?: string | null;
  onColorChange?: (color: string) => void;
  onOpen3D?: () => void;
}) {
  const { lang, dict, add, wishlist, toggleWish, settings } = useStore();
  const router = useRouter();
  const [internalColor, setInternalColor] = useState(product.colors[0] ?? null);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [copied, setCopied] = useState(false);

  const color = selectedColor !== undefined ? selectedColor : internalColor;
  const setColor = (c: string) => {
    setInternalColor(c);
    onColorChange?.(c);
  };

  const name = lang === "ar" && product.nameAr ? product.nameAr : product.name;
  const off = discountPercent(product.price, product.compareAtPrice);
  const soldOut = product.stock <= 0;
  const wished = wishlist.includes(product.id);

  const line = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    nameAr: product.nameAr,
    image: product.images[0],
    price: product.price,
    qty,
    color,
    stock: product.stock,
  };

  const onAdd = () => {
    add(line);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const onBuyNow = () => {
    add(line, { open: false });
    router.push("/commande");
  };

  const whatsappText = `${t(dict, "whatsappHello", { store: settings.storeName })}\n• ${product.name}${
    color ? ` (${color})` : ""
  } × ${qty} — ${formatPrice(product.price * qty)}`;
  const whatsappHref = `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(whatsappText)}`;

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
      } catch {}
    } else {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      } catch {}
    }
  };

  return (
    <div className="min-w-0 rounded-[28px] border border-ink/8 bg-paper/82 p-4 shadow-[0_24px_60px_-38px_rgba(15,33,64,0.2)] sm:p-8 lg:p-9">
      {product.categoryName && <p className="eyebrow mb-3">{product.categoryName}</p>}
      <h1 className="text-balance font-display text-4xl font-medium leading-[1.03] tracking-[-0.015em] md:text-[3.25rem]">
        {name}
      </h1>

      <div className="mt-5 flex flex-wrap items-baseline gap-3">
        <span className="text-3xl font-semibold tabular-nums text-ink">
          {formatPrice(product.price, lang)}
        </span>
        {off > 0 && (
          <>
            <span className="text-lg tabular-nums text-stone line-through">
              {formatPrice(product.compareAtPrice!, lang)}
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-clay">-{off}%</span>
          </>
        )}
      </div>

      <p
        className={`mt-3 text-sm font-medium ${
          soldOut ? "text-rose-700" : product.stock <= 3 ? "text-amber-700" : "text-olive"
        }`}
      >
        {soldOut
          ? dict.outOfStock
          : product.stock <= 3
            ? t(dict, "lowStock", { n: product.stock })
            : dict.inStock}
        {product.sku && <span className="ms-2 text-stone">· {product.sku}</span>}
      </p>

      {product.colors.length > 0 && (
        <div className="mt-7">
          <p className="mb-3 text-sm">
            <span className="font-semibold text-ink">{dict.color} :</span>{" "}
            <span className="text-ink-soft">{color}</span>
          </p>
          <div className="flex flex-wrap gap-2.5">
            {product.colors.map((c) => {
              const hex = resolveColorHex(c);
              const active = c === color;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`group/sw inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border ps-2 pe-4 py-1.5 text-sm font-medium transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 active:scale-95 ${
                    active
                      ? "border-ink bg-ink text-cream shadow-[0_12px_24px_-12px_rgba(15,33,64,0.52)]"
                      : "border-ink/14 bg-paper/95 text-ink shadow-[0_6px_16px_-12px_rgba(15,33,64,0.2)] hover:border-clay/60 hover:bg-cream"
                  }`}
                >
                  <span
                    className={`grid size-6 place-items-center rounded-full ring-2 transition-transform duration-300 group-hover/sw:scale-105 ${
                      active ? "ring-brass/90" : "ring-black/10"
                    }`}
                    style={{ backgroundColor: hex }}
                  >
                    {active && <Check className="size-3 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" strokeWidth={2.6} />}
                  </span>
                  <span>{c}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!soldOut && (
        <div className="mt-8 flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
          <QtyControl
            size="lg"
            value={qty}
            max={product.stock}
            onChange={(v) => setQty(Math.max(1, Math.min(v, product.stock)))}
          />
          <AtelierButton
            onClick={onAdd}
            variant="outline"
            size="md"
            className="min-w-0 flex-1 px-4 text-[13px] sm:px-6 sm:text-sm"
            icon={justAdded ? <Check className="size-3.5" /> : undefined}
          >
            {justAdded ? dict.added : dict.addToCart}
          </AtelierButton>
          <button
            type="button"
            onClick={() => toggleWish(product.id)}
            aria-label={dict.wishlist}
            aria-pressed={wished}
            className={`grid size-12 shrink-0 cursor-pointer place-items-center rounded-full border transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 active:scale-90 ${
              wished
                ? "border-clay bg-clay text-white shadow-[0_12px_24px_-10px_rgba(28,55,102,0.55)]"
                : "border-ink/16 bg-paper/95 text-ink shadow-[0_8px_18px_-14px_rgba(15,33,64,0.24)] hover:border-ink hover:bg-ink hover:text-cream"
            }`}
          >
            <Heart className={`size-5 ${wished ? "animate-heart-pop fill-current" : ""}`} />
          </button>
        </div>
      )}

      <div className="mt-3.5 grid gap-3">
        {!soldOut && (
          <AtelierButton
            onClick={onBuyNow}
            variant="clay"
            size="lg"
            fullWidth
            arrow
            rtl={lang === "ar"}
            className="text-[13px] sm:text-[15px]"
          >
            <span className="sm:hidden">{dict.buyNow}</span>
            <span className="max-sm:hidden">{`${dict.buyNow} — ${formatPrice(product.price * qty, lang)}`}</span>
          </AtelierButton>
        )}
        <AtelierButton
          href={whatsappHref}
          external
          variant="whatsapp"
          size="md"
          fullWidth
          icon={<WhatsAppIcon className="size-4" />}
        >
          {dict.orderWhatsapp}
        </AtelierButton>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-2.5 text-[13px] leading-snug sm:grid-cols-2">
        <div className="group/tr flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream/75 p-3.5 transition-all duration-300 hover:border-ink hover:bg-ink hover:text-cream">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-paper text-clay transition-colors duration-300 group-hover/tr:border-clay group-hover/tr:bg-clay group-hover/tr:text-white">
            <Truck className="size-4" />
          </span>
          <span className="font-medium">{dict.benefitDelivery}</span>
        </div>
        <div className="group/tr flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream/75 p-3.5 transition-all duration-300 hover:border-ink hover:bg-ink hover:text-cream">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10 bg-paper text-clay transition-colors duration-300 group-hover/tr:border-clay group-hover/tr:bg-clay group-hover/tr:text-white">
            <HandCoins className="size-4" />
          </span>
          <span className="font-medium">{dict.cod}</span>
        </div>
      </div>

      <div className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
        {product.description && (
          <details open className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {dict.description}
              <span className="grid size-7 place-items-center rounded-full border border-ink/12 text-base text-stone transition-transform duration-300 group-open:rotate-45 group-open:border-ink group-open:text-ink">
                +
              </span>
            </summary>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-ink-soft">{product.description}</p>
          </details>
        )}
        {(product.dimensions || product.material || product.sku) && (
          <details className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {dict.details}
              <span className="grid size-7 place-items-center rounded-full border border-ink/12 text-base text-stone transition-transform duration-300 group-open:rotate-45 group-open:border-ink group-open:text-ink">
                +
              </span>
            </summary>
            <dl className="mt-4 space-y-3 text-sm">
              {product.dimensions && (
                <div className="flex gap-3">
                  <Ruler className="size-4 shrink-0 text-clay" />
                  <dt className="font-medium">{dict.dimensions} :</dt>
                  <dd className="text-ink-soft">{product.dimensions}</dd>
                </div>
              )}
              {product.material && (
                <div className="flex gap-3">
                  <Package className="size-4 shrink-0 text-clay" />
                  <dt className="font-medium">{dict.material} :</dt>
                  <dd className="text-ink-soft">{product.material}</dd>
                </div>
              )}
              {product.sku && <p className="text-xs text-stone">SKU : {product.sku}</p>}
            </dl>
          </details>
        )}
      </div>

      <button
        type="button"
        onClick={share}
        className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/12 bg-paper px-4 py-2 text-xs font-semibold text-ink-soft transition-all duration-250 hover:border-ink hover:bg-ink hover:text-cream active:scale-95"
      >
        {copied ? <Check className="size-3.5 text-olive" /> : <Share2 className="size-3.5" />}
        {copied ? (lang === "ar" ? "تم نسخ الرابط" : "Lien copié") : dict.share}
      </button>

      {/* Mobile sculpted sticky buy bar (replaces mobile-tab-bar via CSS rule, stays <15% viewport height) */}
      {!soldOut && (
        <div className="buy-bar fixed inset-x-3 bottom-2.5 z-40 flex items-center gap-2 rounded-full border border-ink/14 bg-paper/96 px-3.5 py-2 shadow-[0_18px_40px_-14px_rgba(15,33,64,0.34)] lg:hidden">
          <div className="min-w-0 flex-1 ps-1">
            <p className="truncate text-[11px] font-medium text-stone">{name}</p>
            <p className="whitespace-nowrap font-mono text-sm font-bold tabular-nums text-ink">
              {formatPrice(product.price * qty, lang)}
            </p>
          </div>
          {onOpen3D && (
            <button
              type="button"
              onClick={onOpen3D}
              aria-label={dict.studio3d}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-ink/16 bg-cream px-3.5 text-xs font-semibold text-ink transition active:scale-95"
            >
              <Box className="size-4 text-clay" />
              <span>3D</span>
            </button>
          )}
          <AtelierButton onClick={onBuyNow} variant="clay" size="sm" arrow rtl={lang === "ar"}>
            {dict.buyNow}
          </AtelierButton>
        </div>
      )}
    </div>
  );
}

export function ProductExperience({ product }: { product: DetailProduct }) {
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] ?? null);
  const [mediaMode, setMediaMode] = useState<MediaTab>("photos");

  const handleOpen3D = () => {
    setMediaMode("3d");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <ProductGallery
          images={product.images}
          name={product.name}
          videoUrl={product.videoUrl}
          model3d={product.model3d}
          model3dUrl={product.model3dUrl}
          spinFrames={product.spinFrames}
          slug={product.slug}
          selectedColor={selectedColor}
          mode={mediaMode}
          onModeChange={setMediaMode}
        />
      </div>
      <ProductBuyBox
        product={product}
        selectedColor={selectedColor}
        onColorChange={setSelectedColor}
        onOpen3D={handleOpen3D}
      />
    </div>
  );
}
