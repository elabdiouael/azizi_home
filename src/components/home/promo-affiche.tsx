import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { KhatamGlyph, ZelligeLattice } from "@/components/landing/zellige";

/**
 * L'Affiche: the one ivory room of the night page. The photo opens from a narrow arch
 * to a full doorway as it scrolls into view (CSS scroll timeline; static where unsupported).
 */
export function PromoAffiche({
  badge,
  title,
  text,
  cta,
  href,
  image,
  rtl,
}: {
  badge: string;
  title: string;
  text?: string;
  cta: string;
  href: string;
  image: string | null;
  rtl: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  return (
    <section className="container-x pt-24 md:pt-36">
      <div className="affiche relative isolate overflow-hidden rounded-[34px] bg-cream text-ink shadow-[0_50px_100px_-50px_rgba(0,0,0,0.9)] md:rounded-[48px]">
        <ZelligeLattice id="affiche-lattice" className="pointer-events-none absolute inset-0 -z-10 size-full text-navy/[0.06]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_80%_50%,rgba(212,175,90,0.22),transparent_70%)] rtl:bg-[radial-gradient(70%_80%_at_20%_50%,rgba(212,175,90,0.22),transparent_70%)]" />

        <div className="grid items-center gap-12 p-7 pb-12 sm:p-10 md:grid-cols-[1.1fr_1fr] md:gap-10 md:p-14 lg:p-20">
          <div className="max-md:order-2">
            <div aria-hidden="true" className="mb-6 flex items-center gap-3 text-gold-deep">
              <KhatamGlyph className="size-4" />
              <span className="h-px w-16 bg-gradient-to-r from-gold-deep/70 to-transparent rtl:bg-gradient-to-l" />
            </div>
            <h2 className="text-balance font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.015em] text-navy sm:text-[3.6rem] lg:text-[4.6rem]">
              {title}
            </h2>
            {text && <p className="mt-6 max-w-md text-[15.5px] leading-relaxed text-ink-soft md:text-[16.5px]">{text}</p>}
            <Link
              href={href}
              className="group/a mt-9 inline-flex h-14 items-center gap-3 rounded-full bg-navy pe-2 ps-7 text-[15px] font-bold text-cream shadow-[0_18px_36px_-18px_rgba(11,26,51,0.9)] transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-navy-deep"
            >
              {cta}
              <span className="grid size-10 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-navy-deep transition-transform duration-500 ease-[var(--ease-soft)] group-hover/a:rotate-[-45deg] rtl:group-hover/a:rotate-45">
                <Arrow className="size-4" />
              </span>
            </Link>
          </div>

          <div className="relative mx-auto w-full max-w-[420px] max-md:order-1 max-md:max-w-[320px]">
            <div aria-hidden="true" className="affiche-ring absolute -inset-3.5 rounded-t-[999px] rounded-b-[38px] border border-gold/70 md:-inset-5" />
            <div className="affiche-arch relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[28px] bg-navy">
              {image && <Image src={image} alt={title} fill sizes="(min-width: 768px) 420px, 320px" className="affiche-photo object-cover" />}
            </div>
            <div className="affiche-seal absolute -bottom-6 -start-5 grid size-[118px] place-items-center rounded-full bg-[conic-gradient(from_200deg,#ecd396,#a67c2e,#d4af5a,#f3e2b0,#a67c2e,#ecd396)] p-[3px] shadow-[0_20px_40px_-16px_rgba(11,26,51,0.7)] md:size-[136px]">
              <span className="grid size-full place-items-center rounded-full border border-dashed border-navy-deep/40 p-3 text-center font-display text-[14px] font-bold leading-tight text-navy-deep md:text-[16px]">
                {badge}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
