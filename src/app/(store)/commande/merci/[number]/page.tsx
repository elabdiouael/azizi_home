import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { CheckCircle2 } from "lucide-react";
import { db, schema } from "@/db";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { verifyOrderToken } from "@/lib/order-token";
import { t } from "@/lib/i18n";
import { OrderSummaryCard, StatusTimeline } from "@/components/store/order-view";
import { WhatsAppIcon } from "@/components/icons";

export const metadata = { title: "Merci", robots: { index: false } };

export default async function ThankYouPage({ params, searchParams }: PageProps<"/commande/merci/[number]">) {
  const { number } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" ? sp.t : undefined;
  if (!verifyOrderToken(number, token)) notFound();

  const order = await db.query.orders.findFirst({ where: eq(schema.orders.number, number) });
  if (!order) notFound();
  const items = await db.select().from(schema.orderItems).where(eq(schema.orderItems.orderId, order.id));
  const [{ lang, dict }, settings] = await Promise.all([getDict(), getSettings()]);

  return (
    <div className="container-x max-w-3xl pb-10 pt-12 md:pt-16">
      <div className="text-center animate-fade-up">
        <div className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="size-10" />
        </div>
        <h1 className="mt-6 font-display text-5xl font-medium">{dict.thankYou}</h1>
        <p className="mx-auto mt-4 max-w-lg text-ink-soft">{t(dict, "orderReceived", { n: order.number })}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {settings.whatsapp && (
            <a
              href={whatsappLink(settings.whatsapp, t(dict, "orderWhatsappMsg", { n: order.number }))}
              target="_blank"
              rel="noreferrer"
              className="btn bg-[#25D366] text-white hover:bg-[#1ebe5b]"
            >
              <WhatsAppIcon className="size-5" /> {dict.confirmWhatsapp}
            </a>
          )}
          <Link href="/boutique" className="btn btn-outline">{dict.continueShopping}</Link>
        </div>
      </div>
      <div className="mt-12 space-y-6">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 md:p-8">
          <StatusTimeline status={order.status} dict={dict} />
        </div>
        <OrderSummaryCard order={order} items={items} dict={dict} lang={lang} />
      </div>
    </div>
  );
}
