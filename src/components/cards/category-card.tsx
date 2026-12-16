import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { formatEditorialIndex } from "@/lib/ui-variants";

export function CategoryCard({
  index,
  slug,
  name,
  rawName,
  image,
  count,
  productsLabel,
  ctaLabel,
  rtl,
}: {
  index: number;
  slug: string;
  name: string;
  rawName: string;
  image: string | null;
  count: number;
  productsLabel: string;
  ctaLabel: string;
  rtl: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <Link
      href={`/boutique?cat=${slug}`}
      className="group/cat relative block w-[68vw] shrink-0 snap-start sm:w-[42vw] md:w-auto"
    >
      <div className="relative aspect-[3/4] overflow-hidden border border-ink/12 bg-ink transition-all duration-500 ease-[var(--ease-soft)] group-hover/cat:-translate-y-1.5 group-hover/cat:border-clay/60 group-hover/cat:shadow-[0_26px_54px_-24px_rgb(20_18_16/0.45)]">
        <SmartImage
          src={image}
          alt={name}
          label={rawName}
          className="absolute inset-0 size-full transition-transform duration-[1100ms] ease-[var(--ease-soft)] group-hover/cat:scale-[1.08]"
        />

        {/* Dynamic tonal scrim that deepens cleanly on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-ink/10 transition-opacity duration-500 group-hover/cat:from-ink/95 group-hover/cat:via-ink/40"
        />

        {/* Inner architectural frame that tightens & illuminates on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 border border-cream/15 transition-all duration-500 ease-[var(--ease-soft)] group-hover/cat:inset-4 group-hover/cat:border-brass/65"
        />

        {/* Top editorial index + item count */}
        <div className="absolute inset-x-5 top-5 flex items-center justify-between text-[11px] font-medium tracking-[0.14em] text-cream/80 transition-all duration-400 group-hover/cat:inset-x-6 group-hover/cat:top-6">
          <span className="font-mono tabular-nums text-brass">{formatEditorialIndex(index)}</span>
          <span className="tabular-nums text-cream/85">
            {count} {productsLabel}
          </span>
        </div>

        {/* Bottom title & sliding hover CTA transformation */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream transition-all duration-400 ease-[var(--ease-soft)] group-hover/cat:p-6">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[1.65rem] font-medium leading-[1.06] tracking-tight text-cream transition-transform duration-400 ease-[var(--ease-soft)] group-hover/cat:-translate-y-1 md:text-[1.85rem]">
                {name}
              </p>

              {/* Revealed editorial hairline & label on hover */}
              <div className="mt-2 flex items-center gap-2 overflow-hidden">
                <span className="h-px w-5 bg-brass transition-all duration-400 group-hover/cat:w-8" />
                <span className="text-[11px] font-semibold tracking-[0.12em] text-brass opacity-80 transition-all duration-300 group-hover/cat:opacity-100">
                  {ctaLabel}
                </span>
              </div>
            </div>

            <span className="grid size-10 shrink-0 place-items-center border border-cream/35 bg-ink/25 text-cream backdrop-blur-sm transition-all duration-350 ease-[var(--ease-soft)] group-hover/cat:border-clay group-hover/cat:bg-clay group-hover/cat:text-white">
              <Arrow className="size-4 transition-transform duration-300 group-hover/cat:translate-x-0.5 rtl:group-hover/cat:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
