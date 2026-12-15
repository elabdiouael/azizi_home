"use client";

import { useActionState, useState, useTransition } from "react";
import { Check, Loader2, Trash2 } from "lucide-react";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { STATUS_META } from "@/lib/order-status";
import { deleteOrder, saveOrderDetails, updateOrderStatus, type ActionState } from "@/app/actions/admin";
import { abtnDanger, abtnPrimary } from "./ui";

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "confirmed",
  confirmed: "preparing",
  preparing: "shipped",
  shipped: "delivered",
};

export function OrderStatusControl({ orderId, status }: { orderId: number; status: OrderStatus }) {
  const [value, setValue] = useState<OrderStatus>(status);
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);
  const next = NEXT[status];

  const submit = (s: OrderStatus) =>
    start(async () => {
      await updateOrderStatus(orderId, s, note);
      setNote("");
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    });

  return (
    <div className="space-y-3">
      {next && (
        <button onClick={() => submit(next)} disabled={pending} className={`${abtnPrimary} w-full py-2.5`}>
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          Marquer « {STATUS_META[next].label} »
        </button>
      )}
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <select value={value} onChange={(e) => setValue(e.target.value as OrderStatus)} className="admin-input">
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_META[s].label}</option>
          ))}
        </select>
        <button onClick={() => submit(value)} disabled={pending || value === status} className="rounded-lg border border-stone-200 bg-white px-3 text-sm font-semibold hover:bg-stone-50 disabled:opacity-40">
          Appliquer
        </button>
      </div>
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note pour l'historique (optionnel)" className="admin-input" />
      {done && <p className="text-xs font-medium text-emerald-600">Statut mis à jour ✓</p>}
      <p className="text-xs text-stone">Le stock est automatiquement remis en vente si la commande est annulée ou retournée.</p>
    </div>
  );
}

type Editable = {
  id: number;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  adminNote: string | null;
  shippingFee: number;
};

export function OrderDetailsForm({ order }: { order: Editable }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveOrderDetails, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={order.id} />
      <label>
        <span className="admin-label">Nom</span>
        <input name="customerName" defaultValue={order.customerName} className="admin-input" />
      </label>
      <label>
        <span className="admin-label">Téléphone</span>
        <input name="phone" defaultValue={order.phone} className="admin-input" />
      </label>
      <label>
        <span className="admin-label">Ville</span>
        <input name="city" defaultValue={order.city} className="admin-input" />
      </label>
      <label>
        <span className="admin-label">Frais de livraison (DH)</span>
        <input name="shippingFee" type="number" min={0} defaultValue={order.shippingFee} className="admin-input" />
      </label>
      <label className="sm:col-span-2">
        <span className="admin-label">Adresse</span>
        <input name="address" defaultValue={order.address} className="admin-input" />
      </label>
      <label className="sm:col-span-2">
        <span className="admin-label">Note interne (visible uniquement par l&apos;équipe)</span>
        <textarea name="adminNote" defaultValue={order.adminNote ?? ""} rows={3} className="admin-input" />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button disabled={pending} className={abtnPrimary}>
          {pending && <Loader2 className="size-4 animate-spin" />} Enregistrer
        </button>
        {state?.message && <span className="text-sm text-emerald-600">{state.message}</span>}
        {state?.error && <span className="text-sm text-rose-600">{state.error}</span>}
      </div>
    </form>
  );
}

export function DeleteOrderButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm("Supprimer définitivement cette commande ?")) start(() => deleteOrder(id));
      }}
      className={abtnDanger}
    >
      <Trash2 className="size-4" /> Supprimer
    </button>
  );
}
