import Link from "next/link";
import { Search } from "lucide-react";
import { listCustomers } from "@/lib/admin-data";
import { formatDate, formatPrice } from "@/lib/format";
import { Empty, PageHeader } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/icons";

export default async function CustomersPage({ searchParams }: PageProps<"/admin/clients">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const rows = await listCustomers(q || undefined);
  return (
    <>
      <PageHeader title="Clients" subtitle="Regroupés automatiquement par numéro de téléphone." />
      <div className="admin-card overflow-hidden">
        <form className="flex items-center gap-2 border-b border-stone-100 p-3">
          <Search className="ml-2 size-4 text-stone" />
          <input name="q" defaultValue={q} placeholder="Nom, téléphone, ville…" className="w-full bg-transparent py-1.5 text-sm outline-none" />
        </form>
        {rows.length === 0 ? (
          <Empty>Aucun client pour le moment.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone">
                <tr>
                  <th className="px-5 py-3 font-semibold">Client</th>
                  <th className="px-3 py-3 font-semibold">Ville</th>
                  <th className="px-3 py-3 font-semibold">Commandes</th>
                  <th className="px-3 py-3 font-semibold">Total dépensé</th>
                  <th className="px-3 py-3 font-semibold">Dernière commande</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((c) => {
                  const intl = c.phone.startsWith("0") ? `212${c.phone.slice(1)}` : c.phone;
                  return (
                    <tr key={c.phone} className="hover:bg-stone-50">
                      <td className="px-5 py-3">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-stone">{c.phone}</p>
                      </td>
                      <td className="px-3 py-3">{c.city}</td>
                      <td className="px-3 py-3">
                        <Link href={`/admin/commandes?q=${c.phone}`} className="font-semibold text-clay hover:underline">{c.orders}</Link>
                      </td>
                      <td className="px-3 py-3 font-semibold">{formatPrice(c.spent)}</td>
                      <td className="px-3 py-3 text-stone">{formatDate(new Date(c.last * 1000))}</td>
                      <td className="px-5 py-3 text-right">
                        <a href={`https://wa.me/${intl}`} target="_blank" rel="noreferrer" className="inline-grid size-8 place-items-center rounded-md text-[#1a9e4b] hover:bg-emerald-50" aria-label="WhatsApp">
                          <WhatsAppIcon className="size-4" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
