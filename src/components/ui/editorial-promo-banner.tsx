import { SmartImage } from "@/components/smart-image";
import { AtelierButton } from "./button";
import { KhatamGlyph } from "@/components/landing/zellige";

export function EditorialPromoBanner({
  eyebrow,
  title,
  text,
  cta,
  href,
  image,
  storeName,
  rtl,
}: {
  eyebrow: string;
  title: string;
  text: string;
  cta: string;
  href: string;
  image: string;
  storeName: string;
  rtl: boolean;
}) {
  return (
    <section className="container-x pt-20 md:pt-28">
      <div
        data-interactive="true"
        className="navy-hero group/promo relative isolate overflow-hidden rounded-[32px] text-cream shadow-[0_40px_80px_-40px_rgba(6,14,30,0.8)]"
      >
        {/* Inner architectural frame that illuminates cleanly on hover & touch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[20px] border border-cream/12 transition-colors duration-500 group-hover/promo:border-brass/55 md:inset-5"
        />

        <div aria-hidden="true" className="hero-rosette pointer-events-none absolute -z-10 opacity-80 transition-transform duration-[1600ms] ease-[var(--ease-soft)] group-hover/promo:rotate-12" />
        <div className="grid items-stretch md:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center p-7 py-12 sm:p-10 md:p-16 lg:p-20">
            <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-navy-deep rtl:text-[13px] rtl:tracking-normal">
              <KhatamGlyph className="size-2.5" />
              {eyebrow}
            </span>

            <h2 className="text-balance font-display text-[2.2rem] font-bold leading-[1.03] tracking-[-0.015em] text-cream sm:text-4xl md:text-6xl">
              {title}
            </h2>

            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-cream/75 md:mt-5 md:text-base">
              {text}
            </p>

            <div className="mt-8 md:mt-9">
              <AtelierButton href={href || "/boutique"} variant="ivory" size="lg" arrow rtl={rtl}>
                {cta}
              </AtelierButton>
            </div>
          </div>

          <div className="relative min-h-64 overflow-hidden md:min-h-[30rem]">
            <SmartImage
              src={image}
              alt={title}
              label={storeName}
              className="absolute inset-0 size-full transition-transform duration-[1100ms] ease-[var(--ease-soft)] group-hover/promo:scale-[1.05]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/20 to-transparent md:bg-gradient-to-r md:from-[#12274a] md:via-transparent rtl:md:bg-gradient-to-l" />
          </div>
        </div>
      </div>
    </section>
  );
}
