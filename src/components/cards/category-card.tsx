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
  featured = false,
  bentoClassName = "",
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
  featured?: boolean;
  bentoClassName?: string;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <Link
      href={`/boutique?cat=${slug}`}
      className={`group/cat relative block w-[74vw] shrink-0 snap-start sm:w-[46vw] md:h-full md:w-auto ${bentoClassName}`}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] border border-ink/12 bg-ink shadow-[0_22px_50px_-30px_rgba(20,18,16,0.42)] transition-all duration-500 ease-[var(--ease-soft)] group-hover/cat:-translate-y-1.5 group-hover/cat:border-brass/65 group-hover/cat:shadow-[0_30px_60px_-24px_rgba(20,18,16,0.52)] md:aspect-auto md:h-full">
        <SmartImage
          src={image}
          alt={name}
          label={rawName}
          className="absolute inset-0 size-full transition-transform duration-[1100ms] ease-[var(--ease-soft)] group-hover/cat:scale-[1.08]"
        />

        {/* Measured tonal scrim for guaranteed WCAG AA readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/28 to-ink/42 transition-opacity duration-500 group-hover/cat:from-ink/95 group-hover/cat:via-ink/40"
        />

        {/* Inner sculptural frame that tightens & illuminates in brass on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 rounded-[18px] border border-cream/16 transition-all duration-500 ease-[var(--ease-soft)] group-hover/cat:inset-4 group-hover/cat:border-brass/60"
        />

        {/* Top editorial index + item count */}
        <div className="absolute inset-x-5 top-5 flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] text-cream drop-shadow-[0_1px_2px_rgba(20,18,16,0.55)] transition-all duration-400 group-hover/cat:inset-x-6 group-hover/cat:top-6">
          <span className="font-mono tabular-nums text-cream">{formatEditorialIndex(index)}</span>
          <span className="tabular-nums text-cream/95">
            {count} {productsLabel}
          </span>
        </div>

        {/* Bottom title & sculpted circular arrow orb */}
        <div className="absolute inset-x-0 bottom-0 p-5 text-cream transition-all duration-400 ease-[var(--ease-soft)] group-hover/cat:p-6">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p
                className={`font-display font-medium leading-[1.04] tracking-tight text-cream transition-transform duration-400 ease-[var(--ease-soft)] group-hover/cat:-translate-y-1 ${
                  featured ? "text-[2rem] md:text-[2.65rem]" : "text-[1.6rem] md:text-[1.85rem]"
                }`}
              >
                {name}
              </p>

              <div className="mt-2 flex items-center gap-2 overflow-hidden">
                <span className="h-px w-5 bg-brass transition-all duration-400 group-hover/cat:w-9" />
                <span className="text-[11px] font-semibold tracking-[0.1em] text-brass opacity-85 transition-all duration-300 group-hover/cat:opacity-100">
                  {ctaLabel}
                </span>
              </div>
            </div>

            <span className="grid size-10 shrink-0 place-items-center rounded-full border border-cream/35 bg-ink/35 text-cream transition-all duration-350 ease-[var(--ease-soft)] group-hover/cat:scale-105 group-hover/cat:border-clay group-hover/cat:bg-clay group-hover/cat:text-white">
              <Arrow className="size-4 transition-transform duration-300 group-hover/cat:translate-x-0.5 rtl:group-hover/cat:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
