import { AtelierButton } from "./button";

export function SectionHeader({
  index,
  eyebrow,
  title,
  sub,
  href,
  cta,
  rtl,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  sub?: string;
  href?: string;
  cta?: string;
  rtl?: boolean;
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 border-b border-ink/10 pb-6 md:mb-14 md:pb-8">
      <div className="max-w-2xl">
        {(index || eyebrow) && (
          <div className="mb-3 flex items-center gap-3 text-xs font-semibold tracking-[0.14em] text-clay">
            {index && <span className="font-mono text-[11px] tabular-nums text-stone">{index}</span>}
            <span aria-hidden="true" className="h-px w-8 bg-clay/50" />
            {eyebrow && <span>{eyebrow}</span>}
          </div>
        )}
        <h2 className="text-balance font-display text-[2.25rem] font-medium leading-[1.02] tracking-[-0.015em] text-ink sm:text-5xl md:text-[3.5rem]">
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
