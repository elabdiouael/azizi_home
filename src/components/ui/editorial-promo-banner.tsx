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
      <div className="group/promo relative isolate overflow-hidden rounded-[28px] border border-ink/15 bg-ink text-cream shadow-[0_32px_70px_-34px_rgba(20,18,16,0.48)] transition-colors duration-500 hover:border-brass/50">
        {/* Inner architectural frame that illuminates cleanly on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[20px] border border-cream/12 transition-colors duration-500 group-hover/promo:border-brass/45 md:inset-5"
        />

        <div className="grid items-stretch md:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center p-8 py-14 md:p-16 lg:p-20">
            <div className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[0.16em] text-brass">
              <span aria-hidden="true" className="h-px w-8 bg-brass/70 transition-transform duration-500 origin-left group-hover/promo:scale-x-125 rtl:origin-right" />
              <span>{eyebrow}</span>
            </div>

            <h2 className="text-balance font-display text-4xl font-medium leading-[1.03] tracking-[-0.015em] text-cream md:text-6xl">
              {title}
            </h2>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-cream/75 md:text-base">
              {text}
            </p>

            <div className="mt-9">
              <AtelierButton href={href || "/boutique"} variant="ivory" size="lg" arrow rtl={rtl}>
                {cta}
              </AtelierButton>
            </div>
          </div>

          <div className="relative min-h-72 overflow-hidden md:min-h-[30rem]">
            <SmartImage
              src={image}
              alt={title}
              label={storeName}
              className="absolute inset-0 size-full transition-transform duration-[1100ms] ease-[var(--ease-soft)] group-hover/promo:scale-[1.05]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/20 to-transparent md:via-ink/10 rtl:bg-gradient-to-l" />
          </div>
        </div>
      </div>
    </section>
  );
}
