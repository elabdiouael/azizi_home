import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, ne, or, sql, gt, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { buildFallbackCatalog } from "@/db/seed-data";

const { products, categories } = schema;

let fallbackCache: ReturnType<typeof buildFallbackCatalog> | null = null;
function getFallback() {
  if (!fallbackCache) fallbackCache = buildFallbackCatalog();
  return fallbackCache;
}

async function withDbFallback<T>(query: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    await ensureDbReady();
    return await query();
  } catch (err) {
    console.error("[data] Database query failed, using catalog fallback:", err);
    return fallback();
  }
}

export async function getCategories() {
  return withDbFallback(
    () => db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    () => getFallback().categories,
  );
}

export async function getCategoriesWithCounts() {
  return withDbFallback(
    async () => {
      const rows = await db
        .select({
          category: categories,
          count: sql<number>`count(${products.id})`.mapWith(Number),
        })
        .from(categories)
        .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.active, true)))
        .groupBy(categories.id)
        .orderBy(asc(categories.sortOrder), asc(categories.name));
      return rows.map((r) => ({ ...r.category, count: r.count }));
    },
    () => {
      const fb = getFallback();
      return fb.categories.map((c) => ({
        ...c,
        count: fb.products.filter((p) => p.active && p.categoryId === c.id).length,
      }));
    },
  );
}

export async function getFeaturedProducts(limit = 8) {
  return withDbFallback(
    () =>
      db
        .select()
        .from(products)
        .where(and(eq(products.active, true), eq(products.featured, true)))
        .orderBy(desc(products.updatedAt))
        .limit(limit),
    () => getFallback().products.filter((p) => p.active && p.featured).slice(0, limit),
  );
}

export async function getNewProducts(limit = 8) {
  return withDbFallback(
    () =>
      db
        .select()
        .from(products)
        .where(eq(products.active, true))
        .orderBy(desc(products.createdAt), desc(products.id))
        .limit(limit),
    () => getFallback().products.filter((p) => p.active).slice(0, limit),
  );
}

export type ShopQuery = {
  q?: string;
  cat?: string;
  min?: number;
  max?: number;
  promo?: boolean;
  instock?: boolean;
  sort?: string;
  page?: number;
};

export const PAGE_SIZE = 12;

export async function searchProducts(query: ShopQuery) {
  const page = Math.max(1, query.page ?? 1);

  return withDbFallback(
    async () => {
      const where: SQL[] = [eq(products.active, true)];
      if (query.q) {
        const term = `%${query.q.toLowerCase()}%`;
        where.push(
          or(
            like(sql`lower(${products.name})`, term),
            like(products.nameAr, term),
            like(sql`lower(coalesce(${products.description}, ''))`, term),
          )!,
        );
      }
      if (query.cat) {
        const cat = await db.query.categories.findFirst({ where: eq(categories.slug, query.cat) });
        if (cat) where.push(eq(products.categoryId, cat.id));
        else where.push(sql`0`);
      }
      if (query.min != null && !Number.isNaN(query.min)) where.push(gte(products.price, query.min));
      if (query.max != null && !Number.isNaN(query.max)) where.push(lte(products.price, query.max));
      if (query.promo) where.push(and(isNotNull(products.compareAtPrice), gt(products.compareAtPrice, products.price))!);
      if (query.instock) where.push(gt(products.stock, 0));

      const orderBy =
        query.sort === "price-asc"
          ? [asc(products.price)]
          : query.sort === "price-desc"
            ? [desc(products.price)]
            : query.sort === "name"
              ? [asc(products.name)]
              : [desc(products.createdAt), desc(products.id)];

      const [items, [{ total }]] = await Promise.all([
        db
          .select()
          .from(products)
          .where(and(...where))
          .orderBy(...orderBy)
          .limit(PAGE_SIZE)
          .offset((page - 1) * PAGE_SIZE),
        db
          .select({ total: sql<number>`count(*)`.mapWith(Number) })
          .from(products)
          .where(and(...where)),
      ]);
      return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
    },
    () => {
      const fb = getFallback();
      let list = fb.products.filter((p) => p.active);
      if (query.q) {
        const term = query.q.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(term) ||
            (p.nameAr ?? "").includes(query.q!) ||
            (p.description ?? "").toLowerCase().includes(term),
        );
      }
      if (query.cat) {
        const cat = fb.categories.find((c) => c.slug === query.cat);
        list = cat ? list.filter((p) => p.categoryId === cat.id) : [];
      }
      if (query.min != null && !Number.isNaN(query.min)) list = list.filter((p) => p.price >= query.min!);
      if (query.max != null && !Number.isNaN(query.max)) list = list.filter((p) => p.price <= query.max!);
      if (query.promo) list = list.filter((p) => p.compareAtPrice != null && p.compareAtPrice > p.price);
      if (query.instock) list = list.filter((p) => p.stock > 0);
      if (query.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
      else if (query.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
      else if (query.sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));

      const total = list.length;
      const items = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
      return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
    },
  );
}

export async function getProductBySlug(slug: string) {
  return withDbFallback(
    async () => {
      const rows = await db
        .select({ product: products, category: categories })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(and(eq(products.slug, slug), eq(products.active, true)))
        .limit(1);
      return rows[0] ?? null;
    },
    () => {
      const fb = getFallback();
      const product = fb.products.find((p) => p.slug === slug && p.active);
      if (!product) return null;
      const category = fb.categories.find((c) => c.id === product.categoryId) ?? null;
      return { product, category };
    },
  );
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
  return withDbFallback(
    async () => {
      const base = and(eq(products.active, true), ne(products.id, productId));
      const sameCat = categoryId
        ? await db
            .select()
            .from(products)
            .where(and(base, eq(products.categoryId, categoryId)))
            .orderBy(sql`random()`)
            .limit(limit)
        : [];
      if (sameCat.length >= limit) return sameCat;
      const exclude = [productId, ...sameCat.map((p) => p.id)];
      const others = await db
        .select()
        .from(products)
        .where(and(eq(products.active, true), sql`${products.id} not in ${exclude}`))
        .orderBy(sql`random()`)
        .limit(limit - sameCat.length);
      return [...sameCat, ...others];
    },
    () => {
      const fb = getFallback().products.filter((p) => p.active && p.id !== productId);
      const same = categoryId ? fb.filter((p) => p.categoryId === categoryId) : [];
      const rest = fb.filter((p) => p.categoryId !== categoryId);
      return [...same, ...rest].slice(0, limit);
    },
  );
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  return withDbFallback(
    () =>
      db
        .select()
        .from(products)
        .where(and(inArray(products.id, ids), eq(products.active, true))),
    () => {
      const set = new Set(ids);
      return getFallback().products.filter((p) => p.active && set.has(p.id));
    },
  );
}
