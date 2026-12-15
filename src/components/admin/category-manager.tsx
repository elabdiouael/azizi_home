"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/db/schema";
import { deleteCategory, saveCategory, type ActionState } from "@/app/actions/admin";
import { ImageField } from "./image-uploader";
import { SmartImage } from "@/components/smart-image";
import { abtnGhost, abtnPrimary } from "./ui";

type Row = Category & { count: number };

function CategoryForm({ cat, onDone }: { cat: Row | null; onDone: () => void }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCategory, null);
  useEffect(() => {
    if (state?.ok) onDone();
  }, [state, onDone]);
  return (
    <form action={action} className="space-y-3">
      {cat && <input type="hidden" name="id" value={cat.id} />}
      <h2 className="font-semibold">{cat ? `Modifier « ${cat.name} »` : "Nouvelle catégorie"}</h2>
      <label className="block">
        <span className="admin-label">Nom *</span>
        <input name="name" required defaultValue={cat?.name} className="admin-input" />
      </label>
      <label className="block" dir="rtl">
        <span className="admin-label">الاسم بالعربية</span>
        <input name="nameAr" defaultValue={cat?.nameAr ?? ""} className="admin-input" />
      </label>
      <label className="block">
        <span className="admin-label">Description</span>
        <textarea name="description" rows={2} defaultValue={cat?.description ?? ""} className="admin-input" />
      </label>
      <label className="block" dir="rtl">
        <span className="admin-label">الوصف بالعربية</span>
        <textarea name="descriptionAr" rows={2} defaultValue={cat?.descriptionAr ?? ""} className="admin-input" />
      </label>
      <ImageField name="image" initial={cat?.image ?? ""} label="Image" aspect="aspect-[4/3]" />
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="admin-label">Ordre d&apos;affichage</span>
          <input name="sortOrder" type="number" defaultValue={cat?.sortOrder ?? 0} className="admin-input" />
        </label>
        <label>
          <span className="admin-label">Lien (slug)</span>
          <input name="slug" defaultValue={cat?.slug ?? ""} placeholder="auto" className="admin-input" />
        </label>
      </div>
      {state?.error && <p className="text-sm text-rose-600">{state.error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className={`${abtnPrimary} flex-1`}>
          {pending && <Loader2 className="size-4 animate-spin" />} Enregistrer
        </button>
        <button type="button" onClick={onDone} className={abtnGhost}>Annuler</button>
      </div>
    </form>
  );
}

export function CategoryManager({ rows }: { rows: Row[] }) {
  const [editing, setEditing] = useState<Row | null | "new">(null);
  const [pending, start] = useTransition();
  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <div className="admin-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-stone-100 p-4">
          <p className="text-sm text-stone">{rows.length} catégorie(s)</p>
          <button onClick={() => setEditing("new")} className={abtnPrimary}><Plus className="size-4" /> Ajouter</button>
        </div>
        <ul className={`divide-y divide-stone-100 ${pending ? "opacity-60" : ""}`}>
          {rows.map((c) => (
            <li key={c.id} className="flex items-center gap-4 px-4 py-3">
              <SmartImage src={c.image} alt={c.name} label={c.name} className="size-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name} {c.nameAr && <span className="text-sm text-stone">· {c.nameAr}</span>}</p>
                <p className="text-xs text-stone">/{c.slug} · {c.count} produit(s) · ordre {c.sortOrder}</p>
              </div>
              <button onClick={() => setEditing(c)} className="grid size-8 place-items-center rounded-md text-stone hover:bg-stone-100 hover:text-ink" aria-label="Modifier"><Pencil className="size-4" /></button>
              <button
                onClick={() => confirm(`Supprimer « ${c.name} » ? Les produits resteront, sans catégorie.`) && start(() => deleteCategory(c.id))}
                className="grid size-8 place-items-center rounded-md text-stone hover:bg-rose-50 hover:text-rose-600"
                aria-label="Supprimer"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="admin-card h-fit p-5 xl:sticky xl:top-6">
        {editing ? (
          <CategoryForm key={editing === "new" ? "new" : editing.id} cat={editing === "new" ? null : editing} onDone={() => setEditing(null)} />
        ) : (
          <div className="py-10 text-center text-sm text-stone">
            Sélectionnez une catégorie à modifier
            <br />
            ou <button onClick={() => setEditing("new")} className="font-semibold text-clay">créez-en une nouvelle</button>.
          </div>
        )}
      </div>
    </div>
  );
}
