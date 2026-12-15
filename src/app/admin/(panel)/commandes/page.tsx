import Link from "next/link";
import { Download, Search } from "lucide-react";
import { listOrders } from "@/lib/admin-data";
import { formatDate, formatPrice } from "@/lib/format";
import { Empty, PageHeader, StatusBadge, abtnGhost } from "@/components/admin/ui";
import { ORDER_STATUSES } from "@/db/schema";
import { STATUS_META } from "@/lib/order-status";

export default async function OrdersPage({ searchParams }: PageProps<"/admin/commandes">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Number(sp.page) || 1;
  const { rows, total, pages } = await listOrders({ status, q, page });

  const href = (patch: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status: status !== "all" ? status : undefined, q: q || undefined, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "" && v !== "all") p.set(k, String(v));
    const s = p.toString();
    return `/admin/commandes${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Commandes"
        subtitle={`${total} commande(s)`}
        actions={
          <a href={`/api/admin/export?type=orders${status !== "all" ? `&status=${status}` : ""}`} className={abtnGhost}>
            <Download className="size-4" /> Exporter (CSV)
          </a>
        }
      />

      <div className="no-scrollbar -mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 md:mx-0 md:px-0">
        {(["all", ...ORDER_STATUSES] as const).map((s) => (
          <Link
            key={s}
            href={href({ status: s, page: undefined })}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              status === s ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-stone-200 hover:ring-stone-300"
            }`}
          >
            {s === "all" ? "Toutes" : STATUS_META[s].label}
          </Link>
        ))}
      </div>

      <div className="admin-card overflow-hidden">
        <form className="flex items-center gap-2 border-b border-stone-100 p-3">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <Search className="ml-2 size-4 text-stone" />
          <input name="q" defaultValue={q} placeholder="Rechercher par n°, nom, téléphone, ville…" className="w-full bg-transparent py-1.5 text-sm outline-none" />
        </form>
        {rows.length === 0 ? (
          <Empty>Aucune commande trouvée.</Empty>
        ) : (
          <>
          <ul className="divide-y divide-stone-100 md:hidden">
            {rows.map(({ order: o, items }) => (
              <li key={o.id}>
                <Link href={`/admin/commandes/${o.id}`} className="block px-4 py-3.5 active:bg-stone-50">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{o.number}</p>
                    <StatusBadge status={o.status} />
                  </div>
                  <div className="mt-1.5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{o.customerName} · <span className="font-normal text-stone">{o.city}</span></p>
                      <p className="text-xs text-stone">{formatDate(o.createdAt, true)} · {items} art.</p>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums">{formatPrice(o.total)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone">
                <tr>
                  <th className="px-5 py-3 font-semibold">Commande</th>
                  <th className="px-3 py-3 font-semibold">Client</th>
                  <th className="px-3 py-3 font-semibold">Ville</th>
                  <th className="px-3 py-3 font-semibold">Articles</th>
                  <th className="px-3 py-3 font-semibold">Statut</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map(({ order: o, items }) => (
                  <tr key={o.id} className="relative hover:bg-stone-50">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/commandes/${o.id}`} className="font-semibold after:absolute after:inset-0 hover:text-clay">
                        {o.number}
                      </Link>
                      <p className="text-xs text-stone">{formatDate(o.createdAt, true)}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-medium">{o.customerName}</p>
                      <p className="text-xs text-stone">{o.phone}</p>
                    </td>
                    <td className="px-3 py-3.5">{o.city}</td>
                    <td className="px-3 py-3.5">{items}</td>
                    <td className="px-3 py-3.5"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3.5 text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-1">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={href({ page: n > 1 ? n : undefined })} className={`grid size-9 place-items-center rounded-lg text-sm font-semibold ${n === page ? "bg-ink text-white" : "bg-white ring-1 ring-stone-200"}`}>
              {n}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
