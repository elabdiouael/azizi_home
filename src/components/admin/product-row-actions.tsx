"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Copy, Eye, Pencil, Star, Trash2 } from "lucide-react";
import { deleteProduct, duplicateProduct, toggleProduct, updateStock } from "@/app/actions/admin";

export function ActiveToggle({ id, active }: { id: number; active: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      onClick={() => start(() => toggleProduct(id, "active"))}
      disabled={pending}
      role="switch"
      aria-checked={active}
      title={active ? "En ligne" : "Masqué"}
      className={`relative h-5 w-9 rounded-full transition ${active ? "bg-emerald-500" : "bg-stone-300"} ${pending ? "opacity-50" : ""}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${active ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

export function FeaturedToggle({ id, featured }: { id: number; featured: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button onClick={() => start(() => toggleProduct(id, "featured"))} disabled={pending} title="Coup de cœur (accueil)" aria-pressed={featured}>
      <Star className={`size-4 ${featured ? "fill-amber-400 text-amber-400" : "text-stone-300 hover:text-amber-400"}`} />
    </button>
  );
}

export function StockInput({ id, stock }: { id: number; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [pending, start] = useTransition();
  const commit = () => {
    const n = Number(value);
    if (Number.isFinite(n) && n !== stock) start(() => updateStock(id, n));
  };
  return (
    <input
      value={value}
      onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
      inputMode="numeric"
      className={`w-16 rounded-md border px-2 py-1 text-center text-sm outline-none focus:border-clay ${
        Number(value) === 0 ? "border-rose-200 bg-rose-50 text-rose-700" : Number(value) <= 3 ? "border-amber-200 bg-amber-50" : "border-stone-200"
      } ${pending ? "opacity-50" : ""}`}
      aria-label="Stock"
    />
  );
}

export function RowActions({ id, slug }: { id: number; slug: string }) {
  const [pending, start] = useTransition();
  const btn = "grid size-8 place-items-center rounded-md text-stone hover:bg-stone-100 hover:text-ink";
  return (
    <div className={`flex justify-end gap-0.5 ${pending ? "opacity-50" : ""}`}>
      <Link href={`/produit/${slug}`} target="_blank" className={btn} title="Voir"><Eye className="size-4" /></Link>
      <Link href={`/admin/produits/${id}`} className={btn} title="Modifier"><Pencil className="size-4" /></Link>
      <button onClick={() => start(() => duplicateProduct(id))} className={btn} title="Dupliquer"><Copy className="size-4" /></button>
      <button
        onClick={() => confirm("Supprimer ce produit ? Les commandes existantes sont conservées.") && start(() => deleteProduct(id))}
        className={`${btn} hover:text-rose-600`}
        title="Supprimer"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
