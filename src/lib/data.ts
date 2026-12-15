import { and, asc, desc, eq, gte, inArray, isNotNull, like, lte, ne, or, sql, gt, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";

const { products, categories } = schema;

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
}

export async function getCategoriesWithCounts() {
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
}

export async function getFeaturedProducts(limit = 8) {
  return db
    .select()
    .from(products)
    .where(and(eq(products.active, true), eq(products.featured, true)))
    .orderBy(desc(products.updatedAt))
    .limit(limit);
}

export async function getNewProducts(limit = 8) {
  return db
    .select()
    .from(products)
    .where(eq(products.active, true))
    .orderBy(desc(products.createdAt), desc(products.id))
    .limit(limit);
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

  const page = Math.max(1, query.page ?? 1);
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
}

export async function getProductBySlug(slug: string) {
  const rows = await db
    .select({ product: products, category: categories })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getRelatedProducts(productId: number, categoryId: number | null, limit = 4) {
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
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  return db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.active, true)));
}
