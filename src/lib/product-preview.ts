export type Model3DArchetype =
  | "salon"
  | "corner-sofa"
  | "sofa"
  | "armchair"
  | "bed"
  | "dining-table"
  | "coffee-table"
  | "lamp"
  | "mirror";

export type SwatchSpec = {
  hex: string;
  accentHex: string;
  roughness: number;
  sheen: number;
};

const COLOR_MAP: Record<string, SwatchSpec> = {
  "beige sable": { hex: "#d6c5ae", accentHex: "#8c6b48", roughness: 0.86, sheen: 0.4 },
  beige: { hex: "#d9cbb7", accentHex: "#9b7a54", roughness: 0.85, sheen: 0.35 },
  ecru: { hex: "#ece5d8", accentHex: "#a98c68", roughness: 0.9, sheen: 0.45 },
  "ecru & noir": { hex: "#e8e0d2", accentHex: "#2a2520", roughness: 0.92, sheen: 0.3 },
  "blanc casse": { hex: "#f1ece2", accentHex: "#b39672", roughness: 0.92, sheen: 0.5 },
  blanc: { hex: "#f4f1ea", accentHex: "#c9b89e", roughness: 0.85, sheen: 0.35 },
  "gris perle": { hex: "#c2beb7", accentHex: "#6f6a63", roughness: 0.84, sheen: 0.45 },
  "gris clair": { hex: "#c8c4bc", accentHex: "#7c756c", roughness: 0.82, sheen: 0.5 },
  "gris anthracite": { hex: "#434240", accentHex: "#9b8462", roughness: 0.84, sheen: 0.5 },
  "vert olive": { hex: "#61684c", accentHex: "#c5a87a", roughness: 0.82, sheen: 0.55 },
  "vert sauge": { hex: "#7d927c", accentHex: "#c89b6e", roughness: 0.84, sheen: 0.5 },
  "vert emeraude": { hex: "#285947", accentHex: "#cfa45b", roughness: 0.72, sheen: 0.75 },
  vert: { hex: "#5a7257", accentHex: "#c9a66b", roughness: 0.8, sheen: 0.55 },
  terracotta: { hex: "#b4623e", accentHex: "#e1ccb1", roughness: 0.83, sheen: 0.55 },
  caramel: { hex: "#a96e40", accentHex: "#e6d8c3", roughness: 0.78, sheen: 0.45 },
  camel: { hex: "#b57b46", accentHex: "#5d3a1e", roughness: 0.65, sheen: 0.35 },
  bordeaux: { hex: "#6f2730", accentHex: "#cfa25c", roughness: 0.72, sheen: 0.75 },
  "bleu nuit": { hex: "#233349", accentHex: "#d1a85f", roughness: 0.74, sheen: 0.75 },
  "bleu canard": { hex: "#2a5c68", accentHex: "#d4ae6a", roughness: 0.75, sheen: 0.7 },
  bleu: { hex: "#35557a", accentHex: "#e2d4bf", roughness: 0.78, sheen: 0.5 },
  or: { hex: "#c59d52", accentHex: "#533c1b", roughness: 0.32, sheen: 0.3 },
  moutarde: { hex: "#c49431", accentHex: "#5b4827", roughness: 0.76, sheen: 0.65 },
  "rose poudre": { hex: "#cfa6a0", accentHex: "#8d6b5e", roughness: 0.82, sheen: 0.55 },
  "chene naturel": { hex: "#b99264", accentHex: "#6f5032", roughness: 0.65, sheen: 0.2 },
  noyer: { hex: "#5e402b", accentHex: "#c49a5d", roughness: 0.58, sheen: 0.2 },
  naturel: { hex: "#c7a373", accentHex: "#7b5a36", roughness: 0.8, sheen: 0.2 },
  noir: { hex: "#282522", accentHex: "#c29b58", roughness: 0.72, sheen: 0.35 },
  "cuivre brosse": { hex: "#b87344", accentHex: "#442a1b", roughness: 0.3, sheen: 0.2 },
  "laiton dore": { hex: "#c9a050", accentHex: "#3e3120", roughness: 0.28, sheen: 0.2 },
  travertin: { hex: "#d8cbb8", accentHex: "#9e8b73", roughness: 0.76, sheen: 0.15 },
};

function normalizeKey(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function resolveColorSpec(colorName?: string | null): SwatchSpec {
  if (!colorName) {
    return { hex: "#c79a6b", accentHex: "#7b5a3c", roughness: 0.82, sheen: 0.45 };
  }
  const key = normalizeKey(colorName);
  if (COLOR_MAP[key]) return COLOR_MAP[key];
  for (const [k, spec] of Object.entries(COLOR_MAP)) {
    if (key.includes(k) || k.includes(key)) return spec;
  }
  return { hex: "#c29568", accentHex: "#775a3d", roughness: 0.82, sheen: 0.45 };
}

export function resolveColorHex(colorName?: string | null): string {
  return resolveColorSpec(colorName).hex;
}

const VALID_ARCHETYPES: readonly Model3DArchetype[] = [
  "salon",
  "corner-sofa",
  "sofa",
  "armchair",
  "bed",
  "dining-table",
  "coffee-table",
  "lamp",
  "mirror",
];

export function resolveModelArchetype(input: {
  model3d?: string | null;
  slug?: string | null;
  name?: string | null;
  categorySlug?: string | null;
}): Model3DArchetype {
  const haystack = normalizeKey(
    [input.slug, input.name, input.categorySlug].filter(Boolean).join(" "),
  );
  const isCornerSofaName =
    haystack.includes("angle") ||
    haystack.includes("corner") ||
    haystack.includes("meridienne") ||
    haystack.includes("sectionnel");

  if (input.model3d && VALID_ARCHETYPES.includes(input.model3d as Model3DArchetype)) {
    if (input.model3d === "sofa" && isCornerSofaName) {
      return "corner-sofa";
    }
    return input.model3d as Model3DArchetype;
  }
  if (haystack.includes("salon") || haystack.includes("sedari") || haystack.includes("beldi")) {
    return "salon";
  }
  if (haystack.includes("lit") || haystack.includes("chambre") || haystack.includes("chevet")) {
    return "bed";
  }
  if (haystack.includes("fauteuil") || haystack.includes("chaise") || haystack.includes("pouf")) {
    return "armchair";
  }
  if (haystack.includes("canape") || haystack.includes("lounge") || haystack.includes("oslo")) {
    return isCornerSofaName ? "corner-sofa" : "sofa";
  }
  if (haystack.includes("manger") || haystack.includes("buffet") || haystack.includes("cedre")) {
    return "dining-table";
  }
  if (haystack.includes("table") || haystack.includes("travertin") || haystack.includes("mosaique") || haystack.includes("tapis") || haystack.includes("coussin")) {
    return "coffee-table";
  }
  if (haystack.includes("lampe") || haystack.includes("lanterne") || haystack.includes("suspension") || haystack.includes("luminaire")) {
    return "lamp";
  }
  if (haystack.includes("miroir") || haystack.includes("vase") || haystack.includes("decor")) {
    return "mirror";
  }
  return "sofa";
}

export type CartSummaryInput = {
  items: { price: number; qty: number }[];
  shippingFee: number;
  freeShippingThreshold: number;
  discount?: number;
};

export function computeCartSummary({
  items,
  shippingFee,
  freeShippingThreshold,
  discount = 0,
}: CartSummaryInput) {
  const subtotal = items.reduce((acc, item) => acc + Math.max(0, item.price) * Math.max(0, item.qty), 0);
  const count = items.reduce((acc, item) => acc + Math.max(0, item.qty), 0);
  const safeDiscount = Math.min(subtotal, Math.max(0, discount));
  const shipping =
    subtotal <= 0
      ? 0
      : freeShippingThreshold > 0 && subtotal >= freeShippingThreshold
        ? 0
        : Math.max(0, shippingFee);
  const freeShippingRemaining =
    freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - subtotal) : 0;
  const freeShippingProgress =
    freeShippingThreshold > 0 ? Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100)) : 100;
  const total = Math.max(0, subtotal - safeDiscount + shipping);

  return {
    count,
    subtotal,
    discount: safeDiscount,
    shipping,
    total,
    freeShippingRemaining,
    freeShippingProgress,
    qualifiesFreeShipping: shipping === 0 && subtotal > 0,
  };
}

export function getMobileStickyRatio(
  viewportHeight: number,
  topBarHeight = 52,
  bottomBarHeight = 60,
): number {
  if (viewportHeight <= 0) return 0;
  return (topBarHeight + bottomBarHeight) / viewportHeight;
}
