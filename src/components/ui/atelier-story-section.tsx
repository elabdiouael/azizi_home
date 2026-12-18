import type { ComponentType } from "react";
import { SmartImage } from "@/components/smart-image";
import { AtelierButton } from "./button";
import { KhatamGlyph } from "@/components/landing/zellige";

type Pillar = {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  sub: string;
};

export function AtelierStorySection({
  eyebrow,
  title,
  text,
  image,
  storeName,
  qualityLabel,
  ctaLabel,
  pillars,
  rtl,
}: {
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  storeName: string;
  qualityLabel: string;
  ctaLabel: string;
  pillars: Pillar[];
  rtl: boolean;
}) {
  return (
    <section className="container-x pt-20 md:pt-28">
      <div className="grid items-stretch gap-10 lg:grid-cols-[1.02fr_1fr] lg:gap-16">
        {/* Left Framed Editorial Photography */}
        <div data-interactive="true" className="group/story relative order-2 lg:order-1">
          <div className="relative aspect-[4/5] h-full overflow-hidden rounded-[28px] border border-ink/12 bg-linen shadow-[0_28px_60px_-32px_rgba(15,33,64,0.34)] sm:aspect-square lg:min-h-[540px]">
            <SmartImage
              src={image}
              alt={title}
              label={storeName}
              className="absolute inset-0 size-full transition-transform duration-[1100ms] ease-[var(--ease-soft)] group-hover/story:scale-[1.05]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-[20px] border border-cream/25 transition-all duration-500 group-hover/story:inset-6 group-hover/story:border-brass/65"
            />
          </div>

          {/* Sculpted Signature Stamp that inverts on hover & touch (now visible on mobile too) */}
          <div className="absolute end-3 bottom-3 rounded-2xl border border-ink/14 bg-paper/96 px-4 py-3 text-ink shadow-[0_22px_44px_-20px_rgba(15,33,64,0.32)] backdrop-blur-md transition-all duration-400 ease-[var(--ease-soft)] group-hover/story:-translate-y-1 group-hover/story:border-clay group-hover/story:bg-ink group-hover/story:text-cream sm:end-4 sm:-bottom-5 sm:rounded-3xl sm:px-6 sm:py-5 md:-end-6">
            <p className="hero-gold-text font-display text-3xl font-bold leading-none tabular-nums transition-colors duration-300 group-hover/story:text-brass sm:text-4xl">
              100%
            </p>
            <p className="mt-1 text-[11px] font-semibold tracking-[0.12em] sm:mt-1.5 sm:text-xs">
              {qualityLabel}
            </p>
          </div>
        </div>

        {/* Right Editorial Narrative + Hover/Touch-Inverting Pillars */}
        <div className="order-1 flex flex-col justify-center lg:order-2">
          <p className="mb-4 flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-[0.28em] text-gold-deep rtl:text-[14px] rtl:tracking-normal">
            <KhatamGlyph className="size-3 text-gold" />
            {eyebrow}
          </p>

          <h2 className="text-balance font-display text-[2.35rem] font-bold leading-[1.02] tracking-[-0.015em] text-ink md:text-6xl">
            {title}
          </h2>

          <p className="mt-5 text-[15.5px] leading-relaxed text-ink-soft md:mt-6 md:text-[17px]">
            {text}
          </p>

          <ul className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <li
                  key={pillar.title}
                  data-interactive="true"
                  className="group/pillar flex items-center gap-3.5 rounded-2xl border border-ink/10 bg-paper/86 px-4 py-3.5 backdrop-blur-sm transition-all duration-300 ease-[var(--ease-soft)] hover:-translate-y-0.5 hover:border-brass/50 hover:bg-ink hover:text-cream"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/12 bg-cream text-clay transition-all duration-300 group-hover/pillar:border-clay group-hover/pillar:bg-clay group-hover/pillar:text-white">
                    <Icon className="size-4" strokeWidth={1.75} />
                  </span>
                  <span className="text-sm font-medium leading-snug">{pillar.title}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-9">
            <AtelierButton href="/a-propos" variant="outline" size="md" arrow rtl={rtl}>
              {ctaLabel}
            </AtelierButton>
          </div>
        </div>
      </div>
    </section>
  );
}
