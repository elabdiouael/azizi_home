import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { getAdmin } from "@/lib/auth";
import type { OrderStatus } from "@/db/schema";
import { STATUS_META } from "@/lib/order-status";

const esc = (v: unknown) => {
  const s = v == null ? "" : String(v);
  return /[";\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const url = new URL(req.url);
  const type = url.searchParams.get("type");
  let rows: unknown[][] = [];
  let name = "export";

  if (type === "orders") {
    const status = url.searchParams.get("status") as OrderStatus | null;
    const orders = await db
      .select()
      .from(schema.orders)
      .where(status ? eq(schema.orders.status, status) : undefined)
      .orderBy(desc(schema.orders.createdAt));
    rows = [
      ["Numéro", "Date", "Client", "Téléphone", "Ville", "Adresse", "Sous-total", "Réduction", "Livraison", "Total", "Code promo", "Statut", "Note client", "Note interne"],
      ...orders.map((o) => [
        o.number, o.createdAt.toISOString().slice(0, 16).replace("T", " "), o.customerName, o.phone, o.city, o.address,
        o.subtotal, o.discount, o.shippingFee, o.total, o.couponCode, STATUS_META[o.status].label, o.note, o.adminNote,
      ]),
    ];
    name = "commandes";
  } else if (type === "products") {
    const products = await db.select().from(schema.products).orderBy(desc(schema.products.createdAt));
    rows = [
      ["ID", "Nom", "SKU", "Prix", "Prix barré", "Stock", "Actif", "Vedette"],
      ...products.map((p) => [p.id, p.name, p.sku, p.price, p.compareAtPrice, p.stock, p.active ? "oui" : "non", p.featured ? "oui" : "non"]),
    ];
    name = "produits";
  } else {
    return new Response("Bad request", { status: 400 });
  }

  const csv = "﻿" + rows.map((r) => r.map(esc).join(";")).join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
