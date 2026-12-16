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
  orb: string;
  sheen: string;
} {
  switch (variant) {
    case "primary":
      return {
        root: "border border-ink/90 bg-ink bg-gradient-to-b from-[#24201C] to-[#141210] text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_14px_30px_-14px_rgba(20,18,16,0.58)] hover:border-clay hover:text-white hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_18px_36px_-12px_rgba(158,83,46,0.52)]",
        curtain: "bg-clay",
        orb: "bg-cream/14 text-cream ring-1 ring-cream/20 group-hover/btn:bg-white group-hover/btn:text-clay group-hover/btn:ring-white/40",
        sheen: "via-white/22",
      };
    case "clay":
      return {
        root: "border border-clay/90 bg-clay bg-gradient-to-b from-[#B5643A] to-[#954B27] text-white shadow-[inset_0_1px_0_rgba(255,244,232,0.28),0_16px_34px_-14px_rgba(158,83,46,0.62)] hover:border-ink hover:text-cream hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_18px_36px_-12px_rgba(20,18,16,0.55)]",
        curtain: "bg-ink",
        orb: "bg-white/18 text-white ring-1 ring-white/28 group-hover/btn:bg-brass group-hover/btn:text-ink group-hover/btn:ring-brass",
        sheen: "via-amber-100/28",
      };
    case "outline":
      return {
        root: "border border-ink/18 bg-paper/92 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_24px_-16px_rgba(20,18,16,0.22)] hover:border-ink hover:text-cream hover:shadow-[0_16px_32px_-14px_rgba(20,18,16,0.42)]",
        curtain: "bg-ink",
        orb: "bg-ink/[0.06] text-ink ring-1 ring-ink/12 group-hover/btn:bg-clay group-hover/btn:text-white group-hover/btn:ring-clay",
        sheen: "via-brass/25",
      };
    case "ivory":
      return {
        root: "border border-cream/80 bg-paper text-ink shadow-[inset_0_1px_0_rgba(255,255,255,1),0_14px_30px_-14px_rgba(0,0,0,0.38)] hover:border-clay hover:text-white hover:shadow-[0_18px_36px_-12px_rgba(158,83,46,0.48)]",
        curtain: "bg-clay",
        orb: "bg-ink/8 text-ink ring-1 ring-ink/12 group-hover/btn:bg-white group-hover/btn:text-clay group-hover/btn:ring-white/40",
        sheen: "via-brass/30",
      };
    case "whatsapp":
      return {
        root: "border border-[#146B43] bg-[#146B43] bg-gradient-to-b from-[#1A8454] to-[#115E3C] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_14px_30px_-14px_rgba(17,94,60,0.58)] hover:border-[#0B3E27] hover:text-white hover:shadow-[0_18px_36px_-12px_rgba(11,62,39,0.58)]",
        curtain: "bg-[#0B3E27]",
        orb: "bg-white/16 text-white ring-1 ring-white/26 group-hover/btn:bg-white group-hover/btn:text-[#0F5A38] group-hover/btn:ring-white",
        sheen: "via-emerald-100/24",
      };
    case "ghost":
      return {
        root: "border border-transparent bg-transparent text-ink hover:border-ink/14 hover:text-ink",
        curtain: "bg-linen/90",
        orb: "bg-ink/[0.06] text-ink group-hover/btn:bg-ink group-hover/btn:text-cream",
        sheen: "via-white/30",
      };
  }
}

export function getButtonSizeClasses(size: ButtonSize): string {
  switch (size) {
    case "xs":
      return "min-h-9 px-4 py-1.5 text-[11.5px] tracking-[0.06em]";
    case "sm":
      return "min-h-10 px-5 py-2 text-xs tracking-[0.06em]";
    case "md":
      return "min-h-12 px-5.5 py-2.5 text-[13px] tracking-[0.05em]";
    case "lg":
      return "min-h-[54px] px-6 py-3 text-[13.5px] tracking-[0.05em]";
  }
}
