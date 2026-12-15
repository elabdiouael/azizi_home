import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Banknote, ShoppingBag, Clock, Users, AlertTriangle, Mail } from "lucide-react";
import { getDashboard } from "@/lib/admin-data";
import { formatDate, formatPrice } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/admin/ui";
import { SmartImage } from "@/components/smart-image";
import { STATUS_META } from "@/lib/order-status";
import { ORDER_STATUSES } from "@/db/schema";

function Delta({ cur, prev }: { cur: number; prev: number }) {
  if (!prev) return <span className="text-xs text-stone">sur 30 jours</span>;
  const pct = Math.round(((cur - prev) / prev) * 100);
  const up = pct >= 0;
  return (
    <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${up ? "text-emerald-600" : "text-rose-600"}`}>
      {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
      {Math.abs(pct)}% <span className="font-normal text-stone">vs 30 j. précédents</span>
    </span>
  );
}

function RevenueChart({ series }: { series: { day: string; revenue: number; count: number }[] }) {
  const W = 720;
  const H = 220;
  const pad = { l: 44, r: 8, t: 12, b: 24 };
  const max = Math.max(1, ...series.map((s) => s.revenue));
  const nice = Math.ceil(max / 5000) * 5000 || 5000;
  const bw = (W - pad.l - pad.r) / series.length;
  const y = (v: number) => pad.t + (H - pad.t - pad.b) * (1 - v / nice);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(nice * f));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Chiffre d'affaires des 30 derniers jours">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#ece7df" strokeDasharray={t ? "3 4" : undefined} />
          <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#8d8275">
            {t >= 1000 ? `${Math.round(t / 1000)}k` : t}
          </text>
        </g>
      ))}
      {series.map((s, i) => {
        const h = Math.max(s.revenue ? 2 : 0, H - pad.b - y(s.revenue));
        return (
          <g key={s.day}>
            <rect
              x={pad.l + i * bw + bw * 0.18}
              y={H - pad.b - h}
              width={bw * 0.64}
              height={h}
              rx={Math.min(4, bw * 0.3)}
              className="fill-clay/85 transition hover:fill-ink"
            >
              <title>{`${formatDate(new Date(s.day))} — ${formatPrice(s.revenue)} · ${s.count} commande(s)`}</title>
            </rect>
            {i % 5 === 0 && (
              <text x={pad.l + i * bw + bw / 2} y={H - 6} textAnchor="middle" fontSize="10" fill="#8d8275">
                {s.day.slice(8, 10)}/{s.day.slice(5, 7)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default async function DashboardPage() {
  const d = await getDashboard(30);
  const avg = d.cur.count ? Math.round(d.cur.revenue / d.cur.count) : 0;
  const prevAvg = d.prev.count ? Math.round(d.prev.revenue / d.prev.count) : 0;
  const totalOrders = Object.values(d.statusCounts).reduce((a, b) => a + (b ?? 0), 0);

  const kpis = [
    { label: "Chiffre d'affaires", value: formatPrice(d.cur.revenue), icon: Banknote, delta: <Delta cur={d.cur.revenue} prev={d.prev.revenue} /> },
    { label: "Commandes", value: String(d.cur.count), icon: ShoppingBag, delta: <Delta cur={d.cur.count} prev={d.prev.count} /> },
    { label: "Panier moyen", value: formatPrice(avg), icon: Users, delta: <Delta cur={avg} prev={prevAvg} /> },
    {
      label: "À traiter",
      value: String(d.statusCounts.new ?? 0),
      icon: Clock,
      delta: (
        <Link href="/admin/commandes?status=new" className="text-xs font-semibold text-clay hover:underline">
          Voir les nouvelles commandes →
        </Link>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Tableau de bord" subtitle="Aperçu de l'activité des 30 derniers jours" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="admin-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-stone">{k.label}</p>
              <span className="grid size-9 place-items-center rounded-lg bg-cream text-clay">
                <k.icon className="size-[18px]" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight md:text-[1.7rem]">{k.value}</p>
            <div className="mt-1.5">{k.delta}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="admin-card p-5">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-semibold">Ventes par jour</h2>
            <span className="text-xs text-stone">hors commandes annulées / retournées</span>
          </div>
          <RevenueChart series={d.series} />
        </div>
        <div className="admin-card p-5">
          <h2 className="mb-4 font-semibold">Commandes par statut</h2>
          <ul className="space-y-3">
            {ORDER_STATUSES.map((s) => {
              const n = d.statusCounts[s] ?? 0;
              const pct = totalOrders ? (n / totalOrders) * 100 : 0;
              return (
                <li key={s}>
                  <Link href={`/admin/commandes?status=${s}`} className="group block">
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="group-hover:text-clay">{STATUS_META[s].label}</span>
                      <span className="font-semibold tabular-nums">{n}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-ink/80" style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 border-t border-stone-100 pt-4 text-sm text-stone">
            <span className="font-semibold text-ink">{d.customers}</span> clients au total
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <div className="admin-card overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-3">
            <h2 className="font-semibold">Dernières commandes</h2>
            <Link href="/admin/commandes" className="text-sm font-semibold text-clay hover:underline">Tout voir</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-stone-100">
                {d.recent.map((o) => (
                  <tr key={o.id} className="hover:bg-stone-50">
                    <td className="px-5 py-3">
                      <Link href={`/admin/commandes/${o.id}`} className="font-semibold hover:text-clay">{o.number}</Link>
                      <p className="text-xs text-stone">{formatDate(o.createdAt, true)}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium">{o.customerName}</p>
                      <p className="text-xs text-stone">{o.city}</p>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="admin-card p-5">
            <h2 className="mb-4 font-semibold">Meilleures ventes</h2>
            {d.topProducts.length === 0 ? (
              <p className="text-sm text-stone">Pas encore de ventes.</p>
            ) : (
              <ul className="space-y-3">
                {d.topProducts.map((p, i) => (
                  <li key={`${p.productId}-${i}`} className="flex items-center gap-3">
                    <SmartImage src={p.image} alt={p.name} label={p.name} className="size-10 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-xs text-stone">{p.qty} vendus</p>
                    </div>
                    <span className="text-sm font-semibold">{formatPrice(p.revenue)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="admin-card p-5">
            <h2 className="mb-4 flex items-center gap-2 font-semibold">
              <AlertTriangle className="size-4 text-amber-500" /> Stock faible
            </h2>
            {d.lowStock.length === 0 ? (
              <p className="text-sm text-stone">Tous les stocks sont bons 👍</p>
            ) : (
              <ul className="space-y-2.5">
                {d.lowStock.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/produits/${p.id}`} className="flex items-center justify-between gap-3 text-sm hover:text-clay">
                      <span className="truncate">{p.name}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${p.stock === 0 ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}>
                        {p.stock === 0 ? "Rupture" : `${p.stock} restant(s)`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {d.unread > 0 && (
            <Link href="/admin/messages" className="admin-card flex items-center gap-3 p-5 hover:border-clay">
              <Mail className="size-5 text-clay" />
              <span className="text-sm"><b>{d.unread}</b> message(s) non lu(s)</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
