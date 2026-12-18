"use client";

import { resolveColorHex } from "@/lib/product-preview";

export function ProductSwatches({
  colors,
  selectedColor,
  onSelect,
  ariaLabel,
  night = false,
}: {
  night?: boolean;
  colors: string[];
  selectedColor: string | null;
  onSelect: (color: string) => void;
  ariaLabel: string;
}) {
  if (colors.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5" aria-label={ariaLabel}>
      {colors.slice(0, 4).map((c) => {
        const hex = resolveColorHex(c);
        const active = selectedColor === c;
        return (
          <button
            key={c}
            type="button"
            onClick={() => onSelect(c)}
            title={c}
            aria-label={c}
            aria-pressed={active}
            className={`relative size-4 cursor-pointer rounded-full ring-1 transition-all duration-250 ease-[var(--ease-soft)] active:scale-90 ${
              night ? "ring-offset-navy-deep" : "ring-offset-paper"
            } ${
              active
                ? "scale-110 ring-gold ring-offset-2"
                : `${night ? "ring-cream/30" : "ring-ink/20"} hover:scale-115 hover:ring-gold hover:ring-offset-1`
            }`}
            style={{ backgroundColor: hex }}
          />
        );
      })}
      {colors.length > 4 && (
        <span className="font-mono text-[10.5px] tabular-nums text-stone">
          +{colors.length - 4}
        </span>
      )}
    </div>
  );
}
