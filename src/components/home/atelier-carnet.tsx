import Link from "next/link";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, ArrowRight } from "lucide-react";

/**
 * Le Carnet de l'atelier: the shop's story told like a page from the workshop notebook,
 * a tall arched photo inside a turning guilloche, and a gold signature that writes itself.
 */
export function AtelierCarnet({
  title,
  text,
  image,
  storeName,
  ctaLabel,
  pillars,
  rtl,
}: {
  title: string;
  text: string;
  image: string | null;
  storeName: string;
  ctaLabel: string;
  pillars: { icon: LucideIcon; title: string }[];
  rtl: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  return (
    <section className="container-x pt-24 md:pt-36">
      <div className="grid items-center gap-14 md:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <div className="relative mx-auto w-full max-w-[400px]">
          <div aria-hidden="true" className="carnet-rosette pointer-events-none absolute" />
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-[999px] rounded-b-[30px] border border-gold/50 bg-navy p-2.5">
            <div className="relative size-full overflow-hidden rounded-t-[999px] rounded-b-[22px]">
              {image && <Image src={image} alt={storeName} fill sizes="(min-width: 768px) 400px, 90vw" className="object-cover" />}
            </div>
          </div>
        </div>

        <div>
          <span aria-hidden="true" className="block font-display text-[6rem] leading-[0.6] text-gold/70">“</span>
          <h2 className="mt-2 text-balance font-display text-[2.3rem] font-semibold leading-[1.05] text-cream sm:text-5xl md:text-[3.3rem]">{title}</h2>
          <p className="mt-6 max-w-xl whitespace-pre-line text-[15.5px] leading-[1.8] text-cream/68 md:text-[16.5px]">{text}</p>

          <div className="mt-8 flex items-center gap-4">
            <svg aria-hidden="true" viewBox="0 0 220 60" className="carnet-sign h-12 w-44 text-gold">
              <path
                d="M6 42 C 24 10, 40 10, 38 34 S 60 52, 74 26 S 96 8, 100 30 S 118 50, 132 28 C 140 16, 150 18, 150 32 S 168 46, 184 24 L 214 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                pathLength={1}
              />
            </svg>
            <span className="font-display text-[1.2rem] text-cream/85">{storeName}</span>
          </div>

          <ul className="mt-10 grid grid-cols-2 border-t border-cream/12 sm:grid-cols-4">
            {pillars.map(({ icon: Icon, title: t }, i) => (
              <li key={t} className={`flex flex-col gap-2.5 py-5 pe-4 ${i > 0 ? "sm:border-s sm:border-cream/12 sm:ps-4" : ""} ${i % 2 === 1 ? "max-sm:border-s max-sm:border-cream/12 max-sm:ps-4" : ""}`}>
                <Icon className="size-5 text-gold" strokeWidth={1.6} />
                <span className="text-[13px] font-semibold leading-snug text-cream/80">{t}</span>
              </li>
            ))}
          </ul>

          <Link href="/a-propos" className="group/c mt-8 inline-flex min-h-11 items-center gap-3 text-[14.5px] font-semibold text-gold-light hover:text-cream">
            {ctaLabel}
            <span className="relative flex h-px w-10 items-center bg-gold/60 transition-[width] duration-500 ease-[var(--ease-soft)] group-hover/c:w-16">
              <Arrow className="absolute -end-1 size-4" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
