import { Check, X } from "lucide-react";
import type { Order, OrderItem, OrderStatus } from "@/db/schema";
import type { Dict, Lang } from "@/lib/i18n";
import { TRACK_STEPS } from "@/lib/order-status";
import { formatDate, formatPrice } from "@/lib/format";
import { SmartImage } from "@/components/smart-image";

export function StatusTimeline({ status, dict }: { status: OrderStatus; dict: Dict }) {
  if (status === "cancelled" || status === "returned") {
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-rose-50 p-4 text-rose-800">
        <X className="size-5" /> {dict[`status_${status}`]}
      </div>
    );
  }
  const idx = TRACK_STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-5 gap-1">
      {TRACK_STEPS.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <span className={`h-0.5 flex-1 ${i === 0 ? "opacity-0" : done ? "bg-clay" : "bg-sand"}`} />
              <span className={`grid size-9 shrink-0 place-items-center rounded-full ${done ? "bg-clay text-white" : "bg-linen text-stone"} ${i === idx ? "ring-4 ring-clay/20" : ""}`}>
                {done ? <Check className="size-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
              </span>
              <span className={`h-0.5 flex-1 ${i === TRACK_STEPS.length - 1 ? "opacity-0" : i < idx ? "bg-clay" : "bg-sand"}`} />
            </div>
            <span className={`mt-2 text-[11px] leading-tight sm:text-xs ${done ? "font-semibold text-ink" : "text-stone"}`}>
              {dict[`status_${s}`]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderSummaryCard({
  order,
  items,
  dict,
  lang,
}: {
  order: Order;
  items: OrderItem[];
  dict: Dict;
  lang: Lang;
}) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 md:p-8">
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <p>
          <span className="text-stone">{dict.orderNumber} : </span>
          <span className="font-bold" dir="ltr">{order.number}</span>
        </p>
        <p className="text-stone">{formatDate(order.createdAt)}</p>
      </div>
      <ul className="mt-5 divide-y divide-ink/5 border-y border-ink/5">
        {items.map((i) => (
          <li key={i.id} className="flex items-center gap-4 py-3">
            <SmartImage src={i.image} alt={i.name} label={i.name} className="size-14 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{i.name}</p>
              <p className="text-xs text-stone">
                {i.color ? `${i.color} · ` : ""}× {i.quantity}
              </p>
            </div>
            <span className="text-sm font-semibold">{formatPrice(i.price * i.quantity, lang)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-stone">{dict.subtotal}</dt><dd>{formatPrice(order.subtotal, lang)}</dd></div>
        {order.discount > 0 && (
          <div className="flex justify-between text-emerald-700"><dt>{dict.discount}</dt><dd>-{formatPrice(order.discount, lang)}</dd></div>
        )}
        <div className="flex justify-between"><dt className="text-stone">{dict.shipping}</dt><dd>{order.shippingFee ? formatPrice(order.shippingFee, lang) : dict.free}</dd></div>
        <div className="flex justify-between border-t border-ink/5 pt-2 text-base font-bold"><dt>{dict.total}</dt><dd>{formatPrice(order.total, lang)}</dd></div>
      </dl>
      <p className="mt-4 rounded-xl bg-linen/60 p-3 text-xs text-ink-soft">{dict.cod} — {order.city}</p>
    </div>
  );
}
