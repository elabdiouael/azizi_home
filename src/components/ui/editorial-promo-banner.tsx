import { SmartImage } from "@/components/smart-image";
import { AtelierButton } from "./button";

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
        className="group/promo relative isolate overflow-hidden rounded-[28px] border border-brass/25 bg-ink text-cream shadow-[0_32px_70px_-34px_rgba(23,27,61,0.48)] transition-colors duration-500 hover:border-brass/65"
      >
        {/* Inner architectural frame that illuminates cleanly on hover & touch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[20px] border border-cream/12 transition-colors duration-500 group-hover/promo:border-brass/55 md:inset-5"
        />

        <div className="grid items-stretch md:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center p-7 py-12 sm:p-10 md:p-16 lg:p-20">
            <div className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-brass md:mb-5">
              <span aria-hidden="true" className="h-px w-8 origin-left bg-brass/70 transition-transform duration-500 group-hover/promo:scale-x-125 rtl:origin-right" />
              <span>{eyebrow}</span>
            </div>

            <h2 className="text-balance font-display text-[2.2rem] font-medium leading-[1.03] tracking-[-0.015em] text-cream sm:text-4xl md:text-6xl">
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
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/18 to-transparent md:bg-gradient-to-r md:via-ink/10 rtl:md:bg-gradient-to-l" />
          </div>
        </div>
      </div>
    </section>
  );
}
