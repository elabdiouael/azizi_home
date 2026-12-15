import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft, MapPin, Phone, Printer, User, StickyNote, BadgePercent } from "lucide-react";
import { db, schema } from "@/db";
import { formatDate, formatPrice } from "@/lib/format";
import { PageHeader, StatusBadge, abtnGhost } from "@/components/admin/ui";
import { DeleteOrderButton, OrderDetailsForm, OrderStatusControl } from "@/components/admin/order-controls";
import { SmartImage } from "@/components/smart-image";
import { WhatsAppIcon } from "@/components/icons";
import { STATUS_META } from "@/lib/order-status";
import { getSettings } from "@/lib/settings";

export default async function OrderDetailPage({ params }: PageProps<"/admin/commandes/[id]">) {
  const { id } = await params;
  const order = await db.query.orders.findFirst({ where: eq(schema.orders.id, Number(id)) });
  if (!order) notFound();
  const [items, events, settings, history] = await Promise.all([
    db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id)),
    db.select().from(schema.orderEvents).where(eq(schema.orderEvents.orderId, order.id)).orderBy(asc(schema.orderEvents.createdAt)),
    getSettings(),
    db.select({ id: schema.orders.id }).from(schema.orders).where(eq(schema.orders.phone, order.phone)),
  ]);

  const intl = order.phone.startsWith("0") ? `212${order.phone.slice(1)}` : order.phone;
  const waMsg = `Bonjour ${order.customerName.split(" ")[0]}, ici ${settings.storeName}. Nous vous contactons au sujet de votre commande ${order.number} (${formatPrice(order.total)}). Pouvez-vous confirmer votre adresse de livraison : ${order.address}, ${order.city} ? Merci !`;

  return (
    <>
      <Link href="/admin/commandes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone hover:text-ink">
        <ArrowLeft className="size-4" /> Commandes
      </Link>
      <PageHeader
        title={`Commande ${order.number}`}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {formatDate(order.createdAt, true)} · <StatusBadge status={order.status} />
          </span>
        }
        actions={
          <>
            <a href={`https://wa.me/${intl}?text=${encodeURIComponent(waMsg)}`} target="_blank" rel="noreferrer" className={`${abtnGhost} text-[#1a9e4b]`}>
              <WhatsAppIcon className="size-4" /> WhatsApp
            </a>
            <a href={`tel:${order.phone}`} className={abtnGhost}>
              <Phone className="size-4" /> Appeler
            </a>
            <Link href={`/admin/facture/${order.id}`} target="_blank" className={abtnGhost}>
              <Printer className="size-4" /> Bon de livraison
            </Link>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <div className="admin-card overflow-hidden">
            <h2 className="p-5 pb-2 font-semibold">Articles</h2>
            <ul className="divide-y divide-stone-100">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 px-5 py-3">
                  <SmartImage src={i.image} alt={i.name} label={i.name} className="size-14 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    {i.productId ? (
                      <Link href={`/admin/produits/${i.productId}`} className="font-medium hover:text-clay">{i.name}</Link>
                    ) : (
                      <p className="font-medium">{i.name}</p>
                    )}
                    <p className="text-xs text-stone">
                      {i.color ? `${i.color} · ` : ""}
                      {formatPrice(i.price)} × {i.quantity}
                    </p>
                  </div>
                  <span className="font-semibold">{formatPrice(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-stone-100 bg-stone-50/60 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-stone">Sous-total</dt><dd>{formatPrice(order.subtotal)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt className="flex items-center gap-1.5"><BadgePercent className="size-3.5" /> Réduction {order.couponCode && `(${order.couponCode})`}</dt>
                  <dd>-{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between"><dt className="text-stone">Livraison</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Offerte"}</dd></div>
              <div className="flex justify-between pt-1.5 text-base font-bold"><dt>Total à encaisser</dt><dd>{formatPrice(order.total)}</dd></div>
            </dl>
          </div>

          <div className="admin-card p-5">
            <h2 className="mb-4 font-semibold">Modifier les informations</h2>
            <OrderDetailsForm
              order={{
                id: order.id,
                customerName: order.customerName,
                phone: order.phone,
                city: order.city,
                address: order.address,
                adminNote: order.adminNote,
                shippingFee: order.shippingFee,
              }}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="admin-card p-5">
            <h2 className="mb-4 font-semibold">Statut</h2>
            <OrderStatusControl orderId={order.id} status={order.status} />
          </div>

          <div className="admin-card space-y-3 p-5 text-sm">
            <h2 className="font-semibold">Client</h2>
            <p className="flex gap-2.5"><User className="size-4 shrink-0 text-stone" /> {order.customerName}
              {history.length > 1 && <span className="rounded-full bg-cream px-2 text-xs font-semibold text-clay">{history.length} commandes</span>}
            </p>
            <p className="flex gap-2.5"><Phone className="size-4 shrink-0 text-stone" /> {order.phone}</p>
            <p className="flex gap-2.5"><MapPin className="size-4 shrink-0 text-stone" /> {order.address}, {order.city}</p>
            {order.email && <p className="pl-6.5 text-stone">{order.email}</p>}
            {order.note && (
              <p className="flex gap-2.5 rounded-lg bg-amber-50 p-3 text-amber-900"><StickyNote className="size-4 shrink-0" /> {order.note}</p>
            )}
            <p className="text-xs text-stone">Paiement : à la livraison</p>
          </div>

          <div className="admin-card p-5">
            <h2 className="mb-4 font-semibold">Historique</h2>
            <ol className="relative space-y-4 border-l border-stone-200 pl-5">
              {events.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[25px] top-1 size-2.5 rounded-full bg-clay ring-4 ring-white" />
                  <p className="text-sm font-medium">{STATUS_META[e.status].label}</p>
                  <p className="text-xs text-stone">{formatDate(e.createdAt, true)}</p>
                  {e.note && <p className="mt-1 text-sm text-ink-soft">{e.note}</p>}
                </li>
              ))}
            </ol>
          </div>

          <DeleteOrderButton id={order.id} />
        </div>
      </div>
    </>
  );
}
