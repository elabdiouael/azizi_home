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
    <div className="group/benefit relative flex flex-col justify-between gap-4 overflow-hidden bg-paper px-5 py-6 transition-all duration-350 ease-[var(--ease-soft)] hover:bg-ink hover:text-cream md:px-6 md:py-7">
      {/* Top bronze sweep line on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-clay transition-transform duration-400 ease-[var(--ease-soft)] group-hover/benefit:scale-x-100 rtl:origin-right"
      />

      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center border border-ink/12 bg-cream text-clay transition-all duration-350 ease-[var(--ease-soft)] group-hover/benefit:border-clay group-hover/benefit:bg-clay group-hover/benefit:text-white">
          <Icon className="size-[18px] transition-transform duration-350 group-hover/benefit:scale-110" strokeWidth={1.75} />
        </span>
        <span className="font-mono text-[11px] tabular-nums text-stone transition-colors duration-350 group-hover/benefit:text-brass">
          {formatEditorialIndex(index)}
        </span>
      </div>

      <div>
        <p className="text-[13.5px] font-semibold leading-snug text-ink transition-colors duration-350 group-hover/benefit:text-cream md:text-sm">
          {title}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-stone transition-colors duration-350 group-hover/benefit:text-cream/70">
          {sub}
        </p>
      </div>
    </div>
  );
}
