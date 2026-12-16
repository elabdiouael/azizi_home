import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { resolveSiteUrl } from "@/lib/runtime-config";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = resolveSiteUrl(process.env);
  try {
    await ensureDbReady();
    const [products, categories] = await Promise.all([
      db.select({ slug: schema.products.slug, updatedAt: schema.products.updatedAt }).from(schema.products).where(eq(schema.products.active, true)),
      db.select({ slug: schema.categories.slug }).from(schema.categories),
    ]);
    return [
      { url: `${base}/`, changeFrequency: "daily", priority: 1 },
      { url: `${base}/boutique`, changeFrequency: "daily", priority: 0.9 },
      { url: `${base}/a-propos`, priority: 0.4 },
      { url: `${base}/contact`, priority: 0.4 },
      ...categories.map((c) => ({ url: `${base}/boutique?cat=${c.slug}`, priority: 0.7 })),
      ...products.map((p) => ({ url: `${base}/produit/${p.slug}`, lastModified: p.updatedAt, priority: 0.8 })),
    ];
  } catch {
    return [
      { url: `${base}/`, changeFrequency: "daily", priority: 1 },
      { url: `${base}/boutique`, changeFrequency: "daily", priority: 0.9 },
    ];
  }
}
