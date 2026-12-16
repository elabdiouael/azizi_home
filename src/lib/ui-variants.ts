export type ButtonVariant = "primary" | "clay" | "outline" | "ghost" | "ivory" | "whatsapp";
export type ButtonSize = "xs" | "sm" | "md" | "lg";

export type ProductBadgeState =
  | { kind: "sold-out" }
  | { kind: "discount"; percent: number }
  | { kind: "new" }
  | null;

export function resolveProductBadge(input: {
  stock: number;
  discountPercent: number;
  isNew?: boolean;
}): ProductBadgeState {
  if (input.stock <= 0) return { kind: "sold-out" };
  if (input.discountPercent > 0) return { kind: "discount", percent: input.discountPercent };
  if (input.isNew) return { kind: "new" };
  return null;
}

export function formatEditorialIndex(index: number): string {
  const n = Math.max(1, Math.floor(index) + 1);
  return n < 10 ? `0${n}` : String(n);
}

export function getButtonVariantClasses(variant: ButtonVariant): {
  root: string;
  curtain: string;
} {
  switch (variant) {
    case "primary":
      return {
        root: "border border-ink bg-ink text-cream hover:border-clay hover:text-white shadow-[0_10px_28px_-14px_rgb(20_18_16/0.5)] hover:shadow-[0_14px_34px_-12px_rgb(158_83_46/0.45)]",
        curtain: "bg-clay",
      };
    case "clay":
      return {
        root: "border border-clay bg-clay text-white hover:border-ink hover:text-cream shadow-[0_10px_28px_-14px_rgb(158_83_46/0.55)] hover:shadow-[0_14px_34px_-12px_rgb(20_18_16/0.45)]",
        curtain: "bg-ink",
      };
    case "outline":
      return {
        root: "border border-ink/22 bg-paper/75 text-ink hover:border-ink hover:text-cream",
        curtain: "bg-ink",
      };
    case "ivory":
      return {
        root: "border border-cream/80 bg-cream text-ink hover:border-clay hover:text-white shadow-[0_10px_28px_-14px_rgb(0_0_0/0.35)]",
        curtain: "bg-clay",
      };
    case "whatsapp":
      return {
        root: "border border-[#1E9E4F] bg-[#1FA855] text-white hover:border-[#137238] hover:text-white shadow-[0_10px_26px_-14px_rgb(31_168_85/0.55)]",
        curtain: "bg-[#137238]",
      };
    case "ghost":
      return {
        root: "border border-transparent bg-transparent text-ink hover:border-ink/15 hover:text-ink",
        curtain: "bg-linen/90",
      };
  }
}

export function getButtonSizeClasses(size: ButtonSize): string {
  switch (size) {
    case "xs":
      return "min-h-9 px-3.5 py-2 text-[11.5px] tracking-[0.1em]";
    case "sm":
      return "min-h-10 px-5 py-2.5 text-xs tracking-[0.11em]";
    case "md":
      return "min-h-12 px-6 py-3 text-[13px] tracking-[0.09em]";
    case "lg":
      return "min-h-[54px] px-8 py-3.5 text-[13.5px] tracking-[0.1em]";
  }
}
