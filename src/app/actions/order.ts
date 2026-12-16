"use server";

import { z } from "zod";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";
import { getSettings, shippingFor } from "@/lib/settings";
import { evaluateCoupon, type CouponResult } from "@/lib/coupons";
import { normalizePhone } from "@/lib/format";
import { signOrderToken } from "@/lib/order-token";

const OrderInput = z.object({
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(30),
  email: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(400),
  note: z.string().trim().max(1000).optional().or(z.literal("")),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")),
  website: z.string().optional(), // honeypot
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        qty: z.number().int().min(1).max(50),
        color: z.string().max(80).nullable().optional(),
      }),
    )
    .min(1)
    .max(50),
});

export type OrderInputType = z.infer<typeof OrderInput>;

export type PlaceOrderResult =
  | { ok: true; number: string; token: string }
  | { ok: false; error: string; field?: string };

export async function checkCoupon(code: string, subtotal: number): Promise<CouponResult> {
  return evaluateCoupon(code, Math.max(0, Math.floor(subtotal)));
}

export async function placeOrder(input: OrderInputType): Promise<PlaceOrderResult> {
  await ensureDbReady();
  const parsed = OrderInput.safeParse(input);
  if (!parsed.success) {
    const field = parsed.error.issues[0]?.path[0];
    return { ok: false, error: "Veuillez vérifier les informations saisies.", field: typeof field === "string" ? field : undefined };
  }
  const data = parsed.data;
  if (data.website) return { ok: false, error: "Erreur" }; // bot

  const phone = normalizePhone(data.phone);
  if (!phone) return { ok: false, error: "Numéro de téléphone invalide.", field: "phone" };

  const ids = [...new Set(data.items.map((i) => i.id))];
  const prods = await db.select().from(schema.products).where(inArray(schema.products.id, ids));
  const byId = new Map(prods.map((p) => [p.id, p]));

  // merge quantities per product to validate stock
  const qtyByProduct = new Map<number, number>();
  for (const it of data.items) qtyByProduct.set(it.id, (qtyByProduct.get(it.id) ?? 0) + it.qty);

  for (const [id, qty] of qtyByProduct) {
    const p = byId.get(id);
    if (!p || !p.active) return { ok: false, error: "Un produit de votre panier n'est plus disponible." };
    if (p.stock < qty)
      return {
        ok: false,
        error: p.stock > 0 ? `Stock insuffisant pour « ${p.name} » (reste ${p.stock}).` : `« ${p.name} » est en rupture de stock.`,
      };
  }

  const subtotal = data.items.reduce((s, it) => s + byId.get(it.id)!.price * it.qty, 0);
  let discount = 0;
  let couponCode: string | null = null;
  if (data.couponCode) {
    const c = await evaluateCoupon(data.couponCode, subtotal);
    if (!c.ok) return { ok: false, error: c.error, field: "couponCode" };
    discount = c.discount;
    couponCode = c.code;
  }
  const settings = await getSettings();
  const shippingFee = shippingFor(subtotal - discount, settings);
  const total = Math.max(0, subtotal - discount + shippingFee);

  try {
    const number = await db.transaction(async (tx) => {
      for (const [id, qty] of qtyByProduct) {
        const res = await tx
          .update(schema.products)
          .set({ stock: sql`${schema.products.stock} - ${qty}` })
          .where(and(eq(schema.products.id, id), gte(schema.products.stock, qty)));
        if (res.rowsAffected !== 1) throw new Error("STOCK");
      }
      const [order] = await tx
        .insert(schema.orders)
        .values({
          number: `TMP-${randomUUID()}`,
          customerName: data.customerName,
          phone,
          email: data.email || null,
          city: data.city,
          address: data.address,
          note: data.note || null,
          subtotal,
          discount,
          shippingFee,
          total,
          couponCode,
          paymentMethod: "cod",
          status: "new",
        })
        .returning({ id: schema.orders.id });
      const num = `AZ${10000 + order.id}`;
      await tx.update(schema.orders).set({ number: num }).where(eq(schema.orders.id, order.id));
      await tx.insert(schema.orderItems).values(
        data.items.map((it) => {
          const p = byId.get(it.id)!;
          return {
            orderId: order.id,
            productId: p.id,
            name: p.name,
            image: p.images[0] ?? null,
            price: p.price,
            quantity: it.qty,
            color: it.color && p.colors.includes(it.color) ? it.color : null,
          };
        }),
      );
      await tx.insert(schema.orderEvents).values({ orderId: order.id, status: "new" });
      if (couponCode) {
        // conditional increment so concurrent orders can't exceed maxUses
        const res = await tx
          .update(schema.coupons)
          .set({ usedCount: sql`${schema.coupons.usedCount} + 1` })
          .where(
            and(
              eq(schema.coupons.code, couponCode),
              sql`(${schema.coupons.maxUses} is null or ${schema.coupons.usedCount} < ${schema.coupons.maxUses})`,
            ),
          );
        if (res.rowsAffected !== 1) throw new Error("COUPON");
      }
      return num;
    });
    return { ok: true, number, token: signOrderToken(number) };
  } catch (e) {
    if (e instanceof Error && e.message === "STOCK")
      return { ok: false, error: "Un article vient d'être vendu. Merci de vérifier votre panier." };
    if (e instanceof Error && e.message === "COUPON")
      return { ok: false, error: "Code promo épuisé", field: "couponCode" };
    console.error(e);
    return { ok: false, error: "Une erreur est survenue. Réessayez ou contactez-nous sur WhatsApp." };
  }
}

export async function sendContactMessage(_: unknown, formData: FormData) {
  await ensureDbReady();
  const schemaMsg = z.object({
    name: z.string().trim().min(2).max(120),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().max(200).optional(),
    message: z.string().trim().min(5).max(3000),
    website: z.string().optional(),
  });
  const parsed = schemaMsg.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: "Veuillez remplir votre nom et votre message." };
  if (parsed.data.website) return { ok: true };
  await db.insert(schema.messages).values({
    name: parsed.data.name,
    phone: parsed.data.phone || null,
    email: parsed.data.email || null,
    message: parsed.data.message,
  });
  return { ok: true };
}
