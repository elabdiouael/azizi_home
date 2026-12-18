import { AtelierButton } from "./button";
import { KhatamGlyph } from "@/components/landing/zellige";

export function SectionHeader({
  title,
  sub,
  href,
  cta,
  rtl,
}: {
  /** kept for older callers; the khatam mark replaces numbered eyebrows */
  index?: string;
  eyebrow?: string;
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
  rtl?: boolean;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pb-2 md:mb-14">
      <div className="max-w-2xl">
        <KhatamGlyph className="mb-4 h-5 w-5 text-saffron" />
        <h2 className="text-balance font-display text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.01em] text-ink sm:text-5xl md:text-[3.5rem]">
          {title}
        </h2>
        {sub && (
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-ink-soft md:mt-4">{sub}</p>
        )}
      </div>

      {href && cta && (
        <AtelierButton href={href} variant="outline" size="sm" arrow rtl={rtl}>
          {cta}
        </AtelierButton>
      )}
    </div>
  );
}
