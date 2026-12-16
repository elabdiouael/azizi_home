import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { ensureDbReady } from "@/db/bootstrap";

export type CouponResult =
  | { ok: true; code: string; discount: number; label: string }
  | { ok: false; error: string };

export async function evaluateCoupon(rawCode: string, subtotal: number): Promise<CouponResult> {
  await ensureDbReady();
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "Code vide" };
  const c = await db.query.coupons.findFirst({ where: eq(sql`upper(${schema.coupons.code})`, code) });
  if (!c || !c.active) return { ok: false, error: "Code promo invalide" };
  if (c.expiresAt && c.expiresAt.getTime() < Date.now()) return { ok: false, error: "Code promo expiré" };
  if (c.maxUses != null && c.usedCount >= c.maxUses) return { ok: false, error: "Code promo épuisé" };
  if (subtotal < c.minOrder) return { ok: false, error: `Minimum de commande : ${c.minOrder} DH` };
  const discount =
    c.type === "percent" ? Math.round((subtotal * Math.min(c.value, 100)) / 100) : Math.min(c.value, subtotal);
  return { ok: true, code: c.code, discount, label: c.type === "percent" ? `-${c.value}%` : `-${c.value} DH` };
}
