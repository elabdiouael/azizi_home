"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db, schema } from "@/db";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { DEFAULT_SETTINGS, saveSettings as persistSettings, type StoreSettings } from "@/lib/settings";
import { RELEASED_STATUSES } from "@/lib/order-status";
import { sanitizeMediaUrl } from "@/lib/three/photo-depth-engine";

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;

const refreshAll = () => revalidatePath("/", "layout");

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const intOrNull = (v: string) => (v === "" ? null : Math.round(Number(v)));

async function uniqueSlug(table: "products" | "categories", base: string, excludeId?: number) {
  const t = table === "products" ? schema.products : schema.categories;
  let slug = base || "item";
  for (let i = 2; i < 200; i++) {
    const existing = await db
      .select({ id: t.id })
      .from(t)
      .where(excludeId ? and(eq(t.slug, slug), ne(t.id, excludeId)) : eq(t.slug, slug))
      .limit(1);
    if (!existing.length) return slug;
    slug = `${base}-${i}`;
  }
  return `${base}-${Date.now()}`;
}

/* ------------------------------ PRODUCTS ------------------------------ */

const ProductSchema = z.object({
  name: z.string().min(2, "Le nom est obligatoire"),
  price: z.number().int().min(0, "Prix invalide"),
  stock: z.number().int().min(0, "Stock invalide"),
});

export async function saveProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const name = str(fd, "name");
  const price = Math.round(Number(str(fd, "price")));
  const stock = Math.round(Number(str(fd, "stock") || 0));
  const check = ProductSchema.safeParse({ name, price, stock });
  if (!check.success) return { error: check.error.issues[0].message };

  let images: string[] = [];
  let colors: string[] = [];
  let spinFrames: string[] = [];
  try {
    images = JSON.parse(str(fd, "images") || "[]");
    colors = JSON.parse(str(fd, "colors") || "[]");
    spinFrames = JSON.parse(str(fd, "spinFrames") || "[]");
  } catch {}
  const compare = intOrNull(str(fd, "compareAtPrice"));
  const safeImages = (Array.isArray(images) ? images : [])
    .map((x) => sanitizeMediaUrl(typeof x === "string" ? x : null))
    .filter((x): x is string => Boolean(x))
    .slice(0, 12);
  const safeSpinFrames = (Array.isArray(spinFrames) ? spinFrames : [])
    .map((x) => sanitizeMediaUrl(typeof x === "string" ? x : null))
    .filter((x): x is string => Boolean(x))
    .slice(0, 36);
  const values = {
    name,
    nameAr: str(fd, "nameAr") || null,
    description: str(fd, "description") || null,
    descriptionAr: str(fd, "descriptionAr") || null,
    price,
    compareAtPrice: compare && compare > price ? compare : null,
    stock,
    sku: str(fd, "sku") || null,
    categoryId: Number(str(fd, "categoryId")) || null,
    images: safeImages,
    videoUrl: sanitizeMediaUrl(str(fd, "videoUrl")),
    model3d: str(fd, "model3d") || null,
    model3dUrl: sanitizeMediaUrl(str(fd, "model3dUrl")),
    spinFrames: safeSpinFrames,
    colors: (Array.isArray(colors) ? colors : []).filter((x) => typeof x === "string" && x).slice(0, 20),
    dimensions: str(fd, "dimensions") || null,
    material: str(fd, "material") || null,
    featured: fd.get("featured") === "on",
    active: fd.get("active") === "on",
    updatedAt: new Date(),
  };
  const slug = await uniqueSlug("products", slugify(str(fd, "slug") || name), id);

  if (id) {
    await db.update(schema.products).set({ ...values, slug }).where(eq(schema.products.id, id));
  } else {
    await db.insert(schema.products).values({ ...values, slug });
  }
  refreshAll();
  redirect("/admin/produits?saved=1");
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  await db.delete(schema.products).where(eq(schema.products.id, id));
  refreshAll();
}

export async function toggleProduct(id: number, field: "active" | "featured") {
  await requireAdmin();
  const col = schema.products[field];
  await db
    .update(schema.products)
    .set({ [field]: sql`not ${col}` })
    .where(eq(schema.products.id, id));
  refreshAll();
}

export async function updateStock(id: number, stock: number) {
  await requireAdmin();
  await db
    .update(schema.products)
    .set({ stock: Math.max(0, Math.round(stock)), updatedAt: new Date() })
    .where(eq(schema.products.id, id));
  refreshAll();
}

export async function duplicateProduct(id: number) {
  await requireAdmin();
  const p = await db.query.products.findFirst({ where: eq(schema.products.id, id) });
  if (!p) return;
  const { id: _omit, createdAt: _c, ...rest } = p;
  void _omit;
  void _c;
  const slug = await uniqueSlug("products", `${p.slug}-copie`);
  const [row] = await db
    .insert(schema.products)
    .values({ ...rest, name: `${p.name} (copie)`, slug, active: false, updatedAt: new Date() })
    .returning({ id: schema.products.id });
  refreshAll();
  redirect(`/admin/produits/${row.id}`);
}

/* ----------------------------- CATEGORIES ----------------------------- */

export async function saveCategory(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Le nom est obligatoire" };
  const slug = await uniqueSlug("categories", slugify(str(fd, "slug") || name), id);
  const values = {
    name,
    nameAr: str(fd, "nameAr") || null,
    description: str(fd, "description") || null,
    descriptionAr: str(fd, "descriptionAr") || null,
    image: str(fd, "image") || null,
    sortOrder: Number(str(fd, "sortOrder")) || 0,
    slug,
  };
  if (id) await db.update(schema.categories).set(values).where(eq(schema.categories.id, id));
  else await db.insert(schema.categories).values(values);
  refreshAll();
  return { ok: true, message: id ? "Catégorie mise à jour" : "Catégorie créée" };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  await db.delete(schema.categories).where(eq(schema.categories.id, id));
  refreshAll();
}

/* ------------------------------- ORDERS ------------------------------- */

export async function updateOrderStatus(orderId: number, status: OrderStatus, note?: string) {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status)) return { error: "Statut invalide" };
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, orderId) });
  if (!order || order.status === status) return { ok: true };

  const wasReleased = RELEASED_STATUSES.includes(order.status);
  const willRelease = RELEASED_STATUSES.includes(status);
  await db.transaction(async (tx) => {
    if (wasReleased !== willRelease) {
      // restock on cancel/return, take stock back if re-activated
      const items = await tx.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, orderId));
      for (const it of items) {
        if (!it.productId) continue;
        const delta = willRelease ? it.quantity : -it.quantity;
        await tx
          .update(schema.products)
          .set({ stock: sql`max(0, ${schema.products.stock} + ${delta})` })
          .where(eq(schema.products.id, it.productId));
      }
    }
    await tx.update(schema.orders).set({ status, updatedAt: new Date() }).where(eq(schema.orders.id, orderId));
    await tx.insert(schema.orderEvents).values({ orderId, status, note: note || null });
  });
  refreshAll();
  return { ok: true };
}

export async function saveOrderDetails(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const shippingFee = Math.max(0, Math.round(Number(str(fd, "shippingFee")) || 0));
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, id) });
  if (!order) return { error: "Commande introuvable" };
  await db
    .update(schema.orders)
    .set({
      customerName: str(fd, "customerName") || order.customerName,
      phone: str(fd, "phone") || order.phone,
      city: str(fd, "city") || order.city,
      address: str(fd, "address") || order.address,
      adminNote: str(fd, "adminNote") || null,
      shippingFee,
      total: Math.max(0, order.subtotal - order.discount + shippingFee),
      updatedAt: new Date(),
    })
    .where(eq(schema.orders.id, id));
  refreshAll();
  return { ok: true, message: "Commande enregistrée" };
}

export async function deleteOrder(id: number) {
  await requireAdmin();
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, id) });
  if (order && !RELEASED_STATUSES.includes(order.status) && order.status !== "delivered") {
    // give stock back for orders that never shipped
    const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, id));
    for (const it of items) {
      if (it.productId)
        await db
          .update(schema.products)
          .set({ stock: sql`${schema.products.stock} + ${it.quantity}` })
          .where(eq(schema.products.id, it.productId));
    }
  }
  await db.delete(schema.orders).where(eq(schema.orders.id, id));
  refreshAll();
  redirect("/admin/commandes");
}

/* ------------------------------- COUPONS ------------------------------ */

export async function saveCoupon(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(fd.get("id")) || undefined;
  const code = str(fd, "code").toUpperCase().replace(/\s/g, "");
  const type = str(fd, "type") === "fixed" ? "fixed" : "percent";
  const value = Math.round(Number(str(fd, "value")));
  if (code.length < 3) return { error: "Code trop court (3 caractères min.)" };
  if (!value || value < 1 || (type === "percent" && value > 100)) return { error: "Valeur invalide" };
  const expires = str(fd, "expiresAt");
  const values = {
    code,
    type: type as "percent" | "fixed",
    value,
    minOrder: Math.max(0, Math.round(Number(str(fd, "minOrder")) || 0)),
    maxUses: intOrNull(str(fd, "maxUses")),
    expiresAt: expires ? new Date(`${expires}T23:59:59`) : null,
    active: fd.get("active") === "on",
  };
  try {
    if (id) await db.update(schema.coupons).set(values).where(eq(schema.coupons.id, id));
    else await db.insert(schema.coupons).values(values);
  } catch {
    return { error: "Ce code existe déjà" };
  }
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Code promo enregistré" };
}

export async function deleteCoupon(id: number) {
  await requireAdmin();
  await db.delete(schema.coupons).where(eq(schema.coupons.id, id));
  revalidatePath("/admin/coupons");
}

export async function toggleCoupon(id: number) {
  await requireAdmin();
  await db
    .update(schema.coupons)
    .set({ active: sql`not ${schema.coupons.active}` })
    .where(eq(schema.coupons.id, id));
  revalidatePath("/admin/coupons");
}

/* ------------------------------ MESSAGES ------------------------------ */

export async function markMessage(id: number, read: boolean) {
  await requireAdmin();
  await db.update(schema.messages).set({ read }).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  await db.delete(schema.messages).where(eq(schema.messages.id, id));
  revalidatePath("/admin", "layout");
}

/* ------------------------------ SETTINGS ------------------------------ */

export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const patch: Partial<StoreSettings> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof StoreSettings)[]) {
    if (!fd.has(key)) continue;
    const raw = String(fd.get(key) ?? "").trim();
    if (typeof DEFAULT_SETTINGS[key] === "number") {
      (patch as Record<string, number>)[key] = Math.max(0, Math.round(Number(raw) || 0));
    } else {
      (patch as Record<string, string>)[key] = raw;
    }
  }
  if (patch.whatsapp) patch.whatsapp = patch.whatsapp.replace(/[^\d]/g, "");
  await persistSettings(patch);
  refreshAll();
  return { ok: true, message: "Paramètres enregistrés" };
}

/* ------------------------------- ACCOUNT ------------------------------ */

export async function changePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 8) return { error: "Le nouveau mot de passe doit contenir au moins 8 caractères." };
  const admin = await db.query.admins.findFirst({ where: eq(schema.admins.id, me.id) });
  if (!admin || !(await bcrypt.compare(current, admin.passwordHash)))
    return { error: "Mot de passe actuel incorrect." };
  await db
    .update(schema.admins)
    .set({ passwordHash: await bcrypt.hash(next, 10) })
    .where(eq(schema.admins.id, me.id));
  return { ok: true, message: "Mot de passe modifié" };
}

export async function updateProfile(_: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Nom ou e-mail invalide." };
  try {
    await db.update(schema.admins).set({ name, email }).where(eq(schema.admins.id, me.id));
  } catch {
    return { error: "Cet e-mail est déjà utilisé." };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Profil mis à jour" };
}

export async function addAdmin(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Nom ou e-mail invalide." };
  if (password.length < 8) return { error: "Mot de passe : 8 caractères minimum." };
  try {
    await db.insert(schema.admins).values({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  } catch {
    return { error: "Cet e-mail est déjà utilisé." };
  }
  revalidatePath("/admin/parametres");
  return { ok: true, message: "Administrateur ajouté" };
}

export async function removeAdmin(id: number) {
  const me = await requireAdmin();
  if (me.id === id) return;
  await db.delete(schema.admins).where(eq(schema.admins.id, id));
  revalidatePath("/admin/parametres");
}
