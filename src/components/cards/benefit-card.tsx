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
    <div className="group/benefit relative flex flex-col justify-between gap-4 overflow-hidden rounded-[22px] border border-ink/10 bg-paper/84 px-4 py-5 shadow-[0_14px_34px_-26px_rgba(20,18,16,0.22)] transition-all duration-350 ease-[var(--ease-soft)] hover:-translate-y-1 hover:border-ink hover:bg-ink hover:text-cream hover:shadow-[0_24px_48px_-24px_rgba(20,18,16,0.45)] md:px-6 md:py-6">
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-full border border-ink/12 bg-cream text-clay transition-all duration-350 ease-[var(--ease-soft)] group-hover/benefit:border-clay group-hover/benefit:bg-clay group-hover/benefit:text-white">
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
