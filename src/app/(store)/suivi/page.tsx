import { and, eq } from "drizzle-orm";
import { PackageSearch } from "lucide-react";
import { db, schema } from "@/db";
import { getDict } from "@/lib/lang";
import { normalizePhone } from "@/lib/format";
import { OrderSummaryCard, StatusTimeline } from "@/components/store/order-view";

export const metadata = { title: "Suivi de commande" };

export default async function TrackPage({ searchParams }: PageProps<"/suivi">) {
  const sp = await searchParams;
  const number = (typeof sp.n === "string" ? sp.n : "").trim().toUpperCase().replace(/\s/g, "");
  const phoneRaw = typeof sp.p === "string" ? sp.p : "";
  const { lang, dict } = await getDict();

  let result: { order: typeof schema.orders.$inferSelect; items: (typeof schema.orderItems.$inferSelect)[] } | null = null;
  let searched = false;
  if (number && phoneRaw) {
    searched = true;
    const phone = normalizePhone(phoneRaw);
    if (phone) {
      const order = await db.query.orders.findFirst({
        where: and(eq(schema.orders.number, number), eq(schema.orders.phone, phone)),
      });
      if (order) {
        const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));
        result = { order, items };
      }
    }
  }

  return (
    <div className="container-x max-w-3xl pb-10 pt-12 md:pt-16">
      <div className="text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-linen text-clay">
          <PackageSearch className="size-7" />
        </div>
        <h1 className="mt-5 font-display text-5xl font-medium">{dict.trackTitle}</h1>
        <p className="mt-3 text-ink-soft">{dict.trackSub}</p>
      </div>
      <form className="mx-auto mt-8 grid max-w-xl gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input name="n" defaultValue={number} required placeholder="AZ10027" dir="ltr" className="field uppercase" aria-label={dict.orderNumber} />
        <input name="p" defaultValue={phoneRaw} required type="tel" placeholder="06 XX XX XX XX" dir="ltr" className="field" aria-label={dict.phone} />
        <button className="btn btn-primary">{dict.trackBtn}</button>
      </form>

      {searched && !result && (
        <p className="mx-auto mt-8 max-w-xl rounded-xl bg-rose-50 p-4 text-center text-sm text-rose-700">{dict.orderNotFound}</p>
      )}
      {result && (
        <div className="mt-12 space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 md:p-8">
            <StatusTimeline status={result.order.status} dict={dict} />
          </div>
          <OrderSummaryCard order={result.order} items={result.items} dict={dict} lang={lang} />
        </div>
      )}
    </div>
  );
}
