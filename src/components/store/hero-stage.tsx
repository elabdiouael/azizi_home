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
      {/* Architectural hairline offset frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2.5 -z-10 border border-brass/35 md:-inset-4"
      />

      {/* Mode Switcher Bar perched cleanly on top */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label={dict.livePreview}
          className="inline-flex items-center border border-ink/12 bg-paper p-0.5"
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
                className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 text-xs font-semibold tracking-[0.06em] transition-all duration-250 ease-[var(--ease-soft)] active:scale-95 ${
                  active
                    ? "bg-ink text-cream"
                    : "text-ink-soft hover:bg-cream hover:text-ink"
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
          <div className="flex items-center gap-2 animate-fade-in">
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
                  className={`size-6 cursor-pointer rounded-[1px] ring-1 transition-all duration-250 active:scale-90 ${
                    active
                      ? "scale-110 ring-ink ring-offset-2 ring-offset-cream"
                      : "ring-ink/20 hover:scale-110 hover:ring-clay"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Main Viewport Frame */}
      <div className="group/stage relative aspect-[4/3] overflow-hidden border border-ink/12 bg-linen shadow-[0_28px_60px_-30px_rgb(20_18_16/0.35)] sm:aspect-[4/5]">
        {stageMode === "photo" && (
          <div className="relative size-full animate-fade-in">
            <SmartImage
              src={heroImage}
              alt={heroAlt}
              label={storeName}
              loading="eager"
              className="absolute inset-0 size-full transition-transform duration-[1200ms] ease-[var(--ease-soft)] group-hover/stage:scale-[1.04]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 border border-cream/20 transition-all duration-500 group-hover/stage:inset-5 group-hover/stage:border-cream/45"
            />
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
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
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

      {/* Spotlight quick-launch architectural card (inverts smoothly on hover) */}
      {spotlight && stageMode !== "3d" && (
        <div className="group/spot mt-4 flex items-center justify-between gap-3 border border-ink/14 bg-paper p-3 shadow-[0_20px_42px_-22px_rgb(20_18_16/0.28)] transition-all duration-350 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-ink sm:absolute sm:-bottom-5 sm:start-4 sm:end-4 sm:mt-0 md:end-auto md:-start-6 md:min-w-[310px]">
          <Link href={`/produit/${spotlight.slug}`} className="flex min-w-0 items-center gap-3">
            <SmartImage
              src={spotlight.images[0]}
              alt={spotlightName}
              label={spotlight.name}
              className="size-13 shrink-0 border border-ink/10"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink transition-colors duration-250 group-hover/spot:text-clay">
                {spotlightName}
              </p>
              <p className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-clay">
                {formatPrice(spotlight.price, lang)}
              </p>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => openPreview(spotlight, "3d")}
              className="group/s3d relative inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 overflow-hidden border border-ink bg-ink px-3 py-1.5 text-xs font-semibold text-cream transition-all duration-300 hover:border-clay active:scale-95"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 translate-y-full bg-clay transition-transform duration-300 ease-[var(--ease-soft)] group-hover/s3d:translate-y-0"
              />
              <Box className="relative z-10 size-3.5" />
              <span className="relative z-10">3D</span>
            </button>
            <Link
              href={`/produit/${spotlight.slug}`}
              aria-label={spotlightName}
              className="grid size-9 place-items-center border border-ink/15 text-ink transition-all duration-250 hover:border-ink hover:bg-ink hover:text-cream"
            >
              <Arrow className="size-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
