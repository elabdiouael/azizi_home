"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Loader2, X } from "lucide-react";
import type { Category, Product } from "@/db/schema";
import { saveProduct, type ActionState } from "@/app/actions/admin";
import { ImagesField } from "./image-uploader";
import { abtnGhost, abtnPrimary } from "./ui";

function ColorsField({ initial }: { initial: string[] }) {
  const [colors, setColors] = useState(initial);
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (v && !colors.includes(v)) setColors([...colors, v]);
    setDraft("");
  };
  return (
    <div>
      <input type="hidden" name="colors" value={JSON.stringify(colors)} />
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-stone-200 bg-white p-1.5 focus-within:border-clay">
        {colors.map((c) => (
          <span key={c} className="flex items-center gap-1 rounded-md bg-cream px-2 py-1 text-xs font-medium">
            {c}
            <button type="button" onClick={() => setColors(colors.filter((x) => x !== c))} aria-label={`Retirer ${c}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add();
            }
          }}
          onBlur={add}
          placeholder={colors.length ? "" : "Ex : Beige, Gris… (Entrée pour ajouter)"}
          className="min-w-32 flex-1 px-1.5 py-1 text-sm outline-none"
        />
      </div>
    </div>
  );
}

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProduct, null);
  const [tab, setTab] = useState<"fr" | "ar">("fr");

  return (
    <form action={action} className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-4">
        <div className="admin-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Informations</h2>
            <div className="flex rounded-lg bg-stone-100 p-0.5 text-xs font-semibold">
              {(["fr", "ar"] as const).map((l) => (
                <button key={l} type="button" onClick={() => setTab(l)} className={`rounded-md px-3 py-1.5 ${tab === l ? "bg-white shadow-sm" : "text-stone"}`}>
                  {l === "fr" ? "Français" : "العربية"}
                </button>
              ))}
            </div>
          </div>
          <div className={tab === "fr" ? "space-y-4" : "hidden"}>
            <label className="block">
              <span className="admin-label">Nom du produit *</span>
              <input name="name" required defaultValue={product?.name} className="admin-input" placeholder="Ex : Canapé d'angle Oslo" />
            </label>
            <label className="block">
              <span className="admin-label">Description</span>
              <textarea name="description" rows={6} defaultValue={product?.description ?? ""} className="admin-input" placeholder="Décrivez le produit : confort, finitions, conseils d'entretien…" />
            </label>
          </div>
          <div className={tab === "ar" ? "space-y-4" : "hidden"} dir="rtl">
            <label className="block">
              <span className="admin-label">اسم المنتج (اختياري)</span>
              <input name="nameAr" defaultValue={product?.nameAr ?? ""} className="admin-input" />
            </label>
            <label className="block">
              <span className="admin-label">الوصف</span>
              <textarea name="descriptionAr" rows={6} defaultValue={product?.descriptionAr ?? ""} className="admin-input" />
            </label>
            <p className="text-xs text-stone">إذا تركتها فارغة، سيظهر النص الفرنسي.</p>
          </div>
        </div>

        <div className="admin-card p-5">
          <h2 className="mb-4 font-semibold">Photos</h2>
          <ImagesField name="images" initial={product?.images ?? []} />
        </div>

        <div className="admin-card grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="font-semibold sm:col-span-2">Caractéristiques</h2>
          <label>
            <span className="admin-label">Dimensions</span>
            <input name="dimensions" defaultValue={product?.dimensions ?? ""} className="admin-input" placeholder="L 220 × P 95 × H 80 cm" />
          </label>
          <label>
            <span className="admin-label">Matière</span>
            <input name="material" defaultValue={product?.material ?? ""} className="admin-input" placeholder="Bois massif, velours…" />
          </label>
          <div className="sm:col-span-2">
            <span className="admin-label">Couleurs / variantes</span>
            <ColorsField initial={product?.colors ?? []} />
          </div>
          <label>
            <span className="admin-label">Vidéo showroom (URL)</span>
            <input name="videoUrl" defaultValue={product?.videoUrl ?? ""} className="admin-input" placeholder="/media/videos/salon-reel.mp4" />
          </label>
          <label>
            <span className="admin-label">Modèle 3D interactif</span>
            <select name="model3d" defaultValue={product?.model3d ?? ""} className="admin-input">
              <option value="">Automatique</option>
              <option value="salon">Salon marocain</option>
              <option value="sofa">Canapé moderne</option>
              <option value="armchair">Fauteuil / Chaise</option>
              <option value="bed">Lit capitonné</option>
              <option value="dining-table">Table à manger</option>
              <option value="coffee-table">Table basse Travertin</option>
              <option value="lamp">Luminaire / Lanterne</option>
              <option value="mirror">Miroir / Décoration</option>
            </select>
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <div className="admin-card space-y-4 p-5">
          <h2 className="font-semibold">Visibilité</h2>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm">
              <b>En ligne</b>
              <span className="block text-xs text-stone">Visible dans la boutique</span>
            </span>
            <input type="checkbox" name="active" defaultChecked={product?.active ?? true} className="size-5 accent-clay" />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm">
              <b>Coup de cœur</b>
              <span className="block text-xs text-stone">Mis en avant sur la page d&apos;accueil</span>
            </span>
            <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false} className="size-5 accent-clay" />
          </label>
          <label className="block">
            <span className="admin-label">Catégorie</span>
            <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="admin-input">
              <option value="">— Aucune —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="admin-card grid grid-cols-2 gap-4 p-5">
          <h2 className="col-span-2 font-semibold">Prix & stock</h2>
          <label>
            <span className="admin-label">Prix (DH) *</span>
            <input name="price" type="number" min={0} required defaultValue={product?.price} className="admin-input" />
          </label>
          <label>
            <span className="admin-label">Prix barré (DH)</span>
            <input name="compareAtPrice" type="number" min={0} defaultValue={product?.compareAtPrice ?? ""} className="admin-input" placeholder="Pour une promo" />
          </label>
          <label>
            <span className="admin-label">Stock *</span>
            <input name="stock" type="number" min={0} required defaultValue={product?.stock ?? 1} className="admin-input" />
          </label>
          <label>
            <span className="admin-label">Référence (SKU)</span>
            <input name="sku" defaultValue={product?.sku ?? ""} className="admin-input" />
          </label>
          <label className="col-span-2">
            <span className="admin-label">Lien (URL)</span>
            <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50 text-sm focus-within:border-clay">
              <span className="pl-3 text-stone">/produit/</span>
              <input name="slug" defaultValue={product?.slug ?? ""} placeholder="généré automatiquement" className="w-full bg-transparent px-1 py-2 outline-none" />
            </div>
          </label>
        </div>

        {state?.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
        <div className="sticky bottom-4 flex gap-2 rounded-xl bg-white/80 p-2 shadow-lg ring-1 ring-stone-200 backdrop-blur xl:static xl:bg-transparent xl:p-0 xl:shadow-none xl:ring-0">
          <button disabled={pending} className={`${abtnPrimary} flex-1 py-2.5`}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {product ? "Enregistrer les modifications" : "Créer le produit"}
          </button>
          <Link href="/admin/produits" className={abtnGhost}>Annuler</Link>
        </div>
      </div>
    </form>
  );
}
