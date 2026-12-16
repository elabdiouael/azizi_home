import type { Client } from "@libsql/client";
import type { LibSQLDatabase } from "drizzle-orm/libsql";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { client as defaultClient, db as defaultDb, schema } from "./index";
import {
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_MESSAGES,
  SEED_PRODUCTS,
  slugify,
} from "./seed-data";
import { DEFAULT_SETTINGS } from "../lib/settings-defaults";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admins (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS admins_email_unique ON admins (email)`,
  `CREATE TABLE IF NOT EXISTS categories (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    name_ar text,
    slug text NOT NULL,
    description text,
    description_ar text,
    image text,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_unique ON categories (slug)`,
  `CREATE TABLE IF NOT EXISTS coupons (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    code text NOT NULL,
    type text DEFAULT 'percent' NOT NULL,
    value integer NOT NULL,
    min_order integer DEFAULT 0 NOT NULL,
    max_uses integer,
    used_count integer DEFAULT 0 NOT NULL,
    active integer DEFAULT 1 NOT NULL,
    expires_at integer,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS coupons_code_unique ON coupons (code)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    phone text,
    email text,
    message text NOT NULL,
    read integer DEFAULT 0 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    number text NOT NULL,
    customer_name text NOT NULL,
    phone text NOT NULL,
    email text,
    city text NOT NULL,
    address text NOT NULL,
    note text,
    subtotal integer NOT NULL,
    discount integer DEFAULT 0 NOT NULL,
    shipping_fee integer DEFAULT 0 NOT NULL,
    total integer NOT NULL,
    coupon_code text,
    payment_method text DEFAULT 'cod' NOT NULL,
    status text DEFAULT 'new' NOT NULL,
    admin_note text,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    updated_at integer DEFAULT (unixepoch()) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS orders_number_unique ON orders (number)`,
  `CREATE INDEX IF NOT EXISTS orders_status_idx ON orders (status)`,
  `CREATE INDEX IF NOT EXISTS orders_phone_idx ON orders (phone)`,
  `CREATE TABLE IF NOT EXISTS products (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    name text NOT NULL,
    name_ar text,
    slug text NOT NULL,
    description text,
    description_ar text,
    price integer NOT NULL,
    compare_at_price integer,
    stock integer DEFAULT 0 NOT NULL,
    sku text,
    category_id integer,
    images text DEFAULT '[]' NOT NULL,
    video_url text,
    model_3d text,
    model_3d_url text,
    spin_frames text DEFAULT '[]' NOT NULL,
    colors text DEFAULT '[]' NOT NULL,
    dimensions text,
    material text,
    featured integer DEFAULT 0 NOT NULL,
    active integer DEFAULT 1 NOT NULL,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    updated_at integer DEFAULT (unixepoch()) NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE no action ON DELETE set null
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS products_slug_unique ON products (slug)`,
  `CREATE INDEX IF NOT EXISTS products_category_idx ON products (category_id)`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    order_id integer NOT NULL,
    product_id integer,
    name text NOT NULL,
    image text,
    price integer NOT NULL,
    quantity integer NOT NULL,
    color text,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE no action ON DELETE cascade,
    FOREIGN KEY (product_id) REFERENCES products(id) ON UPDATE no action ON DELETE set null
  )`,
  `CREATE TABLE IF NOT EXISTS order_events (
    id integer PRIMARY KEY AUTOINCREMENT NOT NULL,
    order_id integer NOT NULL,
    status text NOT NULL,
    note text,
    created_at integer DEFAULT (unixepoch()) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON UPDATE no action ON DELETE cascade
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    key text PRIMARY KEY NOT NULL,
    value text NOT NULL
  )`,
];

export async function bootstrapDatabase(
  targetClient: Client,
  targetDb: LibSQLDatabase<typeof schema>,
  opts: { seedDemo?: boolean } = {},
) {
  const seedDemo = opts.seedDemo ?? true;

  // 1. Ensure all tables and indexes exist
  for (const statement of SCHEMA_STATEMENTS) {
    await targetClient.execute(statement);
  }

  // 2. Idempotent schema upgrade for existing databases missing 3D/video columns
  const pragma = await targetClient.execute("PRAGMA table_info(products)");
  const existingCols = new Set(pragma.rows.map((row) => String(row.name ?? row[1] ?? "")));
  let upgradedProductsSchema = false;

  if (!existingCols.has("video_url")) {
    await targetClient.execute("ALTER TABLE products ADD COLUMN video_url text");
    upgradedProductsSchema = true;
  }
  if (!existingCols.has("model_3d")) {
    await targetClient.execute("ALTER TABLE products ADD COLUMN model_3d text");
    upgradedProductsSchema = true;
  }
  if (!existingCols.has("model_3d_url")) {
    await targetClient.execute("ALTER TABLE products ADD COLUMN model_3d_url text");
  }
  if (!existingCols.has("spin_frames")) {
    await targetClient.execute("ALTER TABLE products ADD COLUMN spin_frames text DEFAULT '[]' NOT NULL");
  }

  // 3. Ensure default admin exists
  const [{ n: adminCount }] = await targetDb
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.admins);

  if (adminCount === 0) {
    const email = (process.env.ADMIN_EMAIL || "admin@azizihome.ma").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "azizi2026";
    await targetDb
      .insert(schema.admins)
      .values({
        name: "Administrateur",
        email,
        passwordHash: await bcrypt.hash(password, 10),
      })
      .onConflictDoNothing();
  }

  // 4. Ensure store settings row exists
  const existingSettings = await targetDb.query.settings.findFirst({
    where: eq(schema.settings.key, "store"),
  });
  if (!existingSettings) {
    await targetDb
      .insert(schema.settings)
      .values({ key: "store", value: DEFAULT_SETTINGS })
      .onConflictDoNothing();
  }

  // 5. If catalog is empty (fresh /tmp or brand-new Turso DB), seed rich demo catalog
  const [{ n: catCount }] = await targetDb
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.categories);
  const [{ n: prodCount }] = await targetDb
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.products);

  if (seedDemo && catCount === 0 && prodCount === 0) {
    const catIds = new Map<string, number>();
    for (const [i, c] of SEED_CATEGORIES.entries()) {
      await targetDb
        .insert(schema.categories)
        .values({ ...c, sortOrder: i })
        .onConflictDoNothing();
      const row = await targetDb.query.categories.findFirst({
        where: eq(schema.categories.slug, c.slug),
      });
      if (row) catIds.set(c.slug, row.id);
    }

    const now = Math.floor(Date.now() / 1000);
    for (const [i, p] of SEED_PRODUCTS.entries()) {
      await targetDb
        .insert(schema.products)
        .values({
          name: p.name,
          nameAr: p.nameAr,
          slug: slugify(p.name),
          description: p.description,
          descriptionAr: p.descriptionAr,
          price: p.price,
          compareAtPrice: p.compare ?? null,
          stock: p.stock,
          sku: `AZ-${String(i + 1).padStart(3, "0")}`,
          categoryId: catIds.get(p.cat) ?? null,
          images: p.images,
          videoUrl: p.videoUrl,
          model3d: p.model3d,
          colors: p.colors ?? [],
          dimensions: p.dimensions ?? null,
          material: p.material ?? null,
          featured: Boolean(p.featured),
          active: true,
          createdAt: new Date((now - i * 86400 * 2) * 1000),
          updatedAt: new Date((now - i * 86400 * 2) * 1000),
        })
        .onConflictDoNothing();
    }

    await targetDb.insert(schema.coupons).values(SEED_COUPONS).onConflictDoNothing();

    const [{ n: msgCount }] = await targetDb
      .select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(schema.messages);
    if (msgCount === 0) {
      await targetDb.insert(schema.messages).values(SEED_MESSAGES);
    }
  } else if (upgradedProductsSchema && prodCount > 0) {
    // Existing database upgraded from 0000_init.sql: backfill video_url & model_3d where null
    for (const p of SEED_PRODUCTS) {
      const slug = slugify(p.name);
      await targetDb
        .update(schema.products)
        .set({
          videoUrl: sql`coalesce(${schema.products.videoUrl}, ${p.videoUrl})`,
          model3d: sql`coalesce(${schema.products.model3d}, ${p.model3d})`,
        })
        .where(eq(schema.products.slug, slug));
    }
  }
}

const globalForBootstrap = globalThis as unknown as { __aziziDbReady?: Promise<void> };

/**
 * Memoized once per server process / warm serverless container.
 * Safe to call on every entry point; resets automatically if a transient error occurs.
 */
export function ensureDbReady(): Promise<void> {
  if (!globalForBootstrap.__aziziDbReady) {
    globalForBootstrap.__aziziDbReady = bootstrapDatabase(defaultClient, defaultDb).catch((err) => {
      globalForBootstrap.__aziziDbReady = undefined;
      throw err;
    });
  }
  return globalForBootstrap.__aziziDbReady;
}
