"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import type { Coupon } from "@/db/schema";
import { deleteCoupon, saveCoupon, toggleCoupon, type ActionState } from "@/app/actions/admin";
import { formatDate } from "@/lib/format";
import { abtnPrimary } from "./ui";
import { ActiveToggleBase } from "./toggle";

export function CouponForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCoupon, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-3">
      <h2 className="font-semibold">Nouveau code promo</h2>
      <label className="block">
        <span className="admin-label">Code *</span>
        <input name="code" required placeholder="EX : RAMADAN15" className="admin-input uppercase" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="admin-label">Type</span>
          <select name="type" className="admin-input">
            <option value="percent">Pourcentage (%)</option>
            <option value="fixed">Montant fixe (DH)</option>
          </select>
        </label>
        <label>
          <span className="admin-label">Valeur *</span>
          <input name="value" type="number" min={1} required className="admin-input" />
        </label>
        <label>
          <span className="admin-label">Commande min. (DH)</span>
          <input name="minOrder" type="number" min={0} defaultValue={0} className="admin-input" />
        </label>
        <label>
          <span className="admin-label">Utilisations max.</span>
          <input name="maxUses" type="number" min={1} placeholder="Illimité" className="admin-input" />
        </label>
        <label className="col-span-2">
          <span className="admin-label">Date d&apos;expiration</span>
          <input name="expiresAt" type="date" className="admin-input" />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked className="size-4 accent-clay" /> Actif
      </label>
      {state?.error && <p className="text-sm text-rose-600">{state.error}</p>}
      {state?.message && <p className="text-sm text-emerald-600">{state.message}</p>}
      <button disabled={pending} className={`${abtnPrimary} w-full`}>
        {pending && <Loader2 className="size-4 animate-spin" />} Créer le code
      </button>
    </form>
  );
}

export function CouponRow({ c, expired }: { c: Coupon; expired: boolean }) {
  const [pending, start] = useTransition();
  return (
    <tr className={`hover:bg-stone-50 ${pending ? "opacity-50" : ""}`}>
      <td className="px-5 py-3 font-mono font-semibold">{c.code}</td>
      <td className="px-3 py-3">{c.type === "percent" ? `-${c.value}%` : `-${c.value} DH`}</td>
      <td className="px-3 py-3 text-stone">{c.minOrder ? `${c.minOrder} DH` : "—"}</td>
      <td className="px-3 py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
      <td className={`px-3 py-3 ${expired ? "text-rose-600" : "text-stone"}`}>{c.expiresAt ? formatDate(c.expiresAt) : "—"}</td>
      <td className="px-3 py-3"><ActiveToggleBase active={c.active} onToggle={() => start(() => toggleCoupon(c.id))} /></td>
      <td className="px-5 py-3 text-right">
        <button onClick={() => confirm("Supprimer ce code ?") && start(() => deleteCoupon(c.id))} className="grid size-8 place-items-center rounded-md text-stone hover:bg-rose-50 hover:text-rose-600" aria-label="Supprimer">
          <Trash2 className="size-4" />
        </button>
      </td>
    </tr>
  );
}
