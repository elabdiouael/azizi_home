/**
 * Creates/updates the database schema, then seeds rich demo content with
 * local studio photography, playable showroom videos, and 3D furniture models.
 *   npm run setup                  -> migrate + seed if empty
 *   npm run setup -- --reset-demo  -> wipe catalogue/orders and reseed rich demo data
 */
import { sql } from "drizzle-orm";
import { client, db, schema } from "../src/db";
import { bootstrapDatabase } from "../src/db/bootstrap";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "../src/db/seed-data";

async function seedDemoOrders() {
  const prods = await db.select().from(schema.products);
  if (prods.length === 0) return;

  const [{ n: orderCount }] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(schema.orders);
  if (orderCount > 0) return;

  const names = [
    "Salma Benali",
    "Youssef El Amrani",
    "Imane Tazi",
    "Karim Berrada",
    "Nadia Ouazzani",
    "Omar Chraibi",
    "Hajar Alaoui",
    "Mehdi Bennis",
    "Sara Idrissi",
    "Anas Fassi",
  ];
  const cities = ["Casablanca", "Rabat", "Marrakech", "Tanger", "Fès", "Agadir", "Kénitra", "Meknès"];
  const statuses = [
    "delivered",
    "delivered",
    "delivered",
    "shipped",
    "confirmed",
    "preparing",
    "new",
    "new",
    "cancelled",
    "delivered",
  ] as const;
  const now = Date.now();
  for (let i = 0; i < 30; i++) {
    const n = 1 + (i % 3);
    const picked = Array.from({ length: n }, (_, k) => prods[(i * 7 + k * 5) % prods.length]);
    const items = picked.map((p, k) => ({ p, qty: 1 + ((i + k) % 2) }));
    const subtotal = items.reduce((s, x) => s + x.p.price * x.qty, 0);
    const shipping = subtotal >= 3000 ? 0 : 49;
    const status = statuses[i % statuses.length];
    const created = new Date(now - (i * 0.95 + 0.2) * 86400000);
    const [order] = await db
      .insert(schema.orders)
      .values({
        number: `AZ${10001 + i}`,
        customerName: names[i % names.length],
        phone: `06${String(10000000 + ((i * 7919) % 89999999)).padStart(8, "0")}`,
        city: cities[i % cities.length],
        address: `${12 + i} Rue des Orangers, Quartier ${["Maârif", "Agdal", "Guéliz", "Malabata", "Hay Riad"][i % 5]}`,
        subtotal,
        shippingFee: shipping,
        total: subtotal + shipping,
        status,
        createdAt: created,
        updatedAt: created,
      })
      .returning();
    await db.insert(schema.orderItems).values(
      items.map((x) => ({
        orderId: order.id,
        productId: x.p.id,
        name: x.p.name,
        image: x.p.images[0] ?? null,
        price: x.p.price,
        quantity: x.qty,
        color: x.p.colors[0] ?? null,
      })),
    );
    await db.insert(schema.orderEvents).values({ orderId: order.id, status: "new", createdAt: created });
    if (status !== "new") {
      await db.insert(schema.orderEvents).values({
        orderId: order.id,
        status,
        createdAt: new Date(created.getTime() + 3600_000 * 18),
      });
    }
  }
  console.log("✓ 30 commandes de démonstration");
}

async function main() {
  const noDemo = process.argv.includes("--no-demo");
  const reset = process.argv.includes("--reset-demo");

  await bootstrapDatabase(client, db, { seedDemo: false });
  console.log("✓ Base de données à jour");

  if (reset) {
    await db.delete(schema.orderEvents);
    await db.delete(schema.orderItems);
    await db.delete(schema.orders);
    await db.delete(schema.products);
    await db.delete(schema.categories);
    await db.delete(schema.coupons);
    await db.delete(schema.messages);
    await db.delete(schema.settings);
    console.log("✓ Données réinitialisées");
  }

  await bootstrapDatabase(client, db, { seedDemo: !noDemo });

  if (!noDemo) {
    console.log(`✓ ${SEED_CATEGORIES.length} catégories et ${SEED_PRODUCTS.length} produits (photos + vidéos + 3D)`);
    await seedDemoOrders();
  }

  console.log("Terminé.");
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
