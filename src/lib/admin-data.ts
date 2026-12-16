import { and, asc, desc, eq, gte, like, lte, notInArray, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import type { OrderStatus } from "@/db/schema";

const { orders, orderItems, products, messages } = schema;
const VALID = notInArray(orders.status, ["cancelled", "returned"]);

export async function getDashboard(days = 30) {
  await ensureDbReady();
  const since = new Date(Date.now() - days * 86400_000);
  const prevSince = new Date(Date.now() - 2 * days * 86400_000);

  const [cur] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)`.mapWith(Number),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(orders)
    .where(and(VALID, gte(orders.createdAt, since)));
  const [prev] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)`.mapWith(Number),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(orders)
    .where(and(VALID, gte(orders.createdAt, prevSince), lte(orders.createdAt, since)));

  const statusRows = await db
    .select({ status: orders.status, n: sql<number>`count(*)`.mapWith(Number) })
    .from(orders)
    .groupBy(orders.status);
  const statusCounts = Object.fromEntries(statusRows.map((r) => [r.status, r.n])) as Partial<Record<OrderStatus, number>>;

  const daily = await db
    .select({
      day: sql<string>`date(${orders.createdAt}, 'unixepoch')`,
      revenue: sql<number>`coalesce(sum(${orders.total}), 0)`.mapWith(Number),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(orders)
    .where(and(VALID, gte(orders.createdAt, since)))
    .groupBy(sql`1`)
    .orderBy(sql`1`);

  const series: { day: string; revenue: number; count: number }[] = [];
  const map = new Map(daily.map((d) => [d.day, d]));
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    series.push({ day: d, revenue: map.get(d)?.revenue ?? 0, count: map.get(d)?.count ?? 0 });
  }

  const topProducts = await db
    .select({
      productId: orderItems.productId,
      name: orderItems.name,
      image: sql<string | null>`max(${orderItems.image})`,
      qty: sql<number>`sum(${orderItems.quantity})`.mapWith(Number),
      revenue: sql<number>`sum(${orderItems.quantity} * ${orderItems.price})`.mapWith(Number),
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(and(VALID, gte(orders.createdAt, since)))
    .groupBy(orderItems.productId, orderItems.name)
    .orderBy(desc(sql`4`))
    .limit(5);

  const lowStock = await db
    .select({ id: products.id, name: products.name, stock: products.stock, image: sql<string | null>`json_extract(${products.images}, '$[0]')` })
    .from(products)
    .where(and(eq(products.active, true), lte(products.stock, 3)))
    .orderBy(asc(products.stock))
    .limit(6);

  const recent = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(7);

  const [{ unread }] = await db
    .select({ unread: sql<number>`count(*)`.mapWith(Number) })
    .from(messages)
    .where(eq(messages.read, false));

  const [{ customers }] = await db
    .select({ customers: sql<number>`count(distinct ${orders.phone})`.mapWith(Number) })
    .from(orders);

  return { cur, prev, statusCounts, series, topProducts, lowStock, recent, unread, customers };
}

export async function listOrders(opts: { status?: string; q?: string; page?: number }) {
  await ensureDbReady();
  const where: SQL[] = [];
  if (opts.status && opts.status !== "all") where.push(eq(orders.status, opts.status as OrderStatus));
  if (opts.q) {
    const t = `%${opts.q}%`;
    where.push(or(like(orders.number, t), like(orders.customerName, t), like(orders.phone, t), like(orders.city, t))!);
  }
  const page = Math.max(1, opts.page ?? 1);
  const size = 20;
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        order: orders,
        items: sql<number>`(select coalesce(sum(quantity),0) from order_items where order_id = ${orders.id})`.mapWith(Number),
      })
      .from(orders)
      .where(cond)
      .orderBy(desc(orders.createdAt))
      .limit(size)
      .offset((page - 1) * size),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(orders).where(cond),
  ]);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / size)) };
}

export async function listCustomers(q?: string) {
  await ensureDbReady();
  const cond = q
    ? or(like(orders.customerName, `%${q}%`), like(orders.phone, `%${q}%`), like(orders.city, `%${q}%`))
    : undefined;
  return db
    .select({
      phone: orders.phone,
      name: sql<string>`(select customer_name from orders o2 where o2.phone = ${orders.phone} order by created_at desc limit 1)`,
      city: sql<string>`(select city from orders o2 where o2.phone = ${orders.phone} order by created_at desc limit 1)`,
      orders: sql<number>`count(*)`.mapWith(Number),
      spent: sql<number>`coalesce(sum(case when ${orders.status} in ('cancelled','returned') then 0 else ${orders.total} end), 0)`.mapWith(Number),
      last: sql<number>`max(${orders.createdAt})`.mapWith(Number),
    })
    .from(orders)
    .where(cond)
    .groupBy(orders.phone)
    .orderBy(desc(sql`6`))
    .limit(300);
}

export async function unreadMessagesCount() {
  await ensureDbReady();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(messages)
    .where(eq(messages.read, false));
  return n;
}

export async function newOrdersCount() {
  await ensureDbReady();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(orders)
    .where(eq(orders.status, "new"));
  return n;
}
