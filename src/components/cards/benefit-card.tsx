import type { ComponentType } from "react";
import { formatEditorialIndex } from "@/lib/ui-variants";

export function BenefitCard({
  index,
  icon: Icon,
  title,
  sub,
}: {
  index: number;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  sub: string;
}) {
  return (
    <div
      data-interactive="true"
      className="group/benefit relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[22px] border border-ink/10 bg-paper/86 px-4 py-5 shadow-[0_14px_34px_-26px_rgba(20,18,16,0.22)] backdrop-blur-md transition-all duration-350 ease-[var(--ease-soft)] hover:-translate-y-1 hover:border-brass/55 hover:bg-ink hover:text-cream hover:shadow-[0_26px_52px_-24px_rgba(20,18,16,0.48)] md:px-6 md:py-6"
    >
      {/* Top kinetic brass beam */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-0 h-[1.5px] origin-left scale-x-0 bg-gradient-to-r from-brass via-clay to-brass transition-transform duration-450 ease-[var(--ease-soft)] group-hover/benefit:scale-x-100 rtl:origin-right"
      />

      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-full border border-ink/12 bg-cream text-clay shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-350 ease-[var(--ease-soft)] group-hover/benefit:border-clay group-hover/benefit:bg-clay group-hover/benefit:text-white group-hover/benefit:shadow-[0_10px_20px_-8px_rgba(158,83,46,0.6)]">
          <Icon className="size-[18px] transition-transform duration-350 group-hover/benefit:scale-110" strokeWidth={1.75} />
        </span>
        <span className="font-mono text-[11px] font-semibold tracking-[0.12em] tabular-nums text-stone transition-colors duration-350 group-hover/benefit:text-brass">
          {formatEditorialIndex(index)}
        </span>
      </div>

      <div>
        <p className="text-[13.5px] font-semibold leading-snug text-ink transition-colors duration-350 group-hover/benefit:text-cream md:text-sm">
          {title}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-stone transition-colors duration-350 group-hover/benefit:text-cream/72">
          {sub}
        </p>
      </div>
    </div>
  );
}
