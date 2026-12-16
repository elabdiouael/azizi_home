export type CardProduct = {
  id: number;
  slug: string;
  name: string;
  nameAr: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  videoUrl?: string | null;
  model3d?: string | null;
  model3dUrl?: string | null;
  spinFrames?: string[];
  colors: string[];
  dimensions?: string | null;
  material?: string | null;
  stock: number;
  createdAt: Date;
  isNew?: boolean;
};

export function toCard(p: CardProduct): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameAr: p.nameAr,
    description: p.description ?? null,
    descriptionAr: p.descriptionAr ?? null,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images,
    videoUrl: p.videoUrl ?? null,
    model3d: p.model3d ?? null,
    model3dUrl: p.model3dUrl ?? null,
    spinFrames: Array.isArray(p.spinFrames) ? p.spinFrames : [],
    colors: p.colors,
    dimensions: p.dimensions ?? null,
    material: p.material ?? null,
    stock: p.stock,
    createdAt: p.createdAt,
    isNew: Date.now() - new Date(p.createdAt).getTime() < 1000 * 60 * 60 * 24 * 30,
  };
}
