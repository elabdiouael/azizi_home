import Link from "next/link";
import { and, asc, desc, eq, like, lte, or, sql, type SQL } from "drizzle-orm";
import { Download, Plus, Search } from "lucide-react";
import { db, schema } from "@/db";
import { formatPrice } from "@/lib/format";
import { Empty, PageHeader, abtnGhost, abtnPrimary } from "@/components/admin/ui";
import { ActiveToggle, FeaturedToggle, RowActions, StockInput } from "@/components/admin/product-row-actions";
import { SmartImage } from "@/components/smart-image";

export default async function ProductsAdminPage({ searchParams }: PageProps<"/admin/produits">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const filter = typeof sp.f === "string" ? sp.f : "";

  const where: SQL[] = [];
  if (q) where.push(or(like(schema.products.name, `%${q}%`), like(schema.products.sku, `%${q}%`))!);
  if (cat) where.push(eq(schema.products.categoryId, Number(cat)));
  if (filter === "low") where.push(lte(schema.products.stock, 3));
  if (filter === "hidden") where.push(eq(schema.products.active, false));
  if (filter === "featured") where.push(eq(schema.products.featured, true));

  const [rows, categories, [{ total }]] = await Promise.all([
    db
      .select({ p: schema.products, cat: schema.categories.name })
      .from(schema.products)
      .leftJoin(schema.categories, eq(schema.categories.id, schema.products.categoryId))
      .where(where.length ? and(...where) : undefined)
      .orderBy(desc(schema.products.createdAt)),
    db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder)),
    db.select({ total: sql<number>`count(*)`.mapWith(Number) }).from(schema.products),
  ]);

  return (
    <>
      <PageHeader
        title="Produits"
        subtitle={`${total} produit(s) au catalogue`}
        actions={
          <>
            <a href="/api/admin/export?type=products" className={abtnGhost}><Download className="size-4" /> CSV</a>
            <Link href="/admin/produits/nouveau" className={abtnPrimary}><Plus className="size-4" /> Nouveau produit</Link>
          </>
        }
      />
      {sp.saved && <p className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-700">Produit enregistré ✓</p>}

      <div className="admin-card overflow-hidden">
        <form className="flex flex-wrap items-center gap-2 border-b border-stone-100 p-3">
          <div className="flex min-w-48 flex-1 items-center gap-2">
            <Search className="ml-2 size-4 text-stone" />
            <input name="q" defaultValue={q} placeholder="Rechercher un produit ou une référence…" className="w-full bg-transparent py-1.5 text-sm outline-none" />
          </div>
          <select name="cat" defaultValue={cat} className="admin-input w-auto py-1.5">
            <option value="">Toutes catégories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select name="f" defaultValue={filter} className="admin-input w-auto py-1.5">
            <option value="">Tous</option>
            <option value="low">Stock faible (≤ 3)</option>
            <option value="hidden">Masqués</option>
            <option value="featured">Coups de cœur</option>
          </select>
          <button className={abtnGhost}>Filtrer</button>
        </form>
        {rows.length === 0 ? (
          <Empty>Aucun produit. <Link href="/admin/produits/nouveau" className="font-semibold text-clay">Créer le premier</Link></Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone">
                <tr>
                  <th className="px-5 py-3 font-semibold">Produit</th>
                  <th className="px-3 py-3 font-semibold">Catégorie</th>
                  <th className="px-3 py-3 font-semibold">Prix</th>
                  <th className="px-3 py-3 font-semibold">Stock</th>
                  <th className="px-3 py-3 text-center font-semibold">En ligne</th>
                  <th className="px-3 py-3 text-center font-semibold">★</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map(({ p, cat }) => (
                  <tr key={p.id} className={`hover:bg-stone-50 ${p.active ? "" : "opacity-60"}`}>
                    <td className="px-5 py-3">
                      <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3">
                        <SmartImage src={p.images[0]} alt={p.name} label={p.name} className="size-12 shrink-0 rounded-lg" />
                        <span>
                          <span className="font-medium hover:text-clay">{p.name}</span>
                          {p.sku && <span className="block text-xs text-stone">{p.sku}</span>}
                        </span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-ink-soft">{cat ?? "—"}</td>
                    <td className="px-3 py-3">
                      <span className="font-semibold">{formatPrice(p.price)}</span>
                      {p.compareAtPrice && <span className="block text-xs text-stone line-through">{formatPrice(p.compareAtPrice)}</span>}
                    </td>
                    <td className="px-3 py-3"><StockInput key={p.stock} id={p.id} stock={p.stock} /></td>
                    <td className="px-3 py-3 text-center"><ActiveToggle id={p.id} active={p.active} /></td>
                    <td className="px-3 py-3 text-center"><FeaturedToggle id={p.id} featured={p.featured} /></td>
                    <td className="px-5 py-3"><RowActions id={p.id} slug={p.slug} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
