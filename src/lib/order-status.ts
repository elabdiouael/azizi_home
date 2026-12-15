import type { OrderStatus } from "@/db/schema";

export const STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
  new: { label: "Nouvelle", tone: "bg-sky-50 text-sky-700 ring-sky-200" },
  confirmed: { label: "Confirmée", tone: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  preparing: { label: "En préparation", tone: "bg-amber-50 text-amber-800 ring-amber-200" },
  shipped: { label: "Expédiée", tone: "bg-violet-50 text-violet-700 ring-violet-200" },
  delivered: { label: "Livrée", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  cancelled: { label: "Annulée", tone: "bg-rose-50 text-rose-700 ring-rose-200" },
  returned: { label: "Retournée", tone: "bg-stone-100 text-stone-700 ring-stone-300" },
};

/** Orders in these statuses have their stock released. */
export const RELEASED_STATUSES: OrderStatus[] = ["cancelled", "returned"];

export const TRACK_STEPS: OrderStatus[] = ["new", "confirmed", "preparing", "shipped", "delivered"];
