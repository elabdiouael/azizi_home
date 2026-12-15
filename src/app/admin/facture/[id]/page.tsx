import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { formatDate, formatPrice } from "@/lib/format";
import { PrintButton } from "@/components/admin/print-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Bon de livraison", robots: { index: false } };

export default async function InvoicePage({ params }: PageProps<"/admin/facture/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, Number(id)) });
  if (!order) notFound();
  const [items, s] = await Promise.all([
    db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)),
    getSettings(),
  ]);

  return (
    <div dir="ltr" className="min-h-dvh bg-stone-100 py-8 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end gap-2 no-print">
        <PrintButton />
      </div>
      <div className="mx-auto max-w-3xl bg-white p-10 shadow-sm print:shadow-none">
        <div className="flex items-start justify-between border-b border-stone-200 pb-6">
          <div>
            {s.logoUrl ? (
              <img src={s.logoUrl} alt={s.storeName} className="h-12" />
            ) : (
              <p className="text-3xl font-semibold" style={{ fontFamily: "var(--font-serif)" }}>{s.storeName}</p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-stone">
              {s.address}{s.city ? `, ${s.city}` : ""}<br />{s.phone} · {s.email}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold uppercase tracking-widest text-clay">Bon de livraison</p>
            <p className="mt-1 text-2xl font-bold">{order.number}</p>
            <p className="text-sm text-stone">{formatDate(order.createdAt, true)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 py-6 text-sm">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-stone">Destinataire</p>
            <p className="font-semibold">{order.customerName}</p>
            <p>{order.phone}</p>
            <p>{order.address}</p>
            <p className="font-semibold">{order.city}</p>
          </div>
          <div className="rounded-lg bg-stone-50 p-4 text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-stone">Montant à encaisser</p>
            <p className="mt-1 text-3xl font-bold">{formatPrice(order.total)}</p>
            <p className="text-xs text-stone">Paiement à la livraison</p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-stone-200 text-left text-xs uppercase tracking-wider text-stone">
              <th className="py-2">Article</th>
              <th className="py-2 text-center">Qté</th>
              <th className="py-2 text-right">P.U.</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {items.map((i) => (
              <tr key={i.id}>
                <td className="py-2.5">{i.name}{i.color && <span className="text-stone"> — {i.color}</span>}</td>
                <td className="py-2.5 text-center">{i.quantity}</td>
                <td className="py-2.5 text-right">{formatPrice(i.price)}</td>
                <td className="py-2.5 text-right">{formatPrice(i.price * i.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="ml-auto mt-4 w-64 space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-stone">Sous-total</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-stone">Réduction</dt><dd>-{formatPrice(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-stone">Livraison</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Offerte"}</dd></div>
          <div className="flex justify-between border-t border-stone-200 pt-1 text-base font-bold"><dt>Total</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
        {order.note && <p className="mt-6 rounded-lg bg-stone-50 p-3 text-sm"><b>Note client :</b> {order.note}</p>}
        <div className="mt-16 grid grid-cols-2 gap-10 text-xs text-stone">
          <div className="border-t border-stone-300 pt-2">Signature livreur</div>
          <div className="border-t border-stone-300 pt-2">Signature client</div>
        </div>
        <p className="mt-10 text-center text-xs text-stone">Merci pour votre confiance — {s.storeName}</p>
      </div>
    </div>
  );
}
