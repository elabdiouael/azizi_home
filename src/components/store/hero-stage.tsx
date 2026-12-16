"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Box, Image as ImageIcon, Play } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { Furniture3DViewer } from "@/components/three/furniture-viewer";
import { useStore } from "./store-provider";
import { formatPrice } from "@/lib/format";
import { resolveColorHex, resolveModelArchetype } from "@/lib/product-preview";
import type { CardProduct } from "@/lib/card";

export function HeroStage({
  heroImage,
  heroAlt,
  storeName,
  spotlight,
}: {
  heroImage: string;
  heroAlt: string;
  storeName: string;
  spotlight?: CardProduct | null;
}) {
  const { lang, dict, openPreview } = useStore();
  const [stageMode, setStageMode] = useState<"photo" | "video" | "3d">("photo");
  const [color, setColor] = useState<string>(spotlight?.colors[0] ?? "Caramel");
  const Arrow = lang === "ar" ? ArrowLeft : ArrowRight;

  const archetype = resolveModelArchetype({
    model3d: spotlight?.model3d ?? "salon",
    slug: spotlight?.slug,
    name: spotlight?.name,
  });

  const spotlightName = spotlight
    ? lang === "ar" && spotlight.nameAr
      ? spotlight.nameAr
      : spotlight.name
    : storeName;

  const palette = spotlight?.colors.length
    ? spotlight.colors.slice(0, 4)
    : ["Caramel", "Beige sable", "Vert olive", "Gris perle"];

  return (
    <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
      {/* Subtle architectural frame offset */}
      <div className="pointer-events-none absolute -inset-2.5 -z-10 rounded-t-[10rem] rounded-b-[2rem] border border-brass/35 md:-inset-5 md:rounded-t-full" />

      {/* Mode Switcher Bar perched cleanly on top */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={dict.livePreview}
          className="inline-flex items-center gap-1 rounded-full bg-white/90 p-1 shadow-sm ring-1 ring-ink/10"
        >
          {(
            [
              { id: "photo", label: dict.photos, icon: ImageIcon },
              { id: "video", label: dict.videoPreview, icon: Play },
              { id: "3d", label: dict.studio3d, icon: Box },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = stageMode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setStageMode(tab.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  active ? "bg-ink text-cream shadow-sm" : "text-ink-soft hover:text-ink"
                }`}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Live 3D color swatches when 3D mode is active */}
        {stageMode === "3d" && (
          <div className="flex items-center gap-1.5 animate-fade-in">
            {palette.map((c) => {
              const hex = resolveColorHex(c);
              const active = color === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  title={c}
                  aria-label={`${dict.color}: ${c}`}
                  className={`size-7 rounded-full ring-2 ring-offset-2 ring-offset-cream transition active:scale-90 ${
                    active ? "ring-ink scale-110" : "ring-transparent hover:scale-105"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Main Viewport Frame */}
      <div
        className={`relative aspect-[4/3] overflow-hidden bg-linen shadow-2xl shadow-ink/15 transition-[border-radius] duration-500 sm:aspect-[4/5] ${
          stageMode === "3d"
            ? "rounded-[1.5rem] md:rounded-[1.75rem]"
            : "rounded-b-[1.5rem] rounded-t-[5.5rem] md:rounded-b-[1.75rem] md:rounded-t-full"
        }`}
      >
        {stageMode === "photo" && (
          <div className="relative size-full animate-fade-in">
            <SmartImage
              src={heroImage}
              alt={heroAlt}
              label={storeName}
              loading="eager"
              className="absolute inset-0 size-full"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
          </div>
        )}

        {stageMode === "video" && (
          <div className="relative size-full animate-fade-in bg-ink">
            <video
              src={spotlight?.videoUrl || "/media/videos/salon-reel.mp4"}
              poster={heroImage}
              autoPlay
              muted
              loop
              playsInline
              className="size-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent" />
          </div>
        )}

        {stageMode === "3d" && (
          <div className="absolute inset-0 size-full animate-fade-in">
            <Furniture3DViewer
              archetype={archetype}
              images={spotlight?.images?.length ? spotlight.images : [heroImage]}
              videoUrl={spotlight?.videoUrl || "/media/videos/salon-reel.mp4"}
              model3dUrl={spotlight?.model3dUrl ?? null}
              spinFrames={spotlight?.spinFrames ?? []}
              colorName={color}
              dict={dict}
              title={spotlightName}
              className="size-full"
            />
          </div>
        )}
      </div>

      {/* Spotlight quick-launch card (only in photo/video mode so it never blocks 3D viewport) */}
      {spotlight && stageMode !== "3d" && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/95 p-3 shadow-lg shadow-ink/8 ring-1 ring-ink/6 sm:absolute sm:-bottom-6 sm:start-4 sm:end-4 sm:mt-0 md:end-auto md:-start-6 md:min-w-[290px]">
          <Link href={`/produit/${spotlight.slug}`} className="flex min-w-0 items-center gap-3">
            <SmartImage
              src={spotlight.images[0]}
              alt={spotlightName}
              label={spotlight.name}
              className="size-13 shrink-0 rounded-xl"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{spotlightName}</p>
              <p className="text-xs font-semibold tabular-nums text-clay">
                {formatPrice(spotlight.price, lang)}
              </p>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => openPreview(spotlight, "3d")}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-cream transition hover:bg-clay active:scale-95"
            >
              <Box className="size-3.5" />
              <span>3D</span>
            </button>
            <Link
              href={`/produit/${spotlight.slug}`}
              aria-label={spotlightName}
              className="grid size-9 place-items-center rounded-full border border-ink/15 text-ink transition hover:bg-linen"
            >
              <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
