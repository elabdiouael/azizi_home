import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { KhatamGlyph } from "@/components/landing/zellige";

/** Section title for the night home page: a gold thread and khatam, cream serif title, quiet gold link. */
export function NightHeading({
  title,
  sub,
  href,
  cta,
  rtl,
  center = false,
}: {
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
  rtl?: boolean;
  center?: boolean;
}) {
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  return (
    <div
      className={`mb-10 flex flex-wrap gap-x-10 gap-y-6 md:mb-14 ${
        center ? "flex-col items-center text-center" : "items-end justify-between"
      }`}
    >
      <div className={`max-w-2xl ${center ? "flex flex-col items-center" : ""}`}>
        <div aria-hidden="true" className="mb-5 flex items-center gap-3 text-gold">
          <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/80 rtl:bg-gradient-to-l" />
          <KhatamGlyph className="size-4" />
          {center && <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/80 rtl:bg-gradient-to-r" />}
        </div>
        <h2 className="text-balance font-display text-[2.3rem] font-semibold leading-[1.04] tracking-[-0.01em] text-cream sm:text-5xl md:text-[3.5rem]">
          {title}
        </h2>
        {sub && <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-cream/60">{sub}</p>}
      </div>

      {href && cta && (
        <Link
          href={href}
          className="group/cta inline-flex min-h-11 items-center gap-3 text-[14px] font-semibold text-gold-light transition-colors hover:text-cream"
        >
          {cta}
          <span className="relative flex h-px w-10 items-center bg-gold/60 transition-[width] duration-500 ease-[var(--ease-soft)] group-hover/cta:w-16">
            <Arrow className="absolute -end-1 size-4" />
          </span>
        </Link>
      )}
    </div>
  );
}
